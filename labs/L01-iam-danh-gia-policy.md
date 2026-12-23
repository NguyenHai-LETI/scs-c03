# 🛂 Lab 01 — IAM: đoán, thử và giải thích kết quả đánh giá policy

> **Chưa chạy thử trên tài khoản AWS thật.** Lệnh và kết quả mong đợi viết theo docs AWS, chữ trong thông báo lỗi có thể khác đôi chút.
>
> Task liên quan: [4.2 Phân quyền](../D4-iam/4.2-phan-quyen.md) · Thời gian người học làm: khoảng 45–60 phút (ước tính) · Mức quyền cần: quản trị IAM và S3, `sts:AssumeRole`, `access-analyzer:ValidatePolicy`, `access-analyzer:CheckNoNewAccess`
>
> Chi phí: IAM và policy validation miễn phí. `check-no-new-access` [tính phí theo số lần gọi](https://aws.amazon.com/iam/access-analyzer/pricing/), bài này gọi một lần. S3 tính phí request và vài byte lưu trữ.

## Mục tiêu

- Thấy tận mắt permissions boundary là trần, không phải nguồn cấp quyền (4.2.3).
- Phân biệt implicit deny với explicit deny qua chính thông báo AccessDenied (4.2.4).
- Hiểu vì sao condition không khớp khi key vắng mặt trong request (4.2.3).
- Kiểm policy trước khi áp dụng bằng Access Analyzer và policy simulator (4.2.4, 4.2.5).

## Chuẩn bị

Dùng tài khoản thử riêng, **không dùng tài khoản production**. Đăng nhập bằng IAM role hoặc IAM user, không dùng root user vì root không assume role được. Cần AWS CLI v2. Mở một terminal bash hoặc zsh và giữ nguyên tới hết bài.

```bash
export AWS_REGION=ap-southeast-1 AWS_PAGER=""
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
SFX=$(openssl rand -hex 4)
BUCKET="scs-lab01-${SFX}"
ROLE="scs-lab01-app-${SFX}"
ROLE_ARN="arn:aws:iam::${ACCOUNT_ID}:role/${ROLE}"
BOUNDARY_ARN="arn:aws:iam::${ACCOUNT_ID}:policy/scs-lab01-boundary-${SFX}"
mkdir -p "${HOME}/scs-lab01-${SFX}" && cd "${HOME}/scs-lab01-${SFX}"
declare -p AWS_REGION AWS_PAGER ACCOUNT_ID SFX BUCKET ROLE ROLE_ARN BOUNDARY_ARN > env.sh
```

Lỡ đóng terminal thì đặt lại `AWS_PROFILE` nếu bạn có dùng (biến này không nằm trong `env.sh`), vào lại thư mục này, chạy `source env.sh` rồi dán lại hàm `as_role` ở bước 3. Bucket ở `us-east-1` thì bỏ tham số `--create-bucket-configuration`.

## Các bước

### Bước 1. Tạo dữ liệu thử

```bash
aws s3api create-bucket --bucket "${BUCKET}" \
  --create-bucket-configuration "LocationConstraint=${AWS_REGION}"
printf 'du lieu thu\n' > note.txt
aws s3api put-object --bucket "${BUCKET}" --key team/note.txt --body note.txt
aws s3api put-object --bucket "${BUCKET}" --key secret/note.txt --body note.txt
```

**Mong đợi:** hai lần `put-object` trả về `ETag`.

### Bước 2. Viết boundary và identity policy, kiểm trước khi tạo

Identity policy cho đọc cả bucket nhưng có Deny ở `secret/`, chỉ cho liệt kê prefix `team/`, và cho gọi SQS. Boundary **không** nhắc tới SQS.

```bash
cat > boundary.json <<EOF
{ "Version": "2012-10-17", "Statement": [
  { "Sid": "MaxS3", "Effect": "Allow", "Action": ["s3:GetObject", "s3:ListBucket"],
    "Resource": ["arn:aws:s3:::${BUCKET}", "arn:aws:s3:::${BUCKET}/*"] } ] }
EOF
cat > identity.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    { "Sid": "ReadObjects", "Effect": "Allow", "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::${BUCKET}/*" },
    { "Sid": "ListTeamOnly", "Effect": "Allow", "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::${BUCKET}",
      "Condition": { "StringLike": { "s3:prefix": "team/*" } } },
    { "Sid": "ListQueues", "Effect": "Allow", "Action": "sqs:ListQueues", "Resource": "*" },
    { "Sid": "NeverReadSecret", "Effect": "Deny", "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::${BUCKET}/secret/*" }
  ]
}
EOF
cat > trust.json <<EOF
{ "Version": "2012-10-17", "Statement": [
  { "Effect": "Allow", "Principal": { "AWS": "arn:aws:iam::${ACCOUNT_ID}:root" }, "Action": "sts:AssumeRole" } ] }
EOF
cat > too-wide.json <<'EOF'
{ "Version": "2012-10-17", "Statement": [{ "Effect": "Allow", "Action": "iam:PassRole", "Resource": "*" }] }
EOF
for f in boundary identity too-wide; do
  echo "== ${f}"
  aws accessanalyzer validate-policy --policy-type IDENTITY_POLICY \
    --policy-document "file://${f}.json" \
    --query 'findings[].[findingType,issueCode]' --output text
done
```

**Mong đợi:** `too-wide` có dòng `SECURITY_WARNING PASS_ROLE_WITH_STAR_IN_RESOURCE`. Hai policy kia không có `ERROR`. Validation chỉ xét cú pháp và thực hành tốt; nó không biết boundary của bạn thiếu SQS. File `too-wide.json` chỉ để kiểm, không gắn vào đâu.

### Bước 3. Tạo role và chạy bốn request

```bash
aws iam create-policy --policy-name "scs-lab01-boundary-${SFX}" \
  --policy-document file://boundary.json --query Policy.Arn --output text
aws iam create-role --role-name "${ROLE}" --assume-role-policy-document file://trust.json \
  --permissions-boundary "${BOUNDARY_ARN}" --query Role.Arn --output text
aws iam put-role-policy --role-name "${ROLE}" --policy-name app --policy-document file://identity.json
sleep 20

as_role() {
  local role_arn="$1" creds
  shift
  creds=$(aws sts assume-role --role-arn "${role_arn}" --role-session-name lab \
    --query 'Credentials.[AccessKeyId,SecretAccessKey,SessionToken]' --output text) || return 1
  (
    unset AWS_PROFILE AWS_DEFAULT_PROFILE
    export AWS_ACCESS_KEY_ID="$(printf '%s' "${creds}" | cut -f1)"
    export AWS_SECRET_ACCESS_KEY="$(printf '%s' "${creds}" | cut -f2)"
    export AWS_SESSION_TOKEN="$(printf '%s' "${creds}" | cut -f3)"
    "$@"
  )
}
ROLE_ARN="arn:aws:iam::${ACCOUNT_ID}:role/${ROLE}"
as_role "${ROLE_ARN}" aws s3api list-objects-v2 --bucket "${BUCKET}" --prefix team/ --query 'Contents[].Key'
as_role "${ROLE_ARN}" aws s3api list-objects-v2 --bucket "${BUCKET}"
as_role "${ROLE_ARN}" aws s3api get-object --bucket "${BUCKET}" --key secret/note.txt out.txt
as_role "${ROLE_ARN}" aws sqs list-queues
```

`assume-role` báo AccessDenied ngay sau khi tạo role thì chờ thêm rồi chạy lại: thay đổi IAM [cần thời gian lan truyền](https://docs.aws.amazon.com/IAM/latest/UserGuide/troubleshoot_general.html#troubleshoot_general_eventual-consistency).

Trước khi đọc bảng, hãy tự đoán kết quả từng lệnh:

| Lệnh | Mong đợi | Đoạn cần tìm trong thông báo |
|---|---|---|
| Liệt kê `team/` | Được, thấy `team/note.txt` | |
| Liệt kê không có prefix | Từ chối, implicit | `because no identity-based policy allows the s3:ListBucket action` |
| Đọc `secret/note.txt` | Từ chối, explicit | `with an explicit deny in an identity-based policy` |
| `sqs list-queues` | Từ chối, implicit | `because no permissions boundary allows …` |

Lệnh thứ hai hỏng vì request không có `s3:prefix`, nên `StringLike` không khớp và câu Allow không áp dụng.

### Bước 4. Cố ý sửa sai chỗ, rồi chẩn đoán

Phản xạ thường gặp khi SQS bị từ chối là cấp thêm quyền vào identity policy. Hãy thử:

```bash
cat > more-sqs.json <<'EOF'
{ "Version": "2012-10-17", "Statement": [{ "Effect": "Allow", "Action": "sqs:*", "Resource": "*" }] }
EOF
aws iam put-role-policy --role-name "${ROLE}" --policy-name more-sqs --policy-document file://more-sqs.json
sleep 15
as_role "${ROLE_ARN}" aws sqs list-queues
aws iam simulate-principal-policy --policy-source-arn "${ROLE_ARN}" \
  --action-names sqs:ListQueues \
  --query 'EvaluationResults[].[EvalActionName,EvalDecision,PermissionsBoundaryDecisionDetail.AllowedByPermissionsBoundary]'
```

**Mong đợi:** vẫn lỗi y như cũ. Simulator trả `implicitDeny` và `AllowedByPermissionsBoundary` là `false`. Chỗ thiếu là boundary, nên thêm Allow ở identity policy bao nhiêu cũng vô ích. Gỡ phần cấp thừa, soạn boundary mới và **thử bản nháp** trước khi áp dụng:

```bash
aws iam delete-role-policy --role-name "${ROLE}" --policy-name more-sqs
cat > boundary-v2.json <<EOF
{ "Version": "2012-10-17", "Statement": [
  { "Sid": "MaxS3", "Effect": "Allow", "Action": ["s3:GetObject", "s3:ListBucket"],
    "Resource": ["arn:aws:s3:::${BUCKET}", "arn:aws:s3:::${BUCKET}/*"] },
  { "Sid": "MaxSqsList", "Effect": "Allow", "Action": "sqs:ListQueues", "Resource": "*" } ] }
EOF
aws iam simulate-principal-policy --policy-source-arn "${ROLE_ARN}" \
  --action-names sqs:ListQueues --permissions-boundary-policy-input-list "$(cat boundary-v2.json)" \
  --query 'EvaluationResults[].EvalDecision' --output text
aws accessanalyzer check-no-new-access --policy-type IDENTITY_POLICY \
  --existing-policy-document file://boundary.json --new-policy-document file://boundary-v2.json \
  --query '{result:result,reasons:reasons}'
```

**Mong đợi:** simulator trả `allowed`. `check-no-new-access` trả `FAIL` vì bản mới rộng hơn bản cũ. Ở đây `FAIL` là đúng ý đồ: nó buộc có người duyệt phần quyền tăng thêm. Lệnh vẫn thoát với mã 0, nên CI phải tự đọc `result`.

```bash
aws iam create-policy-version --policy-arn "${BOUNDARY_ARN}" \
  --policy-document file://boundary-v2.json --set-as-default
sleep 15
as_role "${ROLE_ARN}" aws sqs list-queues && echo "SQS: duoc phep"
```

**Mong đợi:** in `SQS: duoc phep`, dù danh sách queue có thể trống.

### Bước 5. Mô phỏng condition

```bash
aws iam simulate-principal-policy --policy-source-arn "${ROLE_ARN}" \
  --action-names s3:ListBucket --resource-arns "arn:aws:s3:::${BUCKET}" \
  --query 'EvaluationResults[].[EvalDecision,MissingContextValues]'
aws iam simulate-principal-policy --policy-source-arn "${ROLE_ARN}" \
  --action-names s3:ListBucket --resource-arns "arn:aws:s3:::${BUCKET}" \
  --context-entries ContextKeyName=s3:prefix,ContextKeyValues=team/,ContextKeyType=string \
  --query 'EvaluationResults[].EvalDecision' --output text
```

**Mong đợi:** lần đầu `implicitDeny` và `s3:prefix` nằm trong `MissingContextValues`; lần sau `allowed`. Kết quả mô phỏng chỉ đúng khi bạn nhập đủ context.

## Câu hỏi tự kiểm

1. Boundary cho phép `s3:ListBucket` không điều kiện, sao liệt kê cả bucket vẫn bị chặn? *Gợi ý: ai là bên cấp quyền?*
2. Thêm bucket policy Allow đọc `secret/` cho role này thì có đọc được không? *Gợi ý: explicit deny.*
3. Một đội được tự tạo role, bạn cần những câu nào để họ không gỡ boundary? *Gợi ý: [mục 5.1](../D4-iam/4.2-phan-quyen.md#51-permissions-boundary-cho-đội-khác-tự-tạo-role-mà-không-leo-thang).*
4. Simulator báo `allowed` mà request thật bị từ chối, kiểm gì tiếp? *Gợi ý: RCP, VPC endpoint policy, giá trị context.*

## Dọn dẹp

Xoá inline policy trước, rồi role, rồi mới tới boundary. Policy có nhiều version thì phải xoá version không mặc định trước.

```bash
aws iam delete-role-policy --role-name "${ROLE}" --policy-name app
aws iam delete-role --role-name "${ROLE}"
aws iam delete-policy-version --policy-arn "${BOUNDARY_ARN}" --version-id v1
aws iam delete-policy --policy-arn "${BOUNDARY_ARN}"
aws s3 rm "s3://${BUCKET}" --recursive
aws s3api delete-bucket --bucket "${BUCKET}"
aws iam list-roles --query "Roles[?contains(RoleName,'${SFX}')].RoleName" --output text
aws iam list-policies --scope Local --query "Policies[?contains(PolicyName,'${SFX}')].PolicyName" --output text
aws s3api list-buckets --query "Buckets[?contains(Name,'${SFX}')].Name" --output text
```

**Mong đợi:** ba lệnh cuối không in gì. Dừng giữa bài thì có hai trường hợp. Còn inline policy `more-sqs`: chạy `aws iam delete-role-policy --role-name "${ROLE}" --policy-name more-sqs`, rồi chạy lại từ `delete-role`. Chưa có version `v2`: bỏ qua lệnh `delete-policy-version`. Cuối cùng xoá thư mục `scs-lab01-…` trong thư mục home.

## Tham khảo

- [Thông báo access denied](https://docs.aws.amazon.com/IAM/latest/UserGuide/troubleshoot_access-denied.html) · [SimulatePrincipalPolicy](https://docs.aws.amazon.com/IAM/latest/APIReference/API_SimulatePrincipalPolicy.html) · [custom policy check](https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-custom-policy-checks.html) · [danh sách policy check](https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-reference-policy-checks.html)

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
