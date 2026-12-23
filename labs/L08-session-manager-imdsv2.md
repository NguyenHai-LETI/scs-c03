# 🖥️ Lab 08 — Session Manager, IMDSv2 và đọc VPC Flow Logs
> **Chưa chạy thử trên tài khoản AWS thật.** Lệnh đối chiếu với docs AWS ngày 2026-12-23.
> Task liên quan: [3.2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md), [3.3](../D3-infrastructure-security/3.3-bao-mat-mang.md) · Thời gian người học làm: khoảng 75–90 phút · Chi phí: hai EC2 và EBS theo giờ; hai interface endpoint tính theo giờ mỗi AZ và theo GB ([bảng giá](https://aws.amazon.com/privatelink/pricing/)); Flow Logs tính theo GB log; [Reachability Analyzer 0,10 USD mỗi lần phân tích](https://aws.amazon.com/vpc/pricing/) (bước 7, tuỳ chọn). [Session Manager và Run Command trên EC2](https://aws.amazon.com/systems-manager/pricing/) không tính thêm phí.
> Quyền cần: quản trị EC2, VPC, IAM, SSM, CloudWatch Logs trong **tài khoản thử riêng**

## Mục tiêu
- Vào EC2 private bằng Session Manager, không cổng inbound, không Internet (3.2.5, 3.3.4).
- Chẩn đoán máy không hiện trong Systems Manager (3.2.5).
- Bắt buộc IMDSv2 và chứng minh IMDSv1 bị từ chối (3.2.1).
- Dùng Flow Logs để biết khi nào kết luận được là network ACL, khi nào chưa (3.3.1).

## Chuẩn bị
Không dùng tài khoản production. Cần AWS CLI v2; bước mở phiên tương tác cần thêm [Session Manager plugin](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-working-with-install-plugin.html). Chạy trong cùng một cửa sổ terminal.
```bash
export AWS_PAGER="" AWS_DEFAULT_REGION=ap-southeast-1
ACCT=$(aws sts get-caller-identity --query Account --output text)
SFX=$(openssl rand -hex 4)
ROLE="lab08-ec2-${SFX}"
FLOW_ROLE="lab08-flow-${SFX}"
LOG_GROUP="/lab08/flow-${SFX}"
AMI="resolve:ssm:/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64"
echo "${ACCT}"
```

## Các bước

### 1. Mạng private, role và Flow Logs
VPC không có internet gateway. Subnet A chứa máy client và endpoint, subnet B chứa máy server.
```bash
AZ=$(aws ec2 describe-availability-zones --query 'AvailabilityZones[0].ZoneName' --output text)
VPC=$(aws ec2 create-vpc --cidr-block 10.42.0.0/16 --query Vpc.VpcId --output text)
aws ec2 modify-vpc-attribute --vpc-id "${VPC}" --enable-dns-support
aws ec2 modify-vpc-attribute --vpc-id "${VPC}" --enable-dns-hostnames
SUB_A=$(aws ec2 create-subnet --vpc-id "${VPC}" --cidr-block 10.42.1.0/24 --availability-zone "${AZ}" --query Subnet.SubnetId --output text)
SUB_B=$(aws ec2 create-subnet --vpc-id "${VPC}" --cidr-block 10.42.2.0/24 --availability-zone "${AZ}" --query Subnet.SubnetId --output text)
mk_sg() { aws ec2 create-security-group --group-name "$1" --description "$1" --vpc-id "${VPC}" --query GroupId --output text; }
SG_CLI=$(mk_sg lab08-client)
SG_SRV=$(mk_sg lab08-server)
SG_EP=$(mk_sg lab08-endpoint)
for S in ssm ssmmessages; do
  aws ec2 create-vpc-endpoint --vpc-id "${VPC}" --vpc-endpoint-type Interface --private-dns-enabled \
    --service-name "com.amazonaws.${AWS_DEFAULT_REGION}.${S}" --subnet-ids "${SUB_A}" --security-group-ids "${SG_EP}"
done
aws iam create-role --role-name "${ROLE}" --assume-role-policy-document \
  '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
aws iam attach-role-policy --role-name "${ROLE}" --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
aws iam create-instance-profile --instance-profile-name "${ROLE}"
aws iam add-role-to-instance-profile --instance-profile-name "${ROLE}" --role-name "${ROLE}"
aws iam create-role --role-name "${FLOW_ROLE}" --assume-role-policy-document \
  "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Principal\":{\"Service\":\"vpc-flow-logs.amazonaws.com\"},\"Action\":\"sts:AssumeRole\",\"Condition\":{\"StringEquals\":{\"aws:SourceAccount\":\"${ACCT}\"}}}]}"
aws iam put-role-policy --role-name "${FLOW_ROLE}" --policy-name write-logs --policy-document \
  '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":["logs:CreateLogStream","logs:PutLogEvents","logs:DescribeLogGroups","logs:DescribeLogStreams"],"Resource":"*"}]}'
aws logs create-log-group --log-group-name "${LOG_GROUP}"
aws logs put-retention-policy --log-group-name "${LOG_GROUP}" --retention-in-days 1
sleep 20
aws ec2 create-flow-logs --resource-type VPC --resource-ids "${VPC}" --traffic-type ALL --max-aggregation-interval 60 \
  --log-destination-type cloud-watch-logs --log-group-name "${LOG_GROUP}" \
  --deliver-logs-permission-arn "arn:aws:iam::${ACCT}:role/${FLOW_ROLE}"
```
**Mong đợi:** lệnh cuối trả `FlowLogIds`, còn `Unsuccessful` rỗng. Báo lỗi role thì chờ rồi chạy lại: IAM có độ trễ lan truyền.

### 2. Hai máy bắt buộc IMDSv2
```bash
CLIENT=$(aws ec2 run-instances --image-id "${AMI}" --instance-type t3.micro --subnet-id "${SUB_A}" --security-group-ids "${SG_CLI}" \
  --no-associate-public-ip-address --iam-instance-profile "Name=${ROLE}" \
  --metadata-options HttpTokens=required,HttpPutResponseHopLimit=1,HttpEndpoint=enabled \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=lab08-client}]' --query 'Instances[0].InstanceId' --output text)
SERVER=$(aws ec2 run-instances --image-id "${AMI}" --instance-type t3.micro --subnet-id "${SUB_B}" --security-group-ids "${SG_SRV}" \
  --no-associate-public-ip-address --private-ip-address 10.42.2.10 \
  --metadata-options HttpTokens=required,HttpEndpoint=enabled \
  --user-data '#!/bin/bash
systemd-run --unit=lab-web python3 -m http.server 8080 --directory /usr/share/doc' \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=lab08-server}]' --query 'Instances[0].InstanceId' --output text)
aws ec2 wait instance-status-ok --instance-ids "${CLIENT}" "${SERVER}"
eni_of() { aws ec2 describe-instances --instance-ids "$1" --query 'Reservations[0].Instances[0].NetworkInterfaces[0].NetworkInterfaceId' --output text; }
CLI_ENI=$(eni_of "${CLIENT}")
SRV_ENI=$(eni_of "${SERVER}")
ping_ssm() { aws ssm describe-instance-information --filters "Key=InstanceIds,Values=${CLIENT}" --query 'InstanceInformationList[].PingStatus' --output text; }
ping_ssm
```
**Hỏng:** kết quả rỗng, chờ thêm vài phút vẫn rỗng. Máy có role đúng và có endpoint. Đi lần lượt theo ba điều kiện (agent, quyền, đường mạng):
```bash
aws ec2 describe-instances --instance-ids "${CLIENT}" --query 'Reservations[0].Instances[0].IamInstanceProfile.Arn' --output text
aws ec2 describe-vpc-endpoints --filters "Name=vpc-id,Values=${VPC}" --query 'VpcEndpoints[].[ServiceName,State,PrivateDnsEnabled]' --output table
aws ec2 describe-security-group-rules --filters "Name=group-id,Values=${SG_EP}" --query 'SecurityGroupRules[].[IsEgress,FromPort,ReferencedGroupInfo.GroupId]' --output table
```
Nhóm của endpoint không có rule inbound. Mở 443 ở **endpoint**, không mở gì ở máy:
```bash
aws ec2 authorize-security-group-ingress --group-id "${SG_EP}" --protocol tcp --port 443 --source-group "${SG_CLI}"
sleep 180
ping_ssm
```
**Mong đợi:** `Online`. Agent tự thử lại theo chu kỳ; sau 5 phút chưa có thì `aws ec2 reboot-instances --instance-ids "${CLIENT}"`.

### 3. Mở phiên
```bash
aws ssm start-session --target "${CLIENT}"
```
**Mong đợi:** có dấu nhắc shell của `ssm-user`. Gõ `exit` để thoát. Máy không có IP public, key pair hay rule inbound nào.

### 4. Kiểm IMDSv2
```bash
run_cmd() {
  CID=$(aws ssm send-command --instance-ids "${CLIENT}" --document-name AWS-RunShellScript --parameters "$1" --query Command.CommandId --output text)
  aws ssm wait command-executed --command-id "${CID}" --instance-id "${CLIENT}" || true
  aws ssm get-command-invocation --command-id "${CID}" --instance-id "${CLIENT}" --query '[Status,StandardOutputContent]' --output text
}
V1='{"commands":["curl -s -o /dev/null -w %{http_code} http://169.254.169.254/latest/meta-data/"]}'
V2='{"commands":["T=$(curl -s -X PUT -H \"X-aws-ec2-metadata-token-ttl-seconds: 60\" http://169.254.169.254/latest/api/token)","curl -s -o /dev/null -w %{http_code} -H \"X-aws-ec2-metadata-token: $T\" http://169.254.169.254/latest/meta-data/"]}'
run_cmd "${V1}"
run_cmd "${V2}"
aws ec2 modify-instance-metadata-options --instance-id "${CLIENT}" --http-tokens optional
sleep 15
run_cmd "${V1}"
aws ec2 modify-instance-metadata-options --instance-id "${CLIENT}" --http-tokens required
sleep 15
run_cmd "${V1}"
```
**Mong đợi:** `401`, `200`, rồi `200` khi hạ xuống `optional`, cuối cùng lại `401`. Bước hạ cấp cho thấy vì sao phải khoá cả `ec2:ModifyInstanceMetadataOptions`, không chỉ lúc launch.

### 5. Security group chặn
```bash
HIT='{"commands":["curl -s -m 5 -o /dev/null -w %{http_code} http://10.42.2.10:8080/ || true"]}'
flow() {
  aws logs filter-log-events --log-group-name "${LOG_GROUP}" --log-stream-name-prefix "${SRV_ENI}" \
    --start-time "$(( ($(date +%s) - 600) * 1000 ))" --query 'events[].message' --output text | tr '\t' '\n' | grep -w 8080 | sort -k11,11n | tail -6
}
run_cmd "${HIT}"
sleep 240
flow
aws ec2 authorize-security-group-ingress --group-id "${SG_SRV}" --protocol tcp --port 8080 --source-group "${SG_CLI}"
run_cmd "${HIT}"
```
**Mong đợi:** `000`; log của ENI server chỉ có chiều vào (cổng đích 8080) với `REJECT`. Mở rule xong thì `200`. Log về chậm vài phút là bình thường.

### 6. Network ACL thiếu chiều về
```bash
NACL=$(aws ec2 create-network-acl --vpc-id "${VPC}" --query NetworkAcl.NetworkAclId --output text)
aws ec2 create-network-acl-entry --network-acl-id "${NACL}" --ingress --rule-number 100 --protocol tcp --port-range From=8080,To=8080 --cidr-block 10.42.1.0/24 --rule-action allow
ASSOC=$(aws ec2 describe-network-acls --filters "Name=association.subnet-id,Values=${SUB_B}" --query "NetworkAcls[0].Associations[?SubnetId=='${SUB_B}'].NetworkAclAssociationId | [0]" --output text)
aws ec2 replace-network-acl-association --association-id "${ASSOC}" --network-acl-id "${NACL}"
sleep 60
run_cmd "${HIT}"
sleep 240
flow
aws ec2 create-network-acl-entry --network-acl-id "${NACL}" --egress --rule-number 100 --protocol tcp --port-range From=1024,To=65535 --cidr-block 10.42.1.0/24 --rule-action allow
run_cmd "${HIT}"
```
**Mong đợi:** `000`; log có chiều vào `ACCEPT` và chiều ra (cổng **nguồn** 8080) `REJECT`. Security group nhớ kết nối nên không thể chặn gói trả lời: thủ phạm chắc chắn là NACL. Mở cổng tạm thời chiều ra thì `200`.

### 7. Trường hợp Flow Logs không trả lời được
```bash
aws ec2 create-network-acl-entry --network-acl-id "${NACL}" --ingress --rule-number 50 --protocol tcp --port-range From=8080,To=8080 --cidr-block 10.42.1.0/24 --rule-action deny
sleep 60
run_cmd "${HIT}"
sleep 240
flow
```
Dòng mới nhất là một `REJECT` chiều vào, **giống hệt bước 5**. Lúc này phải đọc cấu hình, hoặc chạy Reachability Analyzer (có phí):
```bash
NIP=$(aws ec2 create-network-insights-path --source "${CLI_ENI}" --destination "${SRV_ENI}" --protocol tcp --destination-port 8080 --query NetworkInsightsPath.NetworkInsightsPathId --output text)
NIA=$(aws ec2 start-network-insights-analysis --network-insights-path-id "${NIP}" --query NetworkInsightsAnalysis.NetworkInsightsAnalysisId --output text)
sleep 90
aws ec2 describe-network-insights-analyses --network-insights-analysis-ids "${NIA}" --query 'NetworkInsightsAnalyses[0].[Status,NetworkPathFound,Explanations[].ExplanationCode]' --output json
```
**Mong đợi:** `succeeded`, `false`, mã `SUBNET_ACL_RESTRICTION`. Nếu thủ phạm là security group thì mã là `ENI_SG_RULES_MISMATCH`.

## Câu hỏi tự kiểm
1. Vì sao mở inbound 443 trên EC2 không giúp gì cho Session Manager? *(Gợi ý: ai khởi tạo kết nối?)*
2. Đặt client và server cùng subnet thì bước 6 còn hỏng không? *(Gợi ý: NACL xét gói ở đâu?)*
3. Hop limit 1 ảnh hưởng gì tới container chạy bridge network? *(Gợi ý: thêm một chặng mạng.)*
4. Không có dòng log nào ở ENI đích thì tìm ở đâu? *(Gợi ý: route, và phía nguồn.)*

## Dọn dẹp
```bash
aws ec2 delete-network-insights-analysis --network-insights-analysis-id "${NIA}"
aws ec2 delete-network-insights-path --network-insights-path-id "${NIP}"
aws ec2 terminate-instances --instance-ids "${CLIENT}" "${SERVER}"
aws ec2 wait instance-terminated --instance-ids "${CLIENT}" "${SERVER}"
FLOW_ID=$(aws ec2 describe-flow-logs --filter "Name=resource-id,Values=${VPC}" --query 'FlowLogs[0].FlowLogId' --output text)
aws ec2 delete-flow-logs --flow-log-ids "${FLOW_ID}"
aws ec2 describe-vpc-endpoints --filters "Name=vpc-id,Values=${VPC}" --query 'VpcEndpoints[].VpcEndpointId' --output text | tr '\t' '\n' | while read -r E; do
  aws ec2 delete-vpc-endpoints --vpc-endpoint-ids "${E}"
done
sleep 120
for G in "${SG_EP}" "${SG_SRV}" "${SG_CLI}"; do aws ec2 delete-security-group --group-id "${G}"; done
for S in "${SUB_A}" "${SUB_B}"; do aws ec2 delete-subnet --subnet-id "${S}"; done
aws ec2 delete-network-acl --network-acl-id "${NACL}"
aws ec2 delete-vpc --vpc-id "${VPC}"
aws logs delete-log-group --log-group-name "${LOG_GROUP}"
aws iam delete-role-policy --role-name "${FLOW_ROLE}" --policy-name write-logs
aws iam delete-role --role-name "${FLOW_ROLE}"
aws iam detach-role-policy --role-name "${ROLE}" --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
aws iam remove-role-from-instance-profile --instance-profile-name "${ROLE}" --role-name "${ROLE}"
aws iam delete-instance-profile --instance-profile-name "${ROLE}"
aws iam delete-role --role-name "${ROLE}"
```
Báo `DependencyViolation` là endpoint chưa gỡ xong: chờ rồi chạy lại từ dòng xoá security group. Bỏ qua bước 7 thì hai lệnh đầu báo lỗi, không sao. Kiểm không còn sót, cả hai lệnh phải rỗng:
```bash
aws ec2 describe-vpcs --filters "Name=vpc-id,Values=${VPC}" --query 'Vpcs[].VpcId' --output text
aws logs describe-log-groups --log-group-name-prefix "${LOG_GROUP}" --query 'logGroups[].logGroupName' --output text
```

## Tham khảo
- [VPC endpoint cho Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/setup-create-vpc.html) · [Quyền cho instance](https://docs.aws.amazon.com/systems-manager/latest/userguide/setup-instance-permissions.html) · [Cấu hình IMDS](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html)
- [Role cho Flow Logs](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs-iam-role.html) · [Ví dụ bản ghi Flow Logs](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs-records-examples.html) · [Mã giải thích của Reachability Analyzer](https://docs.aws.amazon.com/vpc/latest/reachability/explanation-codes.html)

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
