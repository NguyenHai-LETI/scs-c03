# 🔑 Lab 09 — Secrets Manager: xoay secret bằng Lambda, làm kẹt rồi gỡ
> **Chưa chạy thử trên tài khoản AWS thật.** Lệnh đối chiếu với docs AWS ngày 2026-12-23.
> Task liên quan: [5.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md) · Thời gian người học làm: khoảng 45–60 phút · Chi phí: [Secrets Manager](https://aws.amazon.com/secrets-manager/pricing/) 0,40 USD mỗi secret mỗi tháng (chia theo thời gian lưu) và 0,05 USD mỗi 10.000 lời gọi API; Lambda và CloudWatch Logs theo dùng; Parameter Store tier standard không tính phí
> Quyền cần: quản trị Secrets Manager, Lambda, IAM, SSM Parameter Store, CloudWatch Logs trong **tài khoản thử riêng**

## Mục tiêu
- Viết đủ bốn bước `createSecret`, `setSecret`, `testSecret`, `finishSecret` (5.3.1).
- Đọc nhãn `AWSCURRENT`, `AWSPENDING`, `AWSPREVIOUS` để biết việc xoay đang ở đâu (5.3.1).
- Làm rotation kẹt vì thiếu quyền, rồi chọn đúng cách gỡ theo mật khẩu mà backend đang nhận (5.3.1).

## Chuẩn bị
Không dùng tài khoản production. Cần AWS CLI v2, `zip`, `openssl`. Chạy trong cùng một cửa sổ terminal.

Thay cho database, lab dùng một parameter chứa **SHA-256 của mật khẩu**. Nó đóng vai backend: chỉ nhận mật khẩu nào có hash khớp.
```bash
export AWS_PAGER="" AWS_DEFAULT_REGION=ap-southeast-1
ACCT=$(aws sts get-caller-identity --query Account --output text)
SFX=$(openssl rand -hex 4)
NAME="lab09-${SFX}"
PARAM="/lab09/${SFX}/backend-hash"
WORK=$(mktemp -d)
echo "${ACCT} ${NAME}"
```

## Các bước

### 1. Tạo secret và backend giả
```bash
PW=$(aws secretsmanager get-random-password --password-length 24 --exclude-punctuation --query RandomPassword --output text)
SECRET_ARN=$(aws secretsmanager create-secret --name "${NAME}" --secret-string "${PW}" --query ARN --output text)
hash_of() { printf '%s' "$1" | openssl dgst -sha256 -r | cut -d' ' -f1; }
aws ssm put-parameter --name "${PARAM}" --type String --value "$(hash_of "${PW}")"
unset PW
check_app() {
  CUR=$(aws secretsmanager get-secret-value --secret-id "${SECRET_ARN}" --query SecretString --output text)
  BACK=$(aws ssm get-parameter --name "${PARAM}" --query Parameter.Value --output text)
  if [ "$(hash_of "${CUR}")" = "${BACK}" ]; then echo "DANG NHAP DUOC"; else echo "SAI MAT KHAU"; fi
}
labels() { aws secretsmanager list-secret-version-ids --secret-id "${SECRET_ARN}" --query 'Versions[].[VersionId,join(`","`,VersionStages)]' --output text; }
check_app
labels
```
**Mong đợi:** `DANG NHAP DUOC`, một version mang nhãn `AWSCURRENT`. `check_app` làm đúng việc của ứng dụng: đọc `AWSCURRENT` rồi đăng nhập.

### 2. Viết function
```bash
cat > "${WORK}/index.py" <<'PY'
import hashlib, os
import boto3
sm = boto3.client("secretsmanager")
ssm = boto3.client("ssm")
PARAM = os.environ["PARAM"]

def digest(value): return hashlib.sha256(value.encode()).hexdigest()

def read(arn, stage, token=None):
    args = {"SecretId": arn, "VersionStage": stage}
    if token:
        args["VersionId"] = token
    return sm.get_secret_value(**args)["SecretString"]

def backend(): return ssm.get_parameter(Name=PARAM)["Parameter"]["Value"]

def handler(event, context):
    arn, token, step = event["SecretId"], event["ClientRequestToken"], event["Step"]
    versions = sm.describe_secret(SecretId=arn)["VersionIdsToStages"]
    if "AWSCURRENT" in versions.get(token, []):
        return
    if "AWSPENDING" not in versions.get(token, []):
        raise ValueError("Version khong mang nhan AWSPENDING")
    if step == "createSecret":
        try:
            read(arn, "AWSPENDING", token)
        except sm.exceptions.ResourceNotFoundException:
            new = sm.get_random_password(PasswordLength=24, ExcludePunctuation=True)["RandomPassword"]
            sm.put_secret_value(SecretId=arn, ClientRequestToken=token, SecretString=new, VersionStages=["AWSPENDING"])
    elif step == "setSecret":
        pending = digest(read(arn, "AWSPENDING", token))
        now = backend()
        if now == pending:
            return
        if now != digest(read(arn, "AWSCURRENT")):
            raise ValueError("AWSCURRENT khong dang nhap duoc, dung lai")
        ssm.put_parameter(Name=PARAM, Value=pending, Type="String", Overwrite=True)
    elif step == "testSecret":
        if backend() != digest(read(arn, "AWSPENDING", token)):
            raise ValueError("AWSPENDING khong dang nhap duoc")
    elif step == "finishSecret":
        old = next(v for v, s in versions.items() if "AWSCURRENT" in s)
        sm.update_secret_version_stage(SecretId=arn, VersionStage="AWSCURRENT", MoveToVersionId=token, RemoveFromVersionId=old)
    print(step, "xong")
PY
(cd "${WORK}" && zip -q function.zip index.py)
```
Hai chi tiết đáng nhớ: mỗi bước chạy lại được mà không gây hại, và log không in giá trị secret.

### 3. Role, function và quyền gọi
```bash
write_policy() {
cat > "${WORK}/policy.json" <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": [$1], "Resource": "${SECRET_ARN}" },
    { "Effect": "Allow", "Action": ["ssm:GetParameter", "ssm:PutParameter"],
      "Resource": "arn:aws:ssm:${AWS_DEFAULT_REGION}:${ACCT}:parameter${PARAM}" },
    { "Effect": "Allow", "Resource": "*", "Action": "secretsmanager:GetRandomPassword" }
  ]
}
EOF
aws iam put-role-policy --role-name "${NAME}" --policy-name rotate --policy-document "file://${WORK}/policy.json"
}
BASE='"secretsmanager:DescribeSecret","secretsmanager:GetSecretValue","secretsmanager:PutSecretValue"'
FULL="${BASE},\"secretsmanager:UpdateSecretVersionStage\""
aws iam create-role --role-name "${NAME}" --assume-role-policy-document \
  '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
aws iam attach-role-policy --role-name "${NAME}" --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
write_policy "${FULL}"
sleep 20
FN_ARN=$(aws lambda create-function --function-name "${NAME}" --runtime python3.14 --handler index.handler --timeout 30 \
  --role "arn:aws:iam::${ACCT}:role/${NAME}" --zip-file "fileb://${WORK}/function.zip" \
  --environment "Variables={PARAM=${PARAM}}" --query FunctionArn --output text)
aws lambda wait function-active-v2 --function-name "${NAME}"
aws lambda add-permission --function-name "${NAME}" --statement-id secretsmanager --action lambda:InvokeFunction \
  --principal secretsmanager.amazonaws.com --source-account "${ACCT}"
```
Báo role không assume được thì chờ thêm rồi chạy lại `create-function`: IAM có độ trễ lan truyền.

### 4. Xoay lần đầu, thành công
```bash
aws secretsmanager rotate-secret --secret-id "${SECRET_ARN}" --rotation-lambda-arn "${FN_ARN}" --rotation-rules AutomaticallyAfterDays=30
sleep 45
labels
check_app
```
**Mong đợi:** version mới mang `AWSCURRENT` (có thể kèm `AWSPENDING`), version cũ mang `AWSPREVIOUS`, và `DANG NHAP DUOC`. `RotateSecret` chạy bất đồng bộ: lệnh trả về thành công **không** có nghĩa là đã xoay xong.

### 5. Làm kẹt: bỏ quyền chuyển nhãn
```bash
write_policy "${BASE}"
sleep 60
aws secretsmanager rotate-secret --secret-id "${SECRET_ARN}"
sleep 60
labels
check_app
```
**Hỏng:** `AWSPENDING` nằm ở một version **khác** `AWSCURRENT`, và `check_app` báo `SAI MAT KHAU`. Backend đã đổi sang mật khẩu mới ở `setSecret`, còn ứng dụng vẫn đọc mật khẩu cũ. Nếu lần này vẫn xoay được, quyền cũ chưa hết hiệu lực: chờ thêm rồi làm lại.

Chẩn đoán:
```bash
aws logs filter-log-events --log-group-name "/aws/lambda/${NAME}" --filter-pattern '"AccessDeniedException"' --query 'events[-1].message' --output json
aws secretsmanager rotate-secret --secret-id "${SECRET_ARN}"
```
**Mong đợi:** log nêu thiếu `secretsmanager:UpdateSecretVersionStage`. Lệnh thứ hai báo lỗi vì lần xoay trước chưa xong.

### 6. Gỡ đúng cách
Hỏi trước: **backend đang nhận mật khẩu nào?**
```bash
stage_id() { aws secretsmanager list-secret-version-ids --secret-id "${SECRET_ARN}" --query "Versions[?contains(VersionStages, '$1')].VersionId | [0]" --output text; }
CUR_ID=$(stage_id AWSCURRENT)
PEND_ID=$(stage_id AWSPENDING)
PEND_PW=$(aws secretsmanager get-secret-value --secret-id "${SECRET_ARN}" --version-id "${PEND_ID}" --query SecretString --output text)
[ "$(hash_of "${PEND_PW}")" = "$(aws ssm get-parameter --name "${PARAM}" --query Parameter.Value --output text)" ] && echo "Backend dang nhan AWSPENDING"
unset PEND_PW
```

| Backend đang nhận | Cách gỡ |
|---|---|
| `AWSPENDING` (lab này) | Chuyển `AWSCURRENT` sang version đó |
| `AWSCURRENT` | Gỡ nhãn `AWSPENDING`, sửa nguyên nhân, xoay lại |

Khôi phục dịch vụ trước, sửa nguyên nhân gốc sau, rồi chứng minh xoay được:
```bash
aws secretsmanager update-secret-version-stage --secret-id "${SECRET_ARN}" --version-stage AWSCURRENT \
  --move-to-version-id "${PEND_ID}" --remove-from-version-id "${CUR_ID}"
check_app
write_policy "${FULL}"
sleep 60
aws secretsmanager rotate-secret --secret-id "${SECRET_ARN}"
sleep 45
labels
check_app
```
**Mong đợi:** `DANG NHAP DUOC` ngay sau lệnh đầu, và lần xoay cuối đưa `AWSCURRENT` sang version mới. Nếu gỡ nhãn `AWSPENDING` ở đây thay vì chuyển `AWSCURRENT`, bạn mất dấu mật khẩu duy nhất mà backend còn nhận.

## Câu hỏi tự kiểm
1. Vì sao `setSecret` kiểm `AWSCURRENT` còn đăng nhập được trước khi đổi? *(Gợi ý: confused deputy, và trạng thái lệch sẵn.)*
2. Ứng dụng cache secret trong 1 giờ thì lần xoay thành công gây lỗi gì? *(Gợi ý: xoay một user hay hai user luân phiên.)*
3. Function nằm trong subnet private, log dừng ở `createSecret`. Nghi gì đầu tiên? *(Gợi ý: đường tới endpoint Secrets Manager.)*
4. Secret dùng customer managed key thì role của function cần thêm gì? *(Gợi ý: đọc và ghi đều qua KMS.)*

## Dọn dẹp
Secret xoá bình thường phải chờ 7–30 ngày và khôi phục được trong thời gian đó. Lab xoá ngay bằng `--force-delete-without-recovery`; **đừng dùng cờ này với secret thật**.
```bash
aws secretsmanager delete-secret --secret-id "${SECRET_ARN}" --force-delete-without-recovery
aws lambda delete-function --function-name "${NAME}"
aws logs delete-log-group --log-group-name "/aws/lambda/${NAME}"
aws ssm delete-parameter --name "${PARAM}"
aws iam delete-role-policy --role-name "${NAME}" --policy-name rotate
aws iam detach-role-policy --role-name "${NAME}" --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
aws iam delete-role --role-name "${NAME}"
rm -r "${WORK}"
```
Kiểm không còn sót (hai lệnh đầu rỗng, lệnh cuối báo `NoSuchEntity`). Việc xoá secret chạy bất đồng bộ nên có thể còn thấy trong chốc lát:
```bash
aws secretsmanager list-secrets --include-planned-deletion --filters "Key=name,Values=${NAME}" --query 'SecretList[].Name' --output text
aws lambda list-functions --query "Functions[?FunctionName=='${NAME}'].FunctionName" --output text
aws iam get-role --role-name "${NAME}"
```
Lab dùng `aws/secretsmanager`, không tạo KMS key nên không có gì phải chờ xoá.

## Tham khảo
- [Bốn bước của function xoay secret](https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotate-secrets_lambda-functions.html) · [Quyền của function](https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets-required-permissions-function.html) · [Xử lý lỗi rotation](https://docs.aws.amazon.com/secretsmanager/latest/userguide/troubleshoot_rotation.html)
- [UpdateSecretVersionStage](https://docs.aws.amazon.com/secretsmanager/latest/apireference/API_UpdateSecretVersionStage.html) · [Xoá secret](https://docs.aws.amazon.com/secretsmanager/latest/userguide/manage_delete-secret.html) · [Lambda runtimes](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtimes.html)

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
