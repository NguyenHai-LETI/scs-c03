# ✅ Lab 10 — AWS Config tự đóng cổng 22, CloudFormation Guard chặn từ CI
> **Chưa chạy thử trên tài khoản AWS thật.** Lệnh đối chiếu với docs AWS ngày 2026-12-23.
> Task liên quan: [6.2](../D6-governance/6.2-trien-khai-an-toan.md), [6.3](../D6-governance/6.3-danh-gia-tuan-thu.md) · Thời gian người học làm: khoảng 60–75 phút · Chi phí: [AWS Config](https://aws.amazon.com/config/pricing/) 0,003 USD mỗi configuration item ghi liên tục và 0,001 USD mỗi lần chấm rule (ví dụ của `us-east-1`); [SSM Automation](https://aws.amazon.com/systems-manager/pricing/) 0,002 USD mỗi step; S3 theo dùng. Guard chạy trên máy bạn, không tính phí.
> Quyền cần: quản trị Config, SSM, EC2, IAM (gồm `iam:PassRole`), S3 trong **tài khoản thử riêng**

## Mục tiêu
- Bật recorder chỉ cho security group và chấm bằng `restricted-ssh` (6.3.1).
- Gắn remediation SSM Automation, làm nó thất bại vì thiếu quyền rồi sửa (6.3.1).
- Viết và **test** luật Guard, thấy vì sao luật viết vội để lọt dải cổng (6.2.1).
- Phân biệt chốt chặn trước khi triển khai với phát hiện sau khi triển khai (6.2.1, 6.3.1).

## Chuẩn bị
Không dùng tài khoản production. Cần AWS CLI v2 và Guard: `brew install cloudformation-guard`, hoặc [cách cài khác](https://docs.aws.amazon.com/cfn-guard/latest/ug/setting-up-linux.html). Chạy trong cùng một cửa sổ terminal. Dòng đầu dưới đây tắt history expansion, vì luật Guard có chữ `!empty`.
```bash
if [ -n "${ZSH_VERSION:-}" ]; then setopt no_bang_hist; else set +H; fi
export AWS_PAGER="" AWS_DEFAULT_REGION=ap-southeast-1
ACCT=$(aws sts get-caller-identity --query Account --output text)
SFX=$(openssl rand -hex 4)
BUCKET="lab10-config-${SFX}"
ROLE="lab10-remediate-${SFX}"
RULE="lab10-restricted-ssh"
WORK=$(mktemp -d)
echo "${ACCT}"
aws configservice describe-configuration-recorders --query 'ConfigurationRecorders[].name' --output text
aws configservice describe-delivery-channels --query 'DeliveryChannels[].name' --output text
```
**Hai lệnh cuối phải rỗng.** Mỗi Region chỉ có một recorder do khách quản lý. Nếu đã có, **đổi sang Region khác**: bước 1 sẽ ghi đè cấu hình đang có và phần dọn dẹp sẽ xoá nó.

## Các bước

### 1. Bật Config, chỉ ghi security group
```bash
aws iam create-service-linked-role --aws-service-name config.amazonaws.com
aws s3api create-bucket --bucket "${BUCKET}" --create-bucket-configuration "LocationConstraint=${AWS_DEFAULT_REGION}"
cat > "${WORK}/bucket.json" <<EOF
{ "Version": "2012-10-17", "Statement": [
    { "Sid": "Check", "Effect": "Allow", "Principal": { "Service": "config.amazonaws.com" },
      "Action": ["s3:GetBucketAcl", "s3:ListBucket"], "Resource": "arn:aws:s3:::${BUCKET}",
      "Condition": { "StringEquals": { "AWS:SourceAccount": "${ACCT}" } } },
    { "Sid": "Delivery", "Effect": "Allow", "Principal": { "Service": "config.amazonaws.com" },
      "Action": "s3:PutObject", "Resource": "arn:aws:s3:::${BUCKET}/AWSLogs/${ACCT}/Config/*",
      "Condition": { "StringEquals": { "s3:x-amz-acl": "bucket-owner-full-control", "AWS:SourceAccount": "${ACCT}" } } } ] }
EOF
aws s3api put-bucket-policy --bucket "${BUCKET}" --policy "file://${WORK}/bucket.json"
cat > "${WORK}/recorder.json" <<EOF
{ "name": "default",
  "roleARN": "arn:aws:iam::${ACCT}:role/aws-service-role/config.amazonaws.com/AWSServiceRoleForConfig",
  "recordingGroup": { "allSupported": false, "includeGlobalResourceTypes": false,
    "resourceTypes": ["AWS::EC2::SecurityGroup"], "recordingStrategy": { "useOnly": "INCLUSION_BY_RESOURCE_TYPES" } },
  "recordingMode": { "recordingFrequency": "CONTINUOUS" } }
EOF
aws configservice put-configuration-recorder --configuration-recorder "file://${WORK}/recorder.json"
aws configservice put-delivery-channel --delivery-channel "name=default,s3BucketName=${BUCKET}"
aws configservice start-configuration-recorder --configuration-recorder-name default
aws configservice describe-configuration-recorder-status --query 'ConfigurationRecordersStatus[].[recording,lastStatus]' --output text
```
**Mong đợi:** `True`, trạng thái `PENDING` rồi `SUCCESS`. Lệnh đầu báo role đã tồn tại thì bỏ qua.

### 2. Tạo rule và một security group vi phạm
Security group này nằm trong VPC trống và **không gắn vào máy nào**, nên mở `0.0.0.0/0` không lộ gì. Rule chỉ áp cho **đúng nhóm này**: nếu áp cho mọi nhóm, bước 4 sẽ tự gỡ cổng 22 ở cả những nhóm khác trong Region.
```bash
VPC=$(aws ec2 create-vpc --cidr-block 10.50.0.0/16 --query Vpc.VpcId --output text)
SG=$(aws ec2 create-security-group --group-name lab10-open-ssh --description "lab10 not attached" --vpc-id "${VPC}" --query GroupId --output text)
open_ssh() { aws ec2 authorize-security-group-ingress --group-id "${SG}" --protocol tcp --port 22 --cidr 0.0.0.0/0; }
open_ssh
aws configservice put-config-rule --config-rule "{\"ConfigRuleName\":\"${RULE}\",\"Scope\":{\"ComplianceResourceTypes\":[\"AWS::EC2::SecurityGroup\"],\"ComplianceResourceId\":\"${SG}\"},\"Source\":{\"Owner\":\"AWS\",\"SourceIdentifier\":\"INCOMING_SSH_DISABLED\"}}"
verdict() {
  aws configservice get-compliance-details-by-config-rule --config-rule-name "${RULE}" --query "EvaluationResults[?EvaluationResultIdentifier.EvaluationResultQualifier.ResourceId=='${SG}'].[ComplianceType,ResultRecordedTime]" --output text
}
ssh_rules() { aws ec2 describe-security-group-rules --filters "Name=group-id,Values=${SG}" --query 'SecurityGroupRules[?IsEgress==`false`].[FromPort,ToPort,CidrIpv4]' --output text; }
sleep 180
verdict
```
**Mong đợi:** `NON_COMPLIANT`. Rỗng thì chờ thêm vài phút. Rỗng **không** có nghĩa là đạt.

### 3. Remediation thất bại vì role thiếu quyền
Bắt đầu bằng sửa **thủ công** (`Automatic: false`) để nhìn rõ từng lần chạy. Role cố ý chỉ có quyền đọc.
```bash
cat > "${WORK}/trust.json" <<EOF
{ "Version": "2012-10-17", "Statement": [ {
    "Effect": "Allow", "Principal": { "Service": "ssm.amazonaws.com" }, "Action": "sts:AssumeRole",
    "Condition": { "StringEquals": { "aws:SourceAccount": "${ACCT}" },
      "ArnLike": { "aws:SourceArn": "arn:aws:ssm:*:${ACCT}:automation-execution/*" } } } ] }
EOF
aws iam create-role --role-name "${ROLE}" --assume-role-policy-document "file://${WORK}/trust.json"
aws iam put-role-policy --role-name "${ROLE}" --policy-name fix-ssh --policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":"ec2:DescribeSecurityGroups","Resource":"*"}]}'
put_remediation() {
cat > "${WORK}/remediation.json" <<EOF
[ { "ConfigRuleName": "${RULE}", "TargetType": "SSM_DOCUMENT", "TargetId": "AWS-DisableIncomingSSHOnPort22",
  "Automatic": $1, "MaximumAutomaticAttempts": 3, "RetryAttemptSeconds": 60,
  "Parameters": { "AutomationAssumeRole": { "StaticValue": { "Values": ["arn:aws:iam::${ACCT}:role/${ROLE}"] } },
    "SecurityGroupIds": { "ResourceValue": { "Value": "RESOURCE_ID" } } } } ]
EOF
aws configservice put-remediation-configurations --remediation-configurations "file://${WORK}/remediation.json"
}
fix_now() { aws configservice start-remediation-execution --config-rule-name "${RULE}" --resource-keys "resourceType=AWS::EC2::SecurityGroup,resourceId=${SG}"; }
fix_status() {
  aws configservice describe-remediation-execution-status --config-rule-name "${RULE}" --query 'RemediationExecutionStatuses[].[State,StepDetails[].[Name,State,ErrorMessage]]' --output json
}
sleep 20
put_remediation false
fix_now
sleep 60
fix_status
ssh_rules
```
**Hỏng:** `FAILED`, `ErrorMessage` nêu `UnauthorizedOperation` cho `RevokeSecurityGroupIngress`; rule cổng 22 vẫn còn. Lỗi nằm ở **role của Automation**, không ở rule hay quyền của bạn. Lỗi về assume role thì xem trust policy: principal phải là `ssm.amazonaws.com`.

### 4. Sửa quyền, chạy lại, rồi bật tự động
```bash
aws iam put-role-policy --role-name "${ROLE}" --policy-name fix-ssh --policy-document "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Action\":\"ec2:DescribeSecurityGroups\",\"Resource\":\"*\"},{\"Effect\":\"Allow\",\"Action\":\"ec2:RevokeSecurityGroupIngress\",\"Resource\":\"arn:aws:ec2:${AWS_DEFAULT_REGION}:${ACCT}:security-group/${SG}\"}]}"
sleep 30
fix_now
sleep 60
fix_status
ssh_rules
put_remediation true
open_ssh
sleep 300
ssh_rules
verdict
```
**Mong đợi:** `SUCCEEDED` và `ssh_rules` rỗng. Sau khi bật tự động và mở lại cổng, vài phút sau `ssh_rules` lại rỗng mà bạn không làm gì. Chưa thấy thì chờ thêm; nếu đã hết số lần thử, xem `describe-remediation-exceptions`. Nhìn lại: cổng vẫn **mở trong vài phút**. Config phát hiện và sửa, không ngăn. Muốn ngăn từ đầu thì cần bước 5.

### 5. Luật Guard viết vội, và test làm lộ lỗi
```bash
guard_file() {
cat > "${WORK}/ssh.guard" <<EOF
let sgs = Resources.*[ Type == 'AWS::EC2::SecurityGroup' ]
rule no_public_ssh when %sgs !empty {
  %sgs.Properties {
    when SecurityGroupIngress exists {
      SecurityGroupIngress[ CidrIp == '0.0.0.0/0' or CidrIpv6 == '::/0' ] {
        $1
      }
    } } }
EOF
}
guard_file "FromPort != 22 <<Khong mo cong 22 ra internet>>"
cat > "${WORK}/ssh_tests.yaml" <<'EOF'
---
- { name: khong co security group, expectations: { rules: { no_public_ssh: SKIP } },
    input: {} }
- { name: mo dung cong 22, expectations: { rules: { no_public_ssh: FAIL } },
    input: { Resources: { A: { Type: "AWS::EC2::SecurityGroup", Properties: { SecurityGroupIngress: [ { IpProtocol: tcp, FromPort: 22, ToPort: 22, CidrIp: 0.0.0.0/0 } ] } } } } }
- { name: dai cong chua 22, expectations: { rules: { no_public_ssh: FAIL } },
    input: { Resources: { A: { Type: "AWS::EC2::SecurityGroup", Properties: { SecurityGroupIngress: [ { IpProtocol: tcp, FromPort: 0, ToPort: 1024, CidrIp: 0.0.0.0/0 } ] } } } } }
- { name: web cong khai 443, expectations: { rules: { no_public_ssh: PASS } },
    input: { Resources: { A: { Type: "AWS::EC2::SecurityGroup", Properties: { SecurityGroupIngress: [ { IpProtocol: tcp, FromPort: 443, ToPort: 443, CidrIp: 0.0.0.0/0 } ] } } } } }
EOF
cfn-guard test --rules-file "${WORK}/ssh.guard" --test-data "${WORK}/ssh_tests.yaml"
```
**Hỏng:** ca "dai cong chua 22" mong `FAIL` nhưng luật cho `PASS`: dải 0–1024 có `FromPort` là 0. Sửa bằng so sánh khoảng và cấm mở mọi giao thức:
```bash
guard_file "IpProtocol != '-1' <<Khong mo moi giao thuc ra internet>>
        when IpProtocol in ['tcp', '6', 6] {
          FromPort > 22 or ToPort < 22 <<Khong mo cong 22 ra internet>>
        }"
cfn-guard test --rules-file "${WORK}/ssh.guard" --test-data "${WORK}/ssh_tests.yaml"
```
**Mong đợi:** cả bốn ca đúng kỳ vọng.

### 6. Script cho CI
```bash
cat > "${WORK}/template.yaml" <<'EOF'
Resources:
  Admin:
    Type: AWS::EC2::SecurityGroup
    Properties:
      GroupDescription: admin
      SecurityGroupIngress: [ { IpProtocol: tcp, FromPort: 20, ToPort: 30, CidrIp: 0.0.0.0/0 } ]
EOF
cat > "${WORK}/ci.sh" <<'EOF'
set -euo pipefail
cd "$(dirname "$0")"
cfn-guard test --rules-file ssh.guard --test-data ssh_tests.yaml
cfn-guard validate --data template.yaml --rules ssh.guard --show-summary fail
echo "Dat, cho phep trien khai"
EOF
bash "${WORK}/ci.sh"; echo "exit=$?"
```
**Mong đợi:** báo vi phạm `no_public_ssh`, `exit` khác 0, không có dòng "Dat". Sửa `CidrIp` thành `10.0.0.0/8` rồi chạy lại: `exit=0`. Luật vẫn còn lỗ: `CidrIp: !Ref TenThamSo` và tài nguyên rời `AWS::EC2::SecurityGroupIngress` đều lọt. Vì vậy giữ cả Guard lẫn Config, và dùng CloudFormation Hooks khi cần chặn ở phía AWS.

## Câu hỏi tự kiểm
1. Người tạo security group bằng Console có bị luật Guard trong CI chặn không? *(Gợi ý: chốt nằm ở đâu?)*
2. `restricted-ssh` rỗng kết quả: nêu ba nguyên nhân trước khi kết luận "đạt". *(Gợi ý: recorder, loại tài nguyên, lần chấm.)*
3. Vì sao không gắn `AWS-CloseSecurityGroup` làm remediation tự động? *(Gợi ý: phạm vi tác động.)*
4. Rule do Security Hub CSPM tạo thì gắn remediation kiểu này được không? *(Gợi ý: service-linked rule.)*

## Dọn dẹp
Chỉ chạy khi recorder `default` là do lab này tạo.
```bash
aws configservice delete-remediation-configuration --config-rule-name "${RULE}"
aws configservice delete-config-rule --config-rule-name "${RULE}"
aws configservice stop-configuration-recorder --configuration-recorder-name default
aws configservice delete-delivery-channel --delivery-channel-name default
aws configservice delete-configuration-recorder --configuration-recorder-name default
aws ec2 delete-security-group --group-id "${SG}"
aws ec2 delete-vpc --vpc-id "${VPC}"
aws iam delete-role-policy --role-name "${ROLE}" --policy-name fix-ssh
aws iam delete-role --role-name "${ROLE}"
aws s3 rm "s3://${BUCKET}" --recursive
aws s3api delete-bucket --bucket "${BUCKET}"
rm -r "${WORK}"
```
Báo `RemediationInProgressException` là remediation còn đang chạy; `ResourceInUseException` là rule còn gắn remediation hoặc đang xoá: chờ rồi chạy lại từ lệnh đầu. Service-linked role `AWSServiceRoleForConfig` để lại được, không tính phí. Kiểm không còn sót, cả ba lệnh phải rỗng:
```bash
aws configservice describe-configuration-recorders --query 'ConfigurationRecorders[].name' --output text
aws configservice describe-config-rules --query "ConfigRules[?ConfigRuleName=='${RULE}'].ConfigRuleState" --output text
aws ec2 describe-vpcs --filters "Name=vpc-id,Values=${VPC}" --query 'Vpcs[].VpcId' --output text
```

## Tham khảo
- [restricted-ssh](https://docs.aws.amazon.com/config/latest/developerguide/restricted-ssh.html) · [Remediation tự động](https://docs.aws.amazon.com/config/latest/developerguide/setup-autoremediation.html) · [Bucket policy cho Config](https://docs.aws.amazon.com/config/latest/developerguide/s3-bucket-policy.html) · [AWS-DisableIncomingSSHOnPort22](https://docs.aws.amazon.com/systems-manager-automation-runbooks/latest/userguide/disable-incoming-ssh.html)
- [Viết luật Guard](https://docs.aws.amazon.com/cfn-guard/latest/ug/writing-rules.html) · [Test luật Guard](https://docs.aws.amazon.com/cfn-guard/latest/ug/testing-rules.html) · [cfn-guard validate](https://docs.aws.amazon.com/cfn-guard/latest/ug/cfn-guard-validate.html)

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
