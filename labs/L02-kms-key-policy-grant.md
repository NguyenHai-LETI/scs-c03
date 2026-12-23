# 🔑 Lab 02 — KMS: key policy, grant, encryption context và ViaService

> **Chưa chạy thử trên tài khoản AWS thật.** Lệnh và kết quả mong đợi viết theo docs AWS, chữ trong thông báo lỗi có thể khác đôi chút.
>
> Task liên quan: [5.3 Secret, khoá và chứng chỉ](../D5-data-protection/5.3-secrets-khoa-chung-chi.md) · Thời gian người học làm: khoảng 60 phút (ước tính) · Mức quyền cần: quản trị IAM, KMS, S3; `sts:AssumeRole`; `cloudtrail:LookupEvents`
>
> Chi phí: customer managed key [1 USD/tháng, tính theo giờ](https://aws.amazon.com/kms/pricing/), và không tính phí khi đang chờ xoá. Request KMS và S3 tính riêng; KMS có 20.000 request miễn phí mỗi tháng.

## Mục tiêu

- Viết key policy tách người quản trị khỏi người dùng khoá (5.3.5).
- Phân biệt lỗi thiếu quyền với lỗi sai encryption context (5.3.5).
- Cấp quyền tạm bằng grant và grant token, rồi thu hồi (5.3.5).
- Lần ra nguyên nhân khi `kms:ViaService` chặn lời gọi trực tiếp (5.3.5, 4.2.4).

## Chuẩn bị

Dùng tài khoản thử riêng, **không dùng tài khoản production**, và không đăng nhập bằng root user. Cần AWS CLI v2 và `jq`. Giữ nguyên một terminal bash hoặc zsh tới hết bài. Hàm `as_role` chạy một lệnh dưới danh nghĩa role khác mà không đổi phiên hiện tại. Lỡ đóng terminal thì đặt lại `AWS_PROFILE` nếu bạn có dùng, vào lại thư mục lab, chạy `source env.sh`, rồi dán lại các hàm `as_role`, `user_stmt`, `key_policy`, `decrypt_as_batch` và hai dòng đặt `DIRECT`, `VIA_S3`. Đừng chạy lại khối chuẩn bị hay lệnh `create-key`: bạn sẽ có `SFX` mới hoặc thêm một key tính phí.

```bash
export AWS_REGION=ap-southeast-1 AWS_PAGER=""
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
SFX=$(openssl rand -hex 4)
BUCKET="scs-lab02-${SFX}"
ARN_PREFIX="arn:aws:iam::${ACCOUNT_ID}:role/scs-lab02-${SFX}"
mkdir -p "${HOME}/scs-lab02-${SFX}" && cd "${HOME}/scs-lab02-${SFX}"
declare -p AWS_REGION AWS_PAGER ACCOUNT_ID SFX BUCKET ARN_PREFIX > env.sh && printf 'du lieu thu\n' > plain.txt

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
```

## Các bước

### Bước 1. Tạo ba role và một bucket

`admin` quản key, `user` dùng key, `batch` chưa có quyền gì. Chỉ `user` có identity policy, và policy đó chỉ nói về S3.

```bash
cat > trust.json <<EOF
{ "Version": "2012-10-17", "Statement": [
  { "Effect": "Allow", "Principal": { "AWS": "arn:aws:iam::${ACCOUNT_ID}:root" }, "Action": "sts:AssumeRole" } ] }
EOF
cat > s3.json <<EOF
{ "Version": "2012-10-17", "Statement": [
  { "Effect": "Allow", "Action": ["s3:GetObject", "s3:PutObject"], "Resource": "arn:aws:s3:::${BUCKET}/*" } ] }
EOF
for r in admin user batch; do aws iam create-role --role-name "scs-lab02-${SFX}-${r}" \
  --assume-role-policy-document file://trust.json --query Role.Arn --output text; done
aws iam put-role-policy --role-name "scs-lab02-${SFX}-user" --policy-name s3 --policy-document file://s3.json
aws s3api create-bucket --bucket "${BUCKET}" \
  --create-bucket-configuration "LocationConstraint=${AWS_REGION}"
sleep 20
```

**Mong đợi:** ba ARN. Phải chờ vì KMS từ chối key policy nêu principal [mà nó chưa thấy](https://docs.aws.amazon.com/kms/latest/APIReference/API_CreateKey.html). Ở `us-east-1` thì bỏ `--create-bucket-configuration`.

### Bước 2. Tạo key với key policy tách vai

```bash
user_stmt() {
  cat <<EOF
{ "Sid": "$1", "Effect": "Allow", "Principal": { "AWS": "${ARN_PREFIX}-user" },
  "Action": ["kms:Encrypt", "kms:Decrypt", "kms:GenerateDataKey"], "Resource": "*",
  "Condition": { "StringEquals": $2 } }
EOF
}
key_policy() {
  cat <<EOF
{ "Version": "2012-10-17", "Statement": [
    { "Sid": "EnableIAMPolicies", "Effect": "Allow",
      "Principal": { "AWS": "arn:aws:iam::${ACCOUNT_ID}:root" }, "Action": "kms:*", "Resource": "*" },
    { "Sid": "KeyAdminsNoCrypto", "Effect": "Allow", "Principal": { "AWS": "${ARN_PREFIX}-admin" },
      "Action": ["kms:Describe*", "kms:List*", "kms:Get*", "kms:PutKeyPolicy", "kms:EnableKey",
                 "kms:DisableKey", "kms:RevokeGrant", "kms:ScheduleKeyDeletion", "kms:CancelKeyDeletion"],
      "Resource": "*" },
    $1 ] }
EOF
}
DIRECT=$(user_stmt UseWithAppContext '{ "kms:EncryptionContext:app": "scs-lab02" }')
VIA_S3=$(user_stmt UseThroughS3 "{ \"kms:ViaService\": \"s3.${AWS_REGION}.amazonaws.com\" }")
key_policy "${DIRECT}" > policy-1.json
KEY_ARN=$(aws kms create-key --description "scs-lab02 ${SFX}" --policy file://policy-1.json \
  --query KeyMetadata.Arn --output text)
declare -p KEY_ARN >> env.sh
aws kms create-alias --alias-name "alias/scs-lab02-${SFX}" --target-key-id "${KEY_ARN}"
```

**Mong đợi:** không có lỗi. `MalformedPolicyDocumentException` thường là do role chưa lan truyền; chờ thêm rồi chạy lại từ lệnh `create-key`.

> **Giữ câu `EnableIAMPolicies` ở mọi bản policy.** Nhờ nó, danh tính quản trị của bạn luôn sửa được key. Đừng dùng `--bypass-policy-lockout-safety-check`. Mặt trái: ai có quyền KMS rộng trong identity policy cũng dùng được key này.

### Bước 3. Tách vai và encryption context

```bash
as_role "${ARN_PREFIX}-admin" aws kms describe-key --key-id "${KEY_ARN}" --query KeyMetadata.KeyState
as_role "${ARN_PREFIX}-admin" aws kms encrypt --key-id "${KEY_ARN}" --plaintext fileb://plain.txt \
  --encryption-context app=scs-lab02,tenant=0042
as_role "${ARN_PREFIX}-user" aws kms encrypt --key-id "${KEY_ARN}" --plaintext fileb://plain.txt \
  --encryption-context app=scs-lab02,tenant=0042 --query CiphertextBlob --output text > cipher.b64
openssl base64 -d -A -in cipher.b64 -out cipher.bin
as_role "${ARN_PREFIX}-user" aws kms decrypt --key-id "${KEY_ARN}" --ciphertext-blob fileb://cipher.bin
as_role "${ARN_PREFIX}-user" aws kms decrypt --key-id "${KEY_ARN}" --ciphertext-blob fileb://cipher.bin \
  --encryption-context app=scs-lab02,tenant=9999
as_role "${ARN_PREFIX}-user" aws kms decrypt --key-id "${KEY_ARN}" --ciphertext-blob fileb://cipher.bin \
  --encryption-context app=scs-lab02,tenant=0042 --query Plaintext --output text | openssl base64 -d -A
```

| Lệnh | Mong đợi | Vì sao |
|---|---|---|
| `admin` xem key | `"Enabled"` | Có `kms:Describe*` |
| `admin` mã hoá | `AccessDeniedException` | Không ai cấp `kms:Encrypt` |
| `user` giải mã, không có context | `AccessDeniedException` | Condition của key policy không khớp |
| `user` giải mã, `tenant=9999` | `InvalidCiphertextException` | Qua được policy, nhưng context khác lúc mã hoá |
| `user` giải mã, đúng context | In `du lieu thu` | |

Hai lỗi ở giữa cần cách sửa khác hẳn: một bên sửa quyền, một bên sửa dữ liệu gửi lên.

### Bước 4. Cấp quyền tạm bằng grant

```bash
decrypt_as_batch() {
  as_role "${ARN_PREFIX}-batch" aws kms decrypt --key-id "${KEY_ARN}" --ciphertext-blob fileb://cipher.bin \
    --encryption-context app=scs-lab02,tenant=0042 --query Plaintext --output text "$@"
}
decrypt_as_batch
aws kms create-grant --key-id "${KEY_ARN}" --grantee-principal "${ARN_PREFIX}-batch" \
  --operations Decrypt --constraints 'EncryptionContextSubset={app=scs-lab02}' > grant.json
decrypt_as_batch --grant-tokens "$(jq -r .GrantToken grant.json)"
aws kms revoke-grant --key-id "${KEY_ARN}" --grant-id "$(jq -r .GrantId grant.json)"
sleep 60
decrypt_as_batch
```

**Mong đợi:** lần đầu bị từ chối. Có token thì chạy ngay, in ra chuỗi base64. Sau khi thu hồi thì lại bị từ chối. Thu hồi [thường lan trong vài giây, có khi vài phút](https://docs.aws.amazon.com/kms/latest/developerguide/grant-delete.html), nên nếu vẫn giải mã được thì chờ rồi thử lại.

### Bước 5. Cố ý làm hỏng bằng `kms:ViaService`

Có người đề nghị "chỉ cho dùng key qua S3" và thay luôn câu cấp quyền của `user`:

```bash
key_policy "${VIA_S3}" > policy-2.json
aws kms put-key-policy --key-id "${KEY_ARN}" --policy file://policy-2.json
sleep 30
as_role "${ARN_PREFIX}-user" aws kms decrypt --key-id "${KEY_ARN}" --ciphertext-blob fileb://cipher.bin \
  --encryption-context app=scs-lab02,tenant=0042
as_role "${ARN_PREFIX}-user" aws s3api put-object --bucket "${BUCKET}" --key note.txt --body plain.txt \
  --server-side-encryption aws:kms --ssekms-key-id "${KEY_ARN}" --query SSEKMSKeyId
```

**Mong đợi:** giải mã trực tiếp, vốn chạy ở bước 3, nay `AccessDeniedException`. Ghi qua S3 lại được. Lần ra nguyên nhân theo thứ tự:

1. **Lỗi là gì?** `AccessDeniedException`, không phải `InvalidCiphertextException` hay `DisabledException`. Vậy là chuyện quyền, không phải context hay trạng thái key.
2. **Ai vừa đổi gì?** Tìm trong CloudTrail. Sự kiện thường đến sau khoảng 5 phút, có thể lâu hơn.

```bash
for e in PutKeyPolicy Decrypt; do
  aws cloudtrail lookup-events --lookup-attributes "AttributeKey=EventName,AttributeValue=${e}" \
    --max-items 5 --output json | jq -r '.Events[].CloudTrailEvent | fromjson
      | [.eventTime, .eventName, .userIdentity.arn, .errorCode, .errorMessage] | @tsv'
done
aws kms get-key-policy --key-id "${KEY_ARN}" --policy-name default --query Policy --output text \
  | jq '.Statement[] | select(.Sid | startswith("Use"))'
```

3. **Condition nào không khớp?** Lời gọi trực tiếp không có key `kms:ViaService`, nên câu Allow không áp dụng.

Cách sửa đúng là hai câu Allow riêng cho hai đường dùng. Gộp cả hai điều kiện vào một câu thành phép AND, và đường nào cũng hỏng: gọi trực tiếp thì thiếu `ViaService`, còn S3 dùng encryption context của riêng nó.

```bash
key_policy "${DIRECT}, ${VIA_S3}" > policy-3.json
aws kms put-key-policy --key-id "${KEY_ARN}" --policy file://policy-3.json
sleep 30
as_role "${ARN_PREFIX}-user" aws kms decrypt --key-id "${KEY_ARN}" --ciphertext-blob fileb://cipher.bin \
  --encryption-context app=scs-lab02,tenant=0042 --query Plaintext --output text | openssl base64 -d -A
as_role "${ARN_PREFIX}-user" aws s3api get-object --bucket "${BUCKET}" --key note.txt out.txt --query SSEKMSKeyId
```

**Mong đợi:** cả hai lệnh đều chạy. Còn lỗi thì chờ thêm, vì thay đổi key policy cũng [lan truyền dần](https://docs.aws.amazon.com/kms/latest/developerguide/accessing-kms.html#programming-eventual-consistency).

## Câu hỏi tự kiểm

1. Role `admin` không mã hoá được. Nó có tự cấp cho mình quyền đó được không? *Gợi ý: `kms:PutKeyPolicy`.*
2. Bỏ câu `EnableIAMPolicies` thì ai còn sửa được key, và rủi ro là gì? *Gợi ý: role `admin` bị xoá.*
3. Vì sao gọi grant là "chỉ cho phép"? *Gợi ý: muốn chặn thì dùng gì?*

## Dọn dẹp

**KMS key không xoá ngay được**: thời gian chờ ngắn nhất là 7 ngày. Trong lúc chờ, key không dùng được và không tính phí. Object `note.txt` sẽ mất theo key, nên xoá nó trước.

```bash
aws s3 rm "s3://${BUCKET}" --recursive
aws s3api delete-bucket --bucket "${BUCKET}"
aws kms delete-alias --alias-name "alias/scs-lab02-${SFX}"
aws kms schedule-key-deletion --key-id "${KEY_ARN}" --pending-window-in-days 7
aws iam delete-role-policy --role-name "scs-lab02-${SFX}-user" --policy-name s3
for r in admin user batch; do aws iam delete-role --role-name "scs-lab02-${SFX}-${r}"; done
aws kms describe-key --key-id "${KEY_ARN}" --query 'KeyMetadata.[KeyState,DeletionDate]'
aws iam list-roles --query "Roles[?contains(RoleName,'${SFX}')].RoleName" --output text
aws s3api list-buckets --query "Buckets[?contains(Name,'${SFX}')].Name" --output text
```

**Mong đợi:** key ở `PendingDeletion`, hai lệnh cuối không in gì. Sau ngày ghi ở `DeletionDate`, chạy lại `describe-key` để chắc key đã mất. Cuối cùng xoá thư mục `scs-lab02-…` trong thư mục home.

## Tham khảo

- [Condition key của KMS](https://docs.aws.amazon.com/kms/latest/developerguide/conditions-kms.html) · [encryption context](https://docs.aws.amazon.com/kms/latest/developerguide/encrypt_context.html) · [grant](https://docs.aws.amazon.com/kms/latest/developerguide/grants.html) · [PutKeyPolicy](https://docs.aws.amazon.com/kms/latest/APIReference/API_PutKeyPolicy.html) · [Decrypt](https://docs.aws.amazon.com/kms/latest/APIReference/API_Decrypt.html) · [xoá key](https://docs.aws.amazon.com/kms/latest/developerguide/deleting-keys.html)

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
