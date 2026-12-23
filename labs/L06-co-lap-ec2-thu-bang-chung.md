# 🚨 Lab 06 — Cô lập EC2 bị chiếm và thu bằng chứng
> **Chưa chạy thử trên tài khoản AWS thật.** Lệnh đối chiếu với docs AWS ngày 2026-12-23.
> Task liên quan: [2.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md), [2.2](../D2-incident-response/2.2-phan-ung-su-co.md) · Thời gian người học làm: khoảng 75–90 phút · Chi phí: EC2 và EBS theo giờ; [IPv4 công khai 0,005 USD/giờ](https://aws.amazon.com/vpc/pricing/); hai interface endpoint tính theo giờ mỗi AZ và theo GB ([bảng giá](https://aws.amazon.com/privatelink/pricing/)); EBS snapshot và S3 theo GB-tháng. Dọn ngay sau khi làm.
> Quyền cần: quản trị EC2, VPC, IAM, SSM, S3 trong **tài khoản thử riêng**

## Mục tiêu
- Làm đúng thứ tự: ghi hiện trạng → chống mất máy → cô lập mạng → chặn credentials → thu dữ liệu dễ mất → snapshot → thu hồi phiên → niêm phong (2.2.1, 2.2.4).
- Dựng sẵn đường Systems Manager để cô lập mà vẫn vào được máy (2.1.2).
- Tự tìm ra lỗi hay gặp nhất: nhóm cách ly vẫn cho máy ra Internet (2.2.4).
- Ghi chuỗi giữ bằng chứng (chain of custody) bằng SHA-256 và Object Lock legal hold (2.2.1).

## Chuẩn bị
Không dùng tài khoản production. Cần AWS CLI v2, `openssl`, bash hoặc zsh. Chạy mọi bước trong **cùng một cửa sổ terminal** vì các bước dùng chung biến.
```bash
export AWS_PAGER="" AWS_DEFAULT_REGION=ap-southeast-1
ACCT=$(aws sts get-caller-identity --query Account --output text)
SFX=$(openssl rand -hex 4)
CASE_ID="IR-LAB06-${SFX}"
EV="${HOME}/lab06-evidence-${SFX}"
BUCKET="lab06-evidence-${SFX}"
ROLE="lab06-ec2-${SFX}"
mkdir -p "${EV}"
echo "${ACCT} ${CASE_ID}"
```
**Dừng lại nếu số tài khoản in ra không phải tài khoản thử.**

## Các bước

### 1. Dựng hiện trường và đồ nghề có sẵn
VPC có đường ra Internet để giả lập kênh C2, cộng hai endpoint để ứng cứu không phụ thuộc Internet. Máy không có rule inbound nào.
```bash
AZ=$(aws ec2 describe-availability-zones --query 'AvailabilityZones[0].ZoneName' --output text)
VPC=$(aws ec2 create-vpc --cidr-block 10.46.0.0/16 --query Vpc.VpcId --output text)
aws ec2 modify-vpc-attribute --vpc-id "${VPC}" --enable-dns-support
aws ec2 modify-vpc-attribute --vpc-id "${VPC}" --enable-dns-hostnames
SUBNET=$(aws ec2 create-subnet --vpc-id "${VPC}" --cidr-block 10.46.1.0/24 --availability-zone "${AZ}" --output text --query Subnet.SubnetId)
IGW=$(aws ec2 create-internet-gateway --output text --query InternetGateway.InternetGatewayId)
aws ec2 attach-internet-gateway --internet-gateway-id "${IGW}" --vpc-id "${VPC}"
RT=$(aws ec2 describe-route-tables --filters "Name=vpc-id,Values=${VPC}" --query 'RouteTables[0].RouteTableId' --output text)
aws ec2 create-route --route-table-id "${RT}" --destination-cidr-block 0.0.0.0/0 --gateway-id "${IGW}"
SG_WEB=$(aws ec2 create-security-group --group-name lab06-web --description "lab06 web" --vpc-id "${VPC}" --query GroupId --output text)
SG_EP=$(aws ec2 create-security-group --group-name lab06-endpoint --description "lab06 endpoint" --vpc-id "${VPC}" --query GroupId --output text)
SG_ISO=$(aws ec2 create-security-group --group-name lab06-isolation --description "lab06 isolation" --vpc-id "${VPC}" --query GroupId --output text)
for G in "${SG_WEB}" "${SG_ISO}"; do
  aws ec2 authorize-security-group-ingress --group-id "${SG_EP}" --protocol tcp --port 443 --source-group "${G}"
done
for S in ssm ssmmessages; do
  aws ec2 create-vpc-endpoint --vpc-id "${VPC}" --vpc-endpoint-type Interface --private-dns-enabled --service-name "com.amazonaws.${AWS_DEFAULT_REGION}.${S}" --subnet-ids "${SUBNET}" --security-group-ids "${SG_EP}"
done
```
Tạo role và máy. IAM có độ trễ lan truyền nên có lệnh chờ; `run-instances` báo instance profile không hợp lệ thì chờ thêm rồi chạy lại.
```bash
aws iam create-role --role-name "${ROLE}" --assume-role-policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
aws iam attach-role-policy --role-name "${ROLE}" --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
aws iam create-instance-profile --instance-profile-name "${ROLE}"
aws iam add-role-to-instance-profile --instance-profile-name "${ROLE}" --role-name "${ROLE}"
sleep 20
IID=$(aws ec2 run-instances --instance-type t3.micro \
  --image-id resolve:ssm:/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 \
  --subnet-id "${SUBNET}" --security-group-ids "${SG_WEB}" --associate-public-ip-address \
  --iam-instance-profile "Name=${ROLE}" --metadata-options HttpTokens=required,HttpEndpoint=enabled \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=lab06-web}]' \
  --query 'Instances[0].InstanceId' --output text)
aws ec2 wait instance-status-ok --instance-ids "${IID}"
run_cmd() {
  CID=$(aws ssm send-command --instance-ids "${IID}" --document-name AWS-RunShellScript --comment "${CASE_ID}" --parameters "$1" --query Command.CommandId --output text)
  aws ssm wait command-executed --command-id "${CID}" --instance-id "${IID}" || true
  aws ssm get-command-invocation --command-id "${CID}" --instance-id "${IID}" --query '[Status,StandardOutputContent,StandardErrorContent]' --output text
}
TEST_NET='{"commands":["curl -s -m 5 -o /dev/null -w %{http_code} https://checkip.amazonaws.com || echo BLOCKED"]}'
TEST_API="{\"commands\":[\"aws ssm get-parameter --region ${AWS_DEFAULT_REGION} --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 --query Parameter.Name --output text\"]}"
for I in 1 2 3 4 5 6 7 8 9 10 11 12; do
  PING=$(aws ssm describe-instance-information --filters "Key=InstanceIds,Values=${IID}" --query 'InstanceInformationList[].PingStatus' --output text)
  [ "${PING}" = "Online" ] && break
  sleep 15
done
echo "${PING}"
run_cmd "${TEST_NET}"
run_cmd "${TEST_API}"
```
**Mong đợi:** `Online`, rồi `Success 200`, rồi `Success` kèm tên parameter. Dòng đầu chưa phải `Online` thì chờ thêm vài phút rồi chạy lại từ vòng `for`.

### 2. Ghi hiện trạng và gắn mã vụ việc
Từ đây coi như GuardDuty vừa báo máy bị chiếm. Lưu cấu hình **trước** khi đổi bất cứ thứ gì.
```bash
log_act() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) | $(aws sts get-caller-identity --query Arn --output text) | $1" >> "${EV}/custody.txt"; }
aws ec2 describe-instances --instance-ids "${IID}" --output json > "${EV}/instance.json"
aws ec2 describe-volumes --filters "Name=attachment.instance-id,Values=${IID}" --output json > "${EV}/volumes.json"
aws ec2 describe-security-groups --group-ids "${SG_WEB}" --output json > "${EV}/sg-before.json"
aws iam list-attached-role-policies --role-name "${ROLE}" --output json > "${EV}/role.json"
aws ec2 create-tags --resources "${IID}" --tags "Key=CaseId,Value=${CASE_ID}" Key=Status,Value=quarantine
log_act "Luu cau hinh va gan tag ${IID}"
```

### 3. Chống mất máy
```bash
aws ec2 modify-instance-attribute --instance-id "${IID}" --disable-api-termination
ROOT_DEV=$(aws ec2 describe-instances --instance-ids "${IID}" --query 'Reservations[0].Instances[0].RootDeviceName' --output text)
VOL=$(aws ec2 describe-instances --instance-ids "${IID}" --query 'Reservations[0].Instances[0].BlockDeviceMappings[0].Ebs.VolumeId' --output text)
aws ec2 modify-instance-attribute --instance-id "${IID}" --block-device-mappings "[{\"DeviceName\":\"${ROOT_DEV}\",\"Ebs\":{\"DeleteOnTermination\":false}}]"
aws ec2 describe-instance-attribute --instance-id "${IID}" --attribute disableApiTermination --query DisableApiTermination.Value
log_act "Bat termination protection, giu volume ${VOL}"
```
**Mong đợi:** `true`. Termination protection không chặn Auto Scaling hay lệnh shutdown trong hệ điều hành; máy thật nằm trong ASG thì phải tách ra trước.

### 4. Cô lập mạng, và một lỗi cố ý
```bash
aws ec2 modify-instance-attribute --instance-id "${IID}" --groups "${SG_ISO}"
log_act "Doi security group sang ${SG_ISO}"
run_cmd "${TEST_NET}"
```
**Hỏng:** kết quả vẫn là `200`. Máy "đã cách ly" vẫn gọi ra Internet. Tự tìm nguyên nhân trước khi đọc tiếp:
```bash
aws ec2 describe-security-group-rules --filters "Name=group-id,Values=${SG_ISO}" \
  --query 'SecurityGroupRules[].[IsEgress,IpProtocol,CidrIpv4]' --output table
```
Security group mới luôn có sẵn rule cho ra mọi nơi. Mở đường tới endpoint **trước**, rồi mới gỡ rule đó:
```bash
aws ec2 authorize-security-group-egress --group-id "${SG_ISO}" --ip-permissions "[{\"IpProtocol\":\"tcp\",\"FromPort\":443,\"ToPort\":443,\"UserIdGroupPairs\":[{\"GroupId\":\"${SG_EP}\"}]}]"
aws ec2 revoke-security-group-egress --group-id "${SG_ISO}" --ip-permissions '[{"IpProtocol":"-1","IpRanges":[{"CidrIp":"0.0.0.0/0"}]}]'
log_act "Go egress mac dinh, chi con 443 toi endpoint SSM"
run_cmd "${TEST_NET}"
```
**Mong đợi:** `Success` kèm `000BLOCKED` (`000` là curl không nhận được mã HTTP nào), tức Run Command vẫn chạy mà máy không ra được Internet. Phép thử này mở kết nối **mới**. Kết nối đã mở từ trước có thể còn sống vì được theo dõi; muốn cắt chắc chắn thì dùng network ACL.

### 5. Chặn credentials của đúng máy này
Kẻ tấn công có thể đã mang credentials ra ngoài, nên cô lập mạng là chưa đủ. Chừa quyền của SSM Agent để còn thu bằng chứng.
```bash
cat > "${EV}/deny-one.json" <<EOF
{"Version":"2012-10-17","Statement":[{"Sid":"QuarantineKeepSsmAgent","Effect":"Deny",
 "NotAction":["ssm:UpdateInstanceInformation","ssmmessages:*","ec2messages:*"],"Resource":"*",
 "Condition":{"ArnEquals":{"ec2:SourceInstanceArn":"arn:aws:ec2:${AWS_DEFAULT_REGION}:${ACCT}:instance/${IID}"}}}]}
EOF
aws iam put-role-policy --role-name "${ROLE}" --policy-name QuarantineInstance --policy-document "file://${EV}/deny-one.json"
log_act "Deny credentials cua ${IID}"
sleep 30
run_cmd "${TEST_API}"
```
**Mong đợi:** `Failed`, stderr có `AccessDenied` và "explicit deny". Vẫn chạy được thì chờ thêm. Đừng thử bằng `sts get-caller-identity`: API này trả lời cả khi có Deny.

### 6. Thu dữ liệu dễ mất, rồi snapshot
```bash
run_cmd '{"commands":["date -u","ps auxwwf","ss -tunap","who -a","cat /proc/mounts"]}' > "${EV}/volatile.txt"
log_act "Thu tien trinh va ket noi"
aws ec2 create-snapshots --instance-specification "InstanceId=${IID}" --description "${CASE_ID}" \
  --copy-tags-from-source volume --tag-specifications "ResourceType=snapshot,Tags=[{Key=CaseId,Value=${CASE_ID}}]" > "${EV}/snapshots.json"
SNAP=$(grep -o 'snap-[0-9a-f]*' "${EV}/snapshots.json" | head -1)
aws ec2 wait snapshot-completed --snapshot-ids "${SNAP}"
log_act "Snapshot ${SNAP} completed"
head -20 "${EV}/volatile.txt"
```
**Mong đợi:** file bắt đầu bằng `Success`, có danh sách tiến trình. Run Command chỉ trả phần đầu của output dài; vụ thật phải ghi ra nơi chứa riêng và lấy cả RAM. Vụ thật còn copy snapshot sang tài khoản forensics.

### 7. Thu hồi mọi phiên cũ của role
Bước này để **sau** khi thu bằng chứng, vì nó chặn cả SSM Agent cho tới khi máy nhận credentials mới.
```bash
NOW=$(date -u +%Y-%m-%dT%H:%M:%SZ)
aws iam put-role-policy --role-name "${ROLE}" --policy-name AWSRevokeOlderSessions --policy-document "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Deny\",\"Action\":\"*\",\"Resource\":\"*\",\"Condition\":{\"DateLessThan\":{\"aws:TokenIssueTime\":\"${NOW}\"}}}]}"
log_act "Thu hoi phien cap truoc ${NOW}"
aws iam list-role-policies --role-name "${ROLE}" --output text
```
**Mong đợi:** thấy `AWSRevokeOlderSessions` và `QuarantineInstance`. Policy theo thời gian không chặn phiên cấp **sau** mốc; câu Deny theo máy ở bước 5 lấp chỗ đó.

### 8. Niêm phong
```bash
(cd "${EV}" && openssl dgst -sha256 -r instance.json volumes.json sg-before.json role.json volatile.txt snapshots.json custody.txt > manifest.sha256)
aws s3api create-bucket --bucket "${BUCKET}" --object-lock-enabled-for-bucket --create-bucket-configuration "LocationConstraint=${AWS_DEFAULT_REGION}"
for F in instance.json volumes.json sg-before.json role.json volatile.txt snapshots.json custody.txt manifest.sha256; do
  aws s3api put-object --bucket "${BUCKET}" --key "${CASE_ID}/${F}" --body "${EV}/${F}" --checksum-algorithm SHA256 --object-lock-legal-hold-status ON
done
VID=$(aws s3api list-object-versions --bucket "${BUCKET}" --prefix "${CASE_ID}/manifest" --query 'Versions[0].VersionId' --output text)
aws s3api delete-object --bucket "${BUCKET}" --key "${CASE_ID}/manifest.sha256" --version-id "${VID}"
```
**Mong đợi:** lệnh cuối bị `AccessDenied` vì legal hold. Nếu không nêu `--version-id` thì S3 chỉ thêm delete marker, bằng chứng vẫn còn. Dùng `us-east-1` thì bỏ `--create-bucket-configuration`.

## Câu hỏi tự kiểm
1. Vì sao chặn credentials rồi mà vẫn phải cô lập mạng, và ngược lại? *(Gợi ý: mỗi lớp bỏ sót một đường.)*
2. Đảo bước 6 và 7 thì mất gì? *(Gợi ý: SSM Agent ký bằng credentials nào?)*
3. Gỡ instance profile có vô hiệu credentials đã bị lấy không? *(Gợi ý: thời hạn của credentials tạm.)*
4. Hash nằm cùng bucket với file thì yếu ở điểm nào? *(Gợi ý: ai sửa được cả hai?)*

## Dọn dẹp
```bash
aws s3api list-object-versions --bucket "${BUCKET}" --query '[Versions,DeleteMarkers][].[Key,VersionId]' --output text | while read -r K V; do
  aws s3api put-object-legal-hold --bucket "${BUCKET}" --key "${K}" --version-id "${V}" --legal-hold Status=OFF
  aws s3api delete-object --bucket "${BUCKET}" --key "${K}" --version-id "${V}"
done
aws s3api delete-bucket --bucket "${BUCKET}"
aws ec2 modify-instance-attribute --instance-id "${IID}" --no-disable-api-termination
aws ec2 terminate-instances --instance-ids "${IID}"
aws ec2 wait instance-terminated --instance-ids "${IID}"
aws ec2 delete-volume --volume-id "${VOL}"
aws ec2 delete-snapshot --snapshot-id "${SNAP}"
aws ec2 describe-vpc-endpoints --filters "Name=vpc-id,Values=${VPC}" --query 'VpcEndpoints[].VpcEndpointId' --output text | tr '\t' '\n' | while read -r E; do
  aws ec2 delete-vpc-endpoints --vpc-endpoint-ids "${E}"
done
sleep 120
PERMS=$(aws ec2 describe-security-groups --group-ids "${SG_EP}" --query 'SecurityGroups[0].IpPermissions' --output json)
aws ec2 revoke-security-group-ingress --group-id "${SG_EP}" --ip-permissions "${PERMS}"
for G in "${SG_ISO}" "${SG_WEB}" "${SG_EP}"; do aws ec2 delete-security-group --group-id "${G}"; done
aws ec2 detach-internet-gateway --internet-gateway-id "${IGW}" --vpc-id "${VPC}"
aws ec2 delete-internet-gateway --internet-gateway-id "${IGW}"
aws ec2 delete-subnet --subnet-id "${SUBNET}"
aws ec2 delete-vpc --vpc-id "${VPC}"
for P in QuarantineInstance AWSRevokeOlderSessions; do aws iam delete-role-policy --role-name "${ROLE}" --policy-name "${P}"; done
aws iam detach-role-policy --role-name "${ROLE}" --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
aws iam remove-role-from-instance-profile --instance-profile-name "${ROLE}" --role-name "${ROLE}"
aws iam delete-instance-profile --instance-profile-name "${ROLE}"
aws iam delete-role --role-name "${ROLE}"
```
Xoá security group hoặc subnet báo `DependencyViolation` là endpoint chưa gỡ xong: chờ thêm rồi chạy lại từ dòng `PERMS=`. Kiểm không còn sót, cả ba lệnh phải cho kết quả rỗng:
```bash
aws ec2 describe-vpcs --filters "Name=vpc-id,Values=${VPC}" --query 'Vpcs[].VpcId' --output text
aws ec2 describe-snapshots --owner-ids self --filters "Name=tag:CaseId,Values=${CASE_ID}" --query 'Snapshots[].SnapshotId' --output text
aws ec2 describe-volumes --filters "Name=volume-id,Values=${VOL}" --query 'Volumes[].VolumeId' --output text
```
Thư mục `~/lab06-evidence-…` trên máy bạn chứa account ID: tự xoá khi xong, đừng commit.

## Tham khảo
- [Termination protection](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Using_ChangingDisableAPITermination.html) · [Connection tracking](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/security-group-connection-tracking.html) · [VPC endpoint cho Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/setup-create-vpc.html)
- [Thu hồi phiên role](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_revoke-sessions.html) · [create-snapshots](https://docs.aws.amazon.com/cli/latest/reference/ec2/create-snapshots.html) · [Quản lý Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock-managing.html)

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
