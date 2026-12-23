# 🪣 Lab 03 — S3: bắt buộc TLS, đúng KMS key và Object Lock

> **Chưa chạy thử trên tài khoản AWS thật.** Lệnh và kết quả mong đợi viết theo docs AWS, chữ trong thông báo lỗi có thể khác đôi chút.
>
> Task liên quan: [5.1 Mã hoá đường truyền](../D5-data-protection/5.1-ma-hoa-duong-truyen.md), [5.2 Mã hoá lưu trữ và backup](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md) · Thời gian người học làm: khoảng 45–60 phút (ước tính) · Mức quyền cần: quản trị S3 và KMS, gồm `s3:BypassGovernanceRetention`
>
> Chi phí: customer managed key [1 USD/tháng, tính theo giờ](https://aws.amazon.com/kms/pricing/), không tính phí khi đang chờ xoá. S3 tính phí request và vài byte lưu trữ.

## Mục tiêu

- Từ chối HTTP bằng `aws:SecureTransport` (5.1.1).
- Phân biệt "có mã hoá mặc định" với "bắt buộc đúng key" (5.2.1).
- Dùng versioning và Object Lock governance để chống xoá, hiểu delete marker (5.2.2, 5.2.3).
- Chẩn đoán bucket policy chặn nhầm request hợp lệ vì key vắng mặt (5.2.1).

## Chuẩn bị

Dùng tài khoản thử riêng, **không dùng tài khoản production**. Cần AWS CLI v2. Giữ nguyên một terminal bash hoặc zsh tới hết bài. Lỡ đóng terminal thì đặt lại `AWS_PROFILE` nếu bạn có dùng, vào lại thư mục lab, chạy `source env.sh`, rồi dán lại hàm `write_policy` và dòng đặt `HEADER_PRESENT` ở bước 2. Đang ở bước 6 thì làm lại bước đó từ đầu. Đừng chạy lại khối chuẩn bị, vì nó tạo thêm một KMS key tính phí.

> ⚠️ **Không đổi `GOVERNANCE` thành `COMPLIANCE` trong bài này.** Version bị khoá compliance không ai xoá được trước hạn, kể cả root user, nên bucket cũng không xoá được. Ngoài ra, bucket đã bật Object Lock thì không tắt lại được; vì vậy chỉ làm trên bucket mới tạo cho lab.

```bash
export AWS_REGION=ap-southeast-1 AWS_PAGER=""
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
SFX=$(openssl rand -hex 4)
BUCKET="scs-lab03-${SFX}"
mkdir -p "${HOME}/scs-lab03-${SFX}" && cd "${HOME}/scs-lab03-${SFX}"
KEY_ARN=$(aws kms create-key --description "scs-lab03 ${SFX}" --query KeyMetadata.Arn --output text)
declare -p AWS_REGION AWS_PAGER ACCOUNT_ID SFX BUCKET KEY_ARN > env.sh
printf 'du lieu thu\n' > note.txt
echo "${KEY_ARN}"
```

## Các bước

### Bước 1. Tạo bucket có Object Lock, chặn công khai, mã hoá mặc định

```bash
aws s3api create-bucket --bucket "${BUCKET}" --object-lock-enabled-for-bucket \
  --create-bucket-configuration "LocationConstraint=${AWS_REGION}"
aws s3api put-public-access-block --bucket "${BUCKET}" --public-access-block-configuration \
  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
cat > encryption.json <<EOF
{ "Rules": [ { "BucketKeyEnabled": true,
  "BlockedEncryptionTypes": { "EncryptionType": ["SSE-C"] },
  "ApplyServerSideEncryptionByDefault": { "SSEAlgorithm": "aws:kms", "KMSMasterKeyID": "${KEY_ARN}" } } ] }
EOF
aws s3api put-bucket-encryption --bucket "${BUCKET}" \
  --server-side-encryption-configuration file://encryption.json
aws s3api get-bucket-versioning --bucket "${BUCKET}"
aws s3api get-object-lock-configuration --bucket "${BUCKET}"
```

**Mong đợi:** versioning `Enabled` (Object Lock tự bật), `ObjectLockEnabled: Enabled` và không có default retention. Bài này khoá từng object để dễ dọn. Ở `us-east-1` thì bỏ `--create-bucket-configuration`.

### Bước 2. Gắn bucket policy

Tham số của hàm là phần `Condition` của câu thứ hai, để lát nữa làm hỏng đúng chỗ đó.

```bash
write_policy() {
  cat > policy.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    { "Sid": "DenyHttp", "Effect": "Deny", "Principal": "*", "Action": "s3:*",
      "Resource": ["arn:aws:s3:::${BUCKET}", "arn:aws:s3:::${BUCKET}/*"],
      "Condition": { "Bool": { "aws:SecureTransport": "false" } } },
    { "Sid": "DenyExplicitNonKms", "Effect": "Deny", "Principal": "*", "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::${BUCKET}/*",
      "Condition": { $1 "StringNotEquals": { "s3:x-amz-server-side-encryption": "aws:kms" } } },
    { "Sid": "DenyKmsWithoutKeyId", "Effect": "Deny", "Principal": "*", "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::${BUCKET}/*",
      "Condition": {
        "StringEquals": { "s3:x-amz-server-side-encryption": "aws:kms" },
        "Null": { "s3:x-amz-server-side-encryption-aws-kms-key-id": "true" } } },
    { "Sid": "DenyOtherKmsKeys", "Effect": "Deny", "Principal": "*", "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::${BUCKET}/*",
      "Condition": {
        "Null": { "s3:x-amz-server-side-encryption-aws-kms-key-id": "false" },
        "StringNotEquals": { "s3:x-amz-server-side-encryption-aws-kms-key-id": "${KEY_ARN}" } } }
  ]
}
EOF
  aws s3api put-bucket-policy --bucket "${BUCKET}" --policy file://policy.json
}
HEADER_PRESENT='"Null": { "s3:x-amz-server-side-encryption": "false" },'
write_policy "${HEADER_PRESENT}"
sleep 10
aws s3api get-bucket-policy-status --bucket "${BUCKET}"
```

**Mong đợi:** `IsPublic: false`. Cả bốn câu đều là Deny có điều kiện và không câu nào chặn `s3:PutBucketPolicy` qua HTTPS, nên bạn không tự khoá mình khỏi bucket.

### Bước 3. Thử từng đường vào

```bash
aws s3api put-object --bucket "${BUCKET}" --key ok.txt --body note.txt
aws s3api head-object --bucket "${BUCKET}" --key ok.txt --query '[ServerSideEncryption,SSEKMSKeyId]'
aws s3api put-object --bucket "${BUCKET}" --key a.txt --body note.txt --server-side-encryption AES256
aws s3api put-object --bucket "${BUCKET}" --key b.txt --body note.txt --server-side-encryption aws:kms
aws s3api list-objects-v2 --bucket "${BUCKET}" --query 'Contents[].Key'
aws s3api list-objects-v2 --bucket "${BUCKET}" --endpoint-url "http://s3.${AWS_REGION}.amazonaws.com"
```

| Lệnh | Mong đợi | Câu quyết định |
|---|---|---|
| Ghi, không có header mã hoá | Được, `aws:kms` và đúng `KEY_ARN` | Mã hoá mặc định của bucket |
| Ghi với `AES256` | `AccessDenied` | `DenyExplicitNonKms` |
| Ghi `aws:kms`, không nêu key | `AccessDenied` | `DenyKmsWithoutKeyId`. Nếu lọt, S3 dùng `aws/s3` |
| Liệt kê qua HTTPS | Thấy `ok.txt` | |
| Liệt kê qua HTTP | `AccessDenied` | `DenyHttp` |

Request SSE-C không mang header `x-amz-server-side-encryption`, nên lọt qua cả ba câu Deny về mã hoá. Ở đây nó bị chặn bằng `BlockedEncryptionTypes` khai ở bước 1 ([docs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/blocking-unblocking-s3-c-encryption-gpb.html)). Muốn chặn ngay trong policy thì thêm câu `DenySseC` như ở [Task 5.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md).

Các lỗi từ bucket policy có đoạn `with an explicit deny in a resource-based policy`. Request HTTP đi dạng rõ, nên chỉ thử lệnh liệt kê trên bucket lab; đừng gửi dữ liệu thật theo cách này.

### Bước 4. Thử mở công khai

Policy dưới chỉ mở một prefix không tồn tại, phòng khi Block Public Access chưa bật đúng.

```bash
cat > public.json <<EOF
{ "Version": "2012-10-17", "Statement": [
  { "Effect": "Allow", "Principal": "*", "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::${BUCKET}/khong-ton-tai/*" } ] }
EOF
aws s3api put-bucket-policy --bucket "${BUCKET}" --policy file://public.json
```

**Mong đợi:** `AccessDenied` do `BlockPublicPolicy`, dù bạn là quản trị. Policy cũ còn nguyên. Nếu lệnh lại thành công, hãy chạy ngay `write_policy "${HEADER_PRESENT}"` rồi xem lại bước 1.

### Bước 5. Cố ý làm hỏng: bỏ điều kiện `Null`

```bash
write_policy ""
sleep 10
aws s3api put-object --bucket "${BUCKET}" --key normal.txt --body note.txt
```

**Mong đợi:** lệnh ghi bình thường, vốn chạy ở bước 3, nay `AccessDenied`. Lần ra nguyên nhân:

1. Thông báo nói `explicit deny in a resource-based policy`. Vậy chỗ sai ở bucket policy; thêm quyền IAM không giúp được.
2. Trong các câu Deny cho `s3:PutObject`, câu nào khớp khi request **không có** header mã hoá?
3. `StringNotEquals` trả về đúng khi key vắng mặt. `DenyExplicitNonKms` vì thế khớp với mọi client dựa vào mã hoá mặc định.

Sửa bằng cách trả lại điều kiện "header có mặt":

```bash
write_policy "${HEADER_PRESENT}"
sleep 10
aws s3api put-object --bucket "${BUCKET}" --key normal.txt --body note.txt --query SSEKMSKeyId
```

**Mong đợi:** ghi được, trả về `KEY_ARN`. Nếu quy định bắt client phải khai header thì bản không có `Null` mới là bản đúng. Hãy chọn có chủ đích.

### Bước 6. Object Lock governance trong 15 phút

```bash
RETAIN=$(date -u -v+15M +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -d '+15 minutes' +%Y-%m-%dT%H:%M:%SZ)
VERSION_ID=$(aws s3api put-object --bucket "${BUCKET}" --key locked.txt --body note.txt \
  --checksum-algorithm SHA256 --object-lock-mode GOVERNANCE \
  --object-lock-retain-until-date "${RETAIN}" --query VersionId --output text)
aws s3api get-object-retention --bucket "${BUCKET}" --key locked.txt
aws s3api delete-object --bucket "${BUCKET}" --key locked.txt
aws s3api head-object --bucket "${BUCKET}" --key locked.txt
aws s3api list-object-versions --bucket "${BUCKET}" --prefix locked.txt \
  --query '{versions:Versions[].VersionId,markers:DeleteMarkers[].VersionId}'
aws s3api delete-object --bucket "${BUCKET}" --key locked.txt --version-id "${VERSION_ID}"
```

**Mong đợi:**

- Lệnh xoá đầu **thành công** và trả `DeleteMarker: true`. `head-object` báo 404, nhưng version gốc vẫn còn trong danh sách.
- Lệnh xoá đích danh version nhận `AccessDenied`, dù bạn có quyền bypass: thiếu header bypass thì quyền đó chưa được dùng.

Gỡ delete marker để lấy lại object, rồi thử xoá version bằng bypass:

```bash
MARKER_ID=$(aws s3api list-object-versions --bucket "${BUCKET}" --prefix locked.txt \
  --query 'DeleteMarkers[0].VersionId' --output text)
aws s3api delete-object --bucket "${BUCKET}" --key locked.txt --version-id "${MARKER_ID}"
aws s3api head-object --bucket "${BUCKET}" --key locked.txt --query VersionId
aws s3api delete-object --bucket "${BUCKET}" --key locked.txt --version-id "${VERSION_ID}" \
  --bypass-governance-retention
```

**Mong đợi:** object hiện lại, rồi bị xoá hẳn. Lệnh cuối cho thấy governance chỉ mạnh bằng việc bạn giữ chặt `s3:BypassGovernanceRetention`. S3 console còn tự gửi header này.

## Câu hỏi tự kiểm

1. Vì sao viết Allow với `aws:SecureTransport` bằng `true` không thay được câu Deny? *Gợi ý: quyền từ identity policy.*
2. Client gửi key ID thay vì key ARN đầy đủ thì câu nào chặn? *Gợi ý: so chuỗi.*
3. Object Lock còn hạn mà KMS key bị xoá thì dữ liệu ra sao? *Gợi ý: còn object, còn đọc được không?*
4. Yêu cầu "kể cả root cũng không xoá được trong 5 năm" cần đổi gì so với bài này, và rủi ro là gì?

## Dọn dẹp

Phải xoá mọi version và delete marker thì mới xoá được bucket. Vòng lặp dùng bypass vì có thể còn version đang khoá. **KMS key không xoá ngay được**, phải chờ ít nhất 7 ngày.

```bash
aws s3api list-object-versions --bucket "${BUCKET}" --output text \
  --query '[Versions,DeleteMarkers][].[Key,VersionId]' > versions.txt
while read -r key version; do
  aws s3api delete-object --bucket "${BUCKET}" --key "${key}" --version-id "${version}" \
    --bypass-governance-retention
done < versions.txt
aws s3api delete-bucket --bucket "${BUCKET}" && \
  aws kms schedule-key-deletion --key-id "${KEY_ARN}" --pending-window-in-days 7
aws s3api list-buckets --query "Buckets[?contains(Name,'${SFX}')].Name" --output text
aws kms describe-key --key-id "${KEY_ARN}" --query 'KeyMetadata.[KeyState,DeletionDate]'
```

**Mong đợi:** danh sách bucket trống, key ở `PendingDeletion`. Gặp `BucketNotEmpty` thì chạy lại từ lệnh đầu. Chỉ xoá key sau khi bucket đã mất. Cuối cùng xoá thư mục `scs-lab03-…` trong thư mục home.

## Tham khảo

- [Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html) · [quản lý Object Lock và bypass](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock-managing.html) · [Block Public Access](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html) · [SSE-KMS](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingKMSEncryption.html) · [lỗi 403 của S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/troubleshoot-403-errors.html)

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
