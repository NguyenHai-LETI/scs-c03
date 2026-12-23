# 🔍 X4 — Đọc policy dưới áp lực thời gian

> Dùng khi đề đưa một khối JSON hoặc một dòng AccessDenied và hỏi "vì sao", "sửa ở đâu". Lý thuyết nằm ở [Task 4.2](../D4-iam/4.2-phan-quyen.md); file này chỉ giữ cách đọc nhanh và các biến thể hay sai.
>
> Cách luyện: ở mục 4, che phần dưới khối JSON, tự trả lời "cho ai, chặn ai, thiếu gì" rồi mới đọc tiếp. **BẢN SAI là policy cố ý viết sai, đừng chép.**

| Nhóm | Mục |
|---|---|
| Checklist 60 giây và thứ tự đánh giá | [1](#1-checklist-60-giây) |
| Toán tử, key vắng mặt, các phần tử `Not…` | [2](#2-toán-tử-và-key-vắng-mặt) |
| Global condition key, khi nào không có | [3](#3-global-condition-key-khi-nào-không-có-mặt) |
| 14 policy để đọc | [4](#4-mười-bốn-policy-để-đọc) |
| Đọc AccessDenied | [5](#5-đọc-thông-báo-accessdenied) |
| Khác tài khoản: IAM, S3, KMS, Secrets Manager | [6](#6-khác-tài-khoản-ai-phải-cho-phép) |
| Lệnh Access Analyzer | [7](#7-kiểm-policy-bằng-access-analyzer) |

---

## 1. Checklist 60 giây

| Giây | Hỏi | Nhìn vào |
|---|---|---|
| 0–10 | Đây là **loại** policy nào? | Có `Principal`: resource policy, trust, RCP hoặc endpoint. Không có: identity, boundary, session hoặc SCP |
| 10–20 | Người gọi là ai, **cùng hay khác** tài khoản với resource? | ARN trong đề; service principal hay role? |
| 20–30 | Có **Deny** nào khớp không? | Đọc hết Deny trước Allow. Khớp một câu là dừng |
| 30–40 | Condition: key này **có mặt** trong request đó không? | Bảng ở mục 2 và 3 |
| 40–50 | Ai **cấp** quyền? Đủ bên chưa? | Khác tài khoản, KMS, trust policy: xem dưới |
| 50–60 | Trần nào cắt bớt? | SCP, RCP, boundary, session, endpoint policy |

Mẹo loại phương án: lỗi là **explicit deny** thì bỏ các phương án "thêm Allow". Lỗi là boundary hay SCP thiếu Allow thì bỏ các phương án "gắn thêm identity policy".

### 1.1 Cùng tài khoản

1. Deny tường minh ở bất kỳ policy nào: dừng, từ chối.
2. RCP (theo tài khoản chứa resource) và SCP (theo tài khoản của principal) đều phải để lọt.
3. Identity policy **hoặc** resource policy cấp quyền, một bên là đủ với đa số dịch vụ.
4. Boundary và session policy cắt bớt. Resource policy cấp thẳng cho **IAM user** hoặc **role session** thì không bị implicit deny của hai lớp này chặn; cấp cho **role ARN** thì vẫn bị.
5. Đi qua VPC endpoint thì endpoint policy cũng phải cho.

Chi tiết: [4.2 §1.2](../D4-iam/4.2-phan-quyen.md#12-cùng-tài-khoản-hợp-hai-nguồn-cấp-rồi-giao-với-các-trần), [4.2 §1.3](../D4-iam/4.2-phan-quyen.md#13-resource-policy-có-thể-vượt-qua-boundary-và-session-policy).

### 1.2 Khác tài khoản và các ngoại lệ

| Trường hợp | Điều kiện để được phép |
|---|---|
| Khác tài khoản | Bên A: identity policy, trong trần của boundary, session, SCP. **Và** bên B: resource policy, không bị RCP chặn |
| Đã assume role ở B | Tính như người của B: quyền của role B, SCP của B |
| KMS, cùng tài khoản | Key policy cho trực tiếp, **hoặc** key policy có câu `:root` rồi identity policy cho, **hoặc** có grant |
| KMS, khác tài khoản | Key policy ở B **và** identity policy ở A |
| Assume role, cùng tài khoản | Trust policy nêu đích danh là đủ; nêu `:root` thì cần thêm identity policy |
| Assume role, khác tài khoản | Cả trust policy lẫn `sts:AssumeRole` ở A |

Chi tiết: [4.2 §1.4](../D4-iam/4.2-phan-quyen.md#14-khác-tài-khoản-cả-hai-bên-phải-cho-phép), [4.2 §1.5](../D4-iam/4.2-phan-quyen.md#15-hai-ngoại-lệ-kms-key-policy-và-role-trust-policy).

### 1.3 Bốn cái trần, một bảng

| | Áp theo | Không áp cho | Kiểu lỗi hay gặp |
|---|---|---|---|
| SCP | Principal của tài khoản thành viên | Management account, service-linked role | Thiếu Allow ở một cấp OU |
| RCP | Resource của tài khoản thành viên | Resource ở management account, service-linked role, AWS managed key | Quên chừa service principal |
| Permissions boundary | User hoặc role được gắn | Phiên được resource policy cấp thẳng (chỉ implicit deny) | Tưởng boundary cấp quyền |
| Session policy | Một phiên | Như boundary | Sửa role mà lỗi nằm ở lời gọi `AssumeRole` |

> Từ 9/2025 SCP nhận gần đủ ngôn ngữ IAM, trừ `Principal` và `NotPrincipal`: câu Allow cũng dùng được `Condition`, `NotAction` và ARN cụ thể ([thông báo](https://aws.amazon.com/about-aws/whats-new/2025/09/aws-organizations-iam-language-service-control-policies/)). Trang cú pháp SCP vẫn còn một câu nói Allow chỉ nhận `Resource: "*"`. Số lượng và kích thước: [X3 §2](X3-so-lieu-gioi-han.md#2-kích-thước-và-số-lượng-policy). Dịch vụ RCP hỗ trợ: xem [6.1 §5.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#52-dịch-vụ-hỗ-trợ).

---

## 2. Toán tử và key vắng mặt

**Quy tắc nhớ:** key vắng thì toán tử khẳng định trả **false**, toán tử phủ định trả **true**, `IfExists` trả **true**.

| Toán tử | Key vắng | Trong `Allow` | Trong `Deny` |
|---|---|---|---|
| `StringEquals`, `StringLike`, `ArnLike`, `Bool`, `IpAddress` | false | Không cấp. An toàn | **Không chặn**. Thường là lỗ hổng |
| `StringNotEquals`, `ArnNotEquals`, `NotIpAddress` | true | **Cấp**. Nguy hiểm | Chặn, kể cả service principal |
| `…IfExists` | true | **Cấp**. Nguy hiểm | Chặn |
| `Null: "true"` | true | Cấp khi không có key | Chặn khi không có key |
| `Null: "false"` | false | Buộc phải có key | Chỉ chặn khi có key |
| `ForAllValues:` | true | **Cấp**. Thêm `Null: "false"` | Chặn |
| `ForAnyValue:` | false | Không cấp | **Không chặn** |

Áp vào ba câu hay ra:

| Muốn | Viết | Vì sao |
|---|---|---|
| Deny khi không có MFA | `BoolIfExists aws:MultiFactorAuthPresent "false"` | Access key không có key này; `Bool` sẽ bỏ lọt |
| Allow chỉ khi có MFA | `Bool aws:MultiFactorAuthPresent "true"` | `IfExists` sẽ cho cả access key |
| Deny HTTP | `Bool aws:SecureTransport "false"` | Key này có trong mọi request, không cần `IfExists` |

- `IfExists` không ghép với `Null`.
- Nhiều giá trị: khẳng định là OR, phủ định là NOR. Nhiều key hoặc nhiều toán tử: AND.
- MFA với federation và Identity Center: [4.1 §5.2](../D4-iam/4.1-xac-thuc.md#52-hai-condition-key). Bảng gốc: [4.2 §6.2](../D4-iam/4.2-phan-quyen.md#62-khi-key-không-có-trong-request).

### 2.1 Các phần tử `Not…`

| Gặp | Đọc là | Phản xạ |
|---|---|---|
| `Allow` + `NotAction` | Cho mọi action **trừ** danh sách, trong phạm vi `Resource` | `NotAction: iam:*` với `Resource: "*"` vẫn cho `kms:*`, `organizations:*`. Gần như luôn quá rộng |
| `Deny` + `NotAction` | Chặn mọi action trừ danh sách; danh sách **chưa được cấp** | Hợp với SCP chặn Region: danh sách là dịch vụ global |
| `Deny` + `NotResource` | Chặn mọi resource ngoài danh sách | Nhớ cả bucket ARN lẫn object ARN |
| `Deny` + `NotPrincipal` | Chặn tất cả trừ người được nêu | Cũ. Chặn luôn principal có boundary, dù đã nêu tên |
| `Allow` + `NotPrincipal` | Không được hỗ trợ | Loại phương án này |

- `NotPrincipal` không dùng trong identity policy, trust policy, SCP, RCP. RCP tự viết cũng không có `NotAction`.
- Thay `NotPrincipal` bằng `ArnNotEquals` với `aws:PrincipalArn`. Mẫu: [4.2 §5.3](../D4-iam/4.2-phan-quyen.md#53-notaction-notresource-notprincipal). SCP chặn Region: [6.1 §4.3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#43-mẫu-chỉ-cho-dùng-một-số-region).

---

## 3. Global condition key: khi nào không có mặt

Nguồn cho cả mục: [AWS global condition context keys](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html).

### 3.1 Ai đang gọi

| Key | Vắng mặt khi | Cần nhớ |
|---|---|---|
| `aws:PrincipalArn` | Request ẩn danh | Trả **role ARN**, không phải session ARN |
| `aws:PrincipalAccount` | Không vắng; ẩn danh có giá trị `anonymous` | |
| `aws:PrincipalOrgID` | Ẩn danh, tài khoản ngoài mọi tổ chức, **service principal** | Tính cả management account |
| `aws:PrincipalTag/<key>` | Principal không có tag hay session tag đó | ABAC: [4.2 §4.2](../D4-iam/4.2-phan-quyen.md#42-bốn-condition-key-về-tag) |
| `aws:PrincipalIsAWSService` | Ẩn danh | `false` với service role, service-linked role, FAS |
| `aws:PrincipalServiceName` | Không phải service principal gọi trực tiếp | |
| `aws:username` | Role, root user, Identity Center | Có với IAM user |
| `aws:TokenIssueTime` | Access key dài hạn | Dùng để thu hồi phiên cũ |
| `aws:MultiFactorAuthPresent` | Access key dài hạn, danh tính federated | |
| `aws:SourceIdentity` | Chưa ai đặt nó trong chuỗi phiên | Đặt rồi thì không đổi được |

### 3.2 Gọi từ đâu, qua đâu

| Key | Vắng mặt khi | Cần nhớ |
|---|---|---|
| `aws:SourceIp` | Đi qua VPC endpoint | Chỉ có IP công cộng |
| `aws:SourceVpc`, `aws:SourceVpce`, `aws:VpcSourceIp` | **Không** qua VPC endpoint, hoặc dịch vụ gọi thay (FAS) | EC2 ra internet qua NAT cũng không có |
| `aws:VpceAccount`, `aws:VpceOrgID` | Không qua endpoint, hoặc dịch vụ chưa hỗ trợ. Riêng `VpceOrgID` còn vắng khi tài khoản chủ endpoint không thuộc tổ chức nào | Kiểm danh sách trước khi dùng trong Deny |
| `aws:Ec2InstanceSourceVpc` | Không dùng credentials của EC2 instance role | Dùng phát hiện credentials bị mang ra ngoài: [2.2 §5.2](../D2-incident-response/2.2-phan-ung-su-co.md#52-credentials-của-instance-role-bị-dùng-ngoài-máy) |
| `aws:CalledVia` | Gọi trực tiếp, service role, service-linked role | Nhiều giá trị |
| `aws:ViaAWSService` | Không vắng | `true` chỉ với FAS |
| `aws:SecureTransport`, `aws:RequestedRegion` | Không vắng | `RequestedRegion` là Region của endpoint được gọi |

### 3.3 Đụng vào cái gì, thay cho ai

| Key | Vắng mặt khi | Cần nhớ |
|---|---|---|
| `aws:ResourceAccount` | Một số action không hỗ trợ, ví dụ EBS | |
| `aws:ResourceOrgID` | Như trên, hoặc chủ resource không thuộc tổ chức | Resource của AWS cũng nằm ngoài tổ chức của bạn |
| `aws:ResourceTag/<key>` | Resource chưa có tag, hoặc dịch vụ không hỗ trợ | Deny "tag khác prod" chặn cả resource chưa có tag |
| `aws:RequestTag/<key>` | Request không gửi tag đó | Buộc có tag: `Null: "true"` trong Deny |
| `s3:x-amz-server-side-encryption` (key của S3) | Upload không gửi header mã hoá, kể cả khi bucket có default encryption | `StringNotEquals` trong Deny chặn luôn các upload này; muốn cho qua thì thêm `Null: "false"`. Xem [5.2 §2.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#22-mã-hoá-mặc-định-không-phải-là-bắt-buộc) |
| `aws:TagKeys` | Request không gửi tag nào, hoặc thao tác không nhận tag | Nhiều giá trị, cần set operator |
| `aws:SourceArn`, `aws:SourceAccount` | Người gọi không phải service principal; vài tích hợp không gửi | EventBridge tới SNS mã hoá: [đừng thêm vào key policy](https://docs.aws.amazon.com/sns/latest/dg/sns-key-management.html) |
| `aws:SourceOrgID` | Như trên, hoặc tài khoản nguồn ngoài tổ chức | Dùng với `SourceAccount` để bắt đúng ca vắng |

**Hai cặp hay lẫn:** `PrincipalOrgID` là tổ chức của **người gọi**, `SourceOrgID` là tổ chức của **resource mà dịch vụ đang làm thay**. `RequestTag` là tag **sắp gắn**, `ResourceTag` là tag **đang có**. Xem thêm [X1 §1.8](X1-so-sanh-dich-vu.md#18-ba-condition-chống-confused-deputy).

---

## 4. Mười bốn policy để đọc

Policy dưới đây là biến thể mới; mẫu chuẩn nằm ở file task được link. Để ngắn, mỗi khối chỉ ghi phần nằm trong `Statement` (một câu, hoặc mảng hai câu). Dùng thật thì bọc thêm `"Version": "2012-10-17"` và `"Statement"`.

### 4.1 S3: mở cho cả tổ chức bằng `ForAllValues`
Ý định: tài khoản nào trong tổ chức cũng đọc được bucket `corp-handbook`. **BẢN SAI:**
```json
{ "Effect": "Allow", "Principal": "*", "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::corp-handbook/*",
  "Condition": { "ForAllValues:StringEquals": { "aws:PrincipalOrgID": "o-exampleorgid" } } }
```
- **Cho ai?** Người trong tổ chức, **và cả** người ẩn danh lẫn tài khoản không thuộc tổ chức nào. Hai nhóm sau không có `aws:PrincipalOrgID`, mà `ForAllValues` trả true khi key vắng.
- **Sửa:** key một giá trị thì bỏ set operator.

**BẢN SỬA:**
```json
{ "Effect": "Allow", "Principal": "*", "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::corp-handbook/*",
  "Condition": { "StringEquals": { "aws:PrincipalOrgID": "o-exampleorgid" } } }
```
Người ở tài khoản khác trong tổ chức vẫn cần identity policy cho `s3:GetObject`. Xem [4.2 §6.3](../D4-iam/4.2-phan-quyen.md#63-forallvalues-và-foranyvalue).

### 4.2 S3: "văn phòng hoặc VPC" viết thành hai câu Deny
Ý định: chỉ nhận request từ IP văn phòng **hoặc** từ VPC endpoint. **BẢN SAI:**
```json
[ { "Effect": "Deny", "Principal": "*", "Action": "s3:*",
    "Resource": ["arn:aws:s3:::hr-payroll", "arn:aws:s3:::hr-payroll/*"],
    "Condition": { "NotIpAddress": { "aws:SourceIp": "203.0.113.0/24" } } },
  { "Effect": "Deny", "Principal": "*", "Action": "s3:*",
    "Resource": ["arn:aws:s3:::hr-payroll", "arn:aws:s3:::hr-payroll/*"],
    "Condition": { "StringNotEquals": { "aws:SourceVpce": "vpce-0abc1234def567890" } } } ]
```
- **Chặn ai?** Gần như tất cả. Từ văn phòng thì thiếu `SourceVpce`, dính câu 2. Qua endpoint thì thiếu `SourceIp`, dính câu 1. Hai câu Deny là "dính một là chết".
- **Sửa:** gộp hai điều kiện vào **một** câu (AND), chừa dịch vụ AWS, và không Deny `s3:PutBucketPolicy` để còn đường sửa.

**BẢN SỬA:**
```json
{ "Effect": "Deny", "Principal": "*", "Action": ["s3:GetObject", "s3:GetObjectVersion", "s3:PutObject", "s3:DeleteObject", "s3:DeleteObjectVersion", "s3:ListBucket", "s3:ListBucketVersions"],
  "Resource": ["arn:aws:s3:::hr-payroll", "arn:aws:s3:::hr-payroll/*"],
  "Condition": {
    "NotIpAddressIfExists": { "aws:SourceIp": "203.0.113.0/24" },
    "StringNotEqualsIfExists": { "aws:SourceVpce": "vpce-0abc1234def567890" },
    "BoolIfExists": { "aws:ViaAWSService": "false", "aws:PrincipalIsAWSService": "false" } } }
```
- Service role chạy ngoài hai nơi này vẫn bị chặn; cần thì chừa bằng `aws:PrincipalArn`. Xem [4.2 §6.4](../D4-iam/4.2-phan-quyen.md#64-awssourceip-vpc-endpoint-và-dịch-vụ-gọi-thay), [5.1 §5.4](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#54-chỉ-nhận-request-từ-endpoint-của-mình).
- Lỡ gắn bản sai: root của tài khoản sở hữu bucket [vẫn gọi được](https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutBucketPolicy.html) `PutBucketPolicy` và `DeleteBucketPolicy`, trừ khi bị endpoint policy hoặc policy của Organizations chặn.

### 4.3 S3: `s3:prefix` đặt chung với `GetObject`
Identity policy. Ý định: liệt kê và đọc trong thư mục `reports/`. **BẢN SAI:**
```json
{ "Effect": "Allow", "Action": ["s3:ListBucket", "s3:GetObject"],
  "Resource": ["arn:aws:s3:::corp-data", "arn:aws:s3:::corp-data/*"],
  "Condition": { "StringLike": { "s3:prefix": "reports/*" } } }
```
- **Cho gì?** Chỉ liệt kê. `GetObject` không có key `s3:prefix` nên `StringLike` trả false, câu Allow không khớp.
- **Sửa:** tách câu. Điều kiện prefix cho `ListBucket`, còn `GetObject` giới hạn bằng ARN.

**BẢN SỬA:**
```json
[ { "Effect": "Allow", "Action": "s3:ListBucket",
    "Resource": "arn:aws:s3:::corp-data",
    "Condition": { "StringLike": { "s3:prefix": "reports/*" } } },
  { "Effect": "Allow", "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::corp-data/reports/*" } ]
```
Lỗi cùng họ, bucket ARN và object ARN dùng lẫn: [4.2, tình huống 1](../D4-iam/4.2-phan-quyen.md#tình-huống-1-đọc-được-bucket-nhưng-không-đọc-được-object).

### 4.4 KMS: Deny `kms:*` khi không qua S3
Câu trong key policy. Ý định: key này chỉ dùng cho dữ liệu trong S3. **BẢN SAI:**
```json
{ "Effect": "Deny", "Principal": "*", "Action": "kms:*",
  "Resource": "*",
  "Condition": { "StringNotEquals": { "kms:ViaService": "s3.ap-southeast-1.amazonaws.com" } } }
```
- **Chặn ai?** Cả người quản trị key. `PutKeyPolicy`, `DescribeKey` gọi thẳng thì không có `kms:ViaService`, toán tử phủ định trả true.
- KMS có bước kiểm chống tự khoá khi `PutKeyPolicy`, nhưng bước này bỏ qua được bằng `BypassPolicyLockoutSafetyCheck`. Đừng dựa vào nó.
- **Sửa:** chỉ Deny các action mật mã.

**BẢN SỬA:**
```json
{ "Effect": "Deny", "Principal": "*", "Action": ["kms:Decrypt", "kms:Encrypt", "kms:GenerateDataKey*", "kms:ReEncrypt*"],
  "Resource": "*",
  "Condition": { "StringNotEquals": { "kms:ViaService": "s3.ap-southeast-1.amazonaws.com" } } }
```
Câu này không cấp quyền, key policy vẫn cần Allow riêng. Đừng gắn vào key mà CloudTrail hay SNS dùng bằng service principal: các lời gọi đó không mang `kms:ViaService`. Xem [5.3 §2.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#22-condition-key-hay-gặp).

### 4.5 SCP: chặn mang dữ liệu ra ngoài tổ chức
Ý định: người trong tổ chức không ghi dữ liệu sang bucket lạ. **BẢN SAI:**
```json
{ "Effect": "Deny", "Action": "*",
  "Resource": "*",
  "Condition": { "StringNotEquals": { "aws:ResourceOrgID": "o-exampleorgid" } } }
```
- **Chặn gì?** Bucket lạ, nhưng cả resource do AWS sở hữu ở tài khoản của AWS, và các action **không hỗ trợ key này** (ví dụ EBS). Key vắng thì `StringNotEquals` trả true.
- **Sửa:** thu hẹp action, chừa lời gọi do dịch vụ gọi thay. Nêu cả `s3:ReplicateObject`, vì S3 Replication ghi sang bucket đích bằng action này chứ không phải `PutObject`.

**BẢN SỬA:**
```json
{ "Effect": "Deny", "Action": ["s3:PutObject", "s3:ReplicateObject"],
  "Resource": "*",
  "Condition": { "StringNotEquals": { "aws:ResourceOrgID": "o-exampleorgid" }, "Bool": { "aws:ViaAWSService": "false" } } }
```
Đối tác hợp lệ ngoài tổ chức: thêm `aws:ResourceAccount` vào cùng `StringNotEquals`. SCP không chặn người ngoài tổ chức **vào** bucket của bạn; việc đó của RCP. Xem [6.1 §5.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#54-ghép-ba-lớp-thành-data-perimeter).

### 4.6 SCP: allow list ở OU
Policy đúng, dễ đọc nhầm. OU đã gỡ `FullAWSAccess` và chỉ gắn SCP dưới. Root và tài khoản con vẫn có `FullAWSAccess`, role có `AdministratorAccess`. **BẢN ĐÚNG:**
```json
{ "Effect": "Allow", "Action": ["s3:*", "cloudwatch:*", "logs:*"],
  "Resource": "*" }
```
| Request của role | Kết quả | Vì sao |
|---|---|---|
| `s3:PutObject` | Cho phép | Allow ở mọi cấp SCP, và identity policy có |
| `dynamodb:PutItem` | Từ chối, implicit | OU thiếu Allow. `FullAWSAccess` ở tài khoản con không bù được |
| `s3:PutObject`, role **không có** identity policy, bucket policy cũng không cấp | Từ chối | SCP là trần, không cấp quyền |

SCP giữa các cấp là phép **giao**, không phải phép hợp. Xem [6.1 §3.3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#33-kế-thừa).

### 4.7 RCP: khoá KMS theo tổ chức, quên dịch vụ AWS
Ý định: chỉ danh tính của tổ chức dùng được KMS key. **BẢN SAI:**
```json
{ "Effect": "Deny", "Principal": "*", "Action": "kms:*",
  "Resource": "*",
  "Condition": { "StringNotEquals": { "aws:PrincipalOrgID": "o-exampleorgid" } } }
```
- **Chặn ai?** Tài khoản lạ, và cả CloudTrail, SNS… khi chúng gọi KMS bằng **service principal**. Service principal không có `aws:PrincipalOrgID`. Triệu chứng có thể gặp: log ngừng ghi sau khi gắn RCP.
- **Sửa:** thêm ngoại lệ cho service principal.

**BẢN SỬA:**
```json
{ "Effect": "Deny", "Principal": "*", "Action": "kms:*",
  "Resource": "*",
  "Condition": {
    "StringNotEquals": { "aws:PrincipalOrgID": "o-exampleorgid" },
    "BoolIfExists": { "aws:PrincipalIsAWSService": "false" } } }
```
`Principal` của RCP chỉ nhận `"*"`. RCP không áp cho AWS managed key, resource ở management account và action `kms:RetireGrant`. Câu này cho qua **mọi** service principal, kể cả khi dịch vụ làm thay tài khoản ngoài tổ chức; chống confused deputy thì thêm một câu dùng `aws:SourceOrgID` ([docs](https://docs.aws.amazon.com/kms/latest/developerguide/resource-control-policies.html)). Bản đủ dịch vụ và đối tác: [6.1 §5.3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#53-mẫu-chỉ-danh-tính-của-tổ-chức-được-chạm-vào-dữ-liệu).

### 4.8 Trust policy: `IfExists` trong câu Allow
Ý định: role `shared-audit` cho mọi tài khoản trong tổ chức assume. **BẢN SAI:**
```json
{ "Effect": "Allow", "Principal": { "AWS": "*" }, "Action": "sts:AssumeRole",
  "Condition": { "StringEqualsIfExists": { "aws:PrincipalOrgID": "o-exampleorgid" } } }
```
- **Cho ai?** Cả tài khoản AWS **không thuộc tổ chức nào**: họ không có key, `IfExists` trả true. Chỉ tài khoản thuộc tổ chức khác mới không khớp.
- **Sửa:** trong Allow, điều kiện bắt buộc thì không dùng `IfExists`.

**BẢN SỬA:**
```json
{ "Effect": "Allow", "Principal": { "AWS": "*" }, "Action": "sts:AssumeRole",
  "Condition": {
    "StringEquals": { "aws:PrincipalOrgID": "o-exampleorgid" },
    "ArnLike": { "aws:PrincipalArn": "arn:aws:iam::*:role/security/*" } } }
```
Bản sửa hẹp thêm theo path của role gọi. Người gọi ở tài khoản khác vẫn cần `sts:AssumeRole` bên mình. Xem [4.2 §2.1](../D4-iam/4.2-phan-quyen.md#21-đọc-một-trust-policy).

### 4.9 Trust policy: EKS Pod Identity thiếu `TagSession`
Ý định: pod dùng role qua EKS Pod Identity. **BẢN SAI:**
```json
{ "Effect": "Allow", "Principal": { "Service": "pods.eks.amazonaws.com" }, "Action": "sts:AssumeRole" }
```
- **Lỗi:** Pod Identity gắn session tag khi assume, nên trust policy cần cả `sts:TagSession`.
- **Sửa:** thêm action, và giới hạn theo namespace, service account.

**BẢN SỬA:**
```json
{ "Effect": "Allow", "Principal": { "Service": "pods.eks.amazonaws.com" }, "Action": ["sts:AssumeRole", "sts:TagSession"],
  "Condition": {
    "StringEquals": { "aws:RequestTag/kubernetes-namespace": "payments", "aws:RequestTag/kubernetes-service-account": "api" } } }
```
Trong trust policy tag đang được **gửi lên** nên dùng `aws:RequestTag`. Trong permissions policy sau đó thì dùng `aws:PrincipalTag`. Hai cluster có thể trùng tên namespace và service account; cần tách thì thêm `aws:RequestTag/eks-cluster-arn`. Association đã tắt session tag thì không có các key này, nên bản sửa sẽ từ chối. Xem [3.2 §3.3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#33-eks-pod-identity-và-irsa).

### 4.10 VPC endpoint policy: chỉ có Deny
Ý định: qua gateway endpoint của S3 chỉ vào được bucket của tài khoản mình. **BẢN SAI:**
```json
{ "Effect": "Deny", "Principal": "*", "Action": "s3:*",
  "Resource": "*",
  "Condition": { "StringNotEquals": { "aws:ResourceAccount": "111122223333" } } }
```
- **Chặn ai?** Mọi request qua endpoint. Policy tự viết **thay** policy mặc định "cho hết", nên không còn Allow nào.
- **Sửa:** viết thành Allow có điều kiện, không cần Deny.

**BẢN SỬA:**
```json
{ "Effect": "Allow", "Principal": "*", "Action": "s3:*",
  "Resource": "*",
  "Condition": { "StringEquals": { "aws:ResourceAccount": "111122223333" } } }
```
- `Principal: "*"` ở đây không làm bucket công khai: endpoint policy là trần. Gateway endpoint bắt buộc ghi `"*"`, muốn lọc người gọi thì dùng `aws:PrincipalArn`.
- Kéo image từ ECR hay gói hệ điều hành cần bucket của AWS, phải mở thêm. Xem [5.1 §5.3](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#53-endpoint-policy).

### 4.11 SQS: nhận tin từ SNS bằng `PrincipalOrgID`
Ý định: topic `order-events` đẩy tin vào queue. **BẢN SAI:**
```json
{ "Effect": "Allow", "Principal": "*", "Action": "sqs:SendMessage",
  "Resource": "arn:aws:sqs:ap-southeast-1:111122223333:orders",
  "Condition": { "StringEquals": { "aws:PrincipalOrgID": "o-exampleorgid" } } }
```
- **Cho ai?** Người trong tổ chức gửi thẳng vào queue. SNS thì **không**: nó gọi bằng `sns.amazonaws.com`, không có `aws:PrincipalOrgID`. Subscription vẫn hiện bình thường, tin không tới.
- **Sửa:** nêu service principal, giới hạn bằng `aws:SourceArn`.

**BẢN SỬA:**
```json
{ "Effect": "Allow", "Principal": { "Service": "sns.amazonaws.com" }, "Action": "sqs:SendMessage",
  "Resource": "arn:aws:sqs:ap-southeast-1:111122223333:orders",
  "Condition": { "ArnEquals": { "aws:SourceArn": "arn:aws:sns:ap-southeast-1:111122223333:order-events" } } }
```
Queue mã hoá bằng KMS thì key policy cũng phải cho SNS dùng key, tức là phải dùng customer managed key. Xem [1.3 §2.2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#22-đích-mã-hoá-bằng-kms).

### 4.12 SNS: cho tài khoản khác subscribe, chỉ bằng SQS
Policy đúng, gắn vào topic. Hãy tự nói ai làm được gì trước khi đọc phần dưới. **BẢN ĐÚNG:**
```json
{ "Effect": "Allow", "Principal": { "AWS": "arn:aws:iam::444455556666:root" }, "Action": "sns:Subscribe",
  "Resource": "arn:aws:sns:ap-southeast-1:111122223333:order-events",
  "Condition": {
    "StringEquals": { "sns:Protocol": "sqs" },
    "StringLike": { "sns:Endpoint": "arn:aws:sqs:ap-southeast-1:444455556666:*" } } }
```
- **Cho ai?** Tài khoản `444455556666`, và principal bên đó vẫn cần identity policy. Họ chỉ đăng ký được queue của chính họ, không đăng ký được email hay HTTPS.
- **Không cho:** `sns:Publish`. Queue bên kia còn cần policy như mục 4.11.
- Policy này không cho dịch vụ AWS nào publish. Muốn S3 hay EventBridge gửi tin thì thêm câu cho service principal: [1.1 §6.8](../D1-detection/1.1-giam-sat-canh-bao.md#68-sns-nhận-tin-resource-policy-và-kms).

### 4.13 Secrets Manager: chỉ một role được đụng vào secret
Resource policy của secret. Ý định: chỉ `orders-app` đọc được mật khẩu database. **BẢN SAI:**
```json
{ "Effect": "Deny", "Principal": "*", "Action": "secretsmanager:*",
  "Resource": "*",
  "Condition": { "ArnNotEquals": { "aws:PrincipalArn": "arn:aws:iam::111122223333:role/orders-app" } } }
```
- **Chặn ai?** Cả Lambda xoay secret lẫn người quản trị. Xoay hỏng, và không ai trong số họ sửa được policy.
- **Sửa:** chỉ Deny việc **đọc giá trị**, chừa role xoay và role khẩn cấp.

**BẢN SỬA:**
```json
{ "Effect": "Deny", "Principal": "*", "Action": "secretsmanager:GetSecretValue",
  "Resource": "*",
  "Condition": {
    "ArnNotEquals": { "aws:PrincipalArn": ["arn:aws:iam::111122223333:role/orders-app", "arn:aws:iam::111122223333:role/orders-db-rotation", "arn:aws:iam::111122223333:role/break-glass"] } } }
```
`BatchGetSecretValue` cũng đòi `GetSecretValue` trên từng secret nên không lách được. Ai có `secretsmanager:PutResourcePolicy` hoặc `secretsmanager:DeleteResourcePolicy` vẫn gỡ được câu Deny này, nên giới hạn và cảnh báo **cả hai** action. Chia sẻ khác tài khoản: [5.3 §1.6](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#16-chia-sẻ-secret-khác-tài-khoản).

### 4.14 IoT Core: subscribe bằng ARN `topic/`
Ý định: màn hình giám sát nhận cảnh báo của mọi dây chuyền, subscribe vào `plant-a/+/alarm`. **BẢN SAI:**
```json
{ "Effect": "Allow", "Action": ["iot:Subscribe", "iot:Receive"],
  "Resource": "arn:aws:iot:ap-southeast-1:111122223333:topic/plant-a/+/alarm" }
```
- **Lỗi 1:** `iot:Subscribe` xét trên `topicfilter/`, không phải `topic/`.
- **Lỗi 2:** `+` trong policy là **chữ thường**. Tin tới ở `plant-a/line-3/alarm` không khớp `iot:Receive`.
- **Sửa:** `topicfilter/` ghi đúng chuỗi client gửi lên; `topic/` dùng `*`.

**BẢN SỬA:**
```json
[ { "Effect": "Allow", "Action": "iot:Subscribe",
    "Resource": "arn:aws:iot:ap-southeast-1:111122223333:topicfilter/plant-a/+/alarm" },
  { "Effect": "Allow", "Action": "iot:Receive",
    "Resource": "arn:aws:iot:ap-southeast-1:111122223333:topic/plant-a/*/alarm" } ]
```
Client còn cần `iot:Connect`. `*` khớp qua nhiều cấp topic, rộng hơn `+`. Xem [3.1 §8](../D3-infrastructure-security/3.1-bao-mat-edge.md#8-aws-iot-core-policy).

---

## 5. Đọc thông báo AccessDenied

**Đọc đoạn cuối trước.** Có hai khuôn ([docs](https://docs.aws.amazon.com/IAM/latest/UserGuide/troubleshoot_access-denied.html)):

```text
because no <loại> policy allows the <action> action      → thiếu Allow
with an explicit deny in a <loại> policy[: <ARN>]        → có câu Deny khớp
```

| Loại trong thông báo | Sửa ở đâu | Explicit deny có thể kèm ARN? |
|---|---|---|
| identity-based | Policy của user hoặc role | Có |
| resource-based | Bucket, key, queue, secret policy | Không thấy trong ví dụ của docs |
| permissions boundary | Boundary, không phải identity policy | Có |
| session | Nơi gọi `AssumeRole`, permission set | Có |
| service control | SCP ở root, OU hoặc tài khoản | Có |
| resource control | RCP phía tài khoản chứa **resource** | Có. Docs chỉ nêu dạng explicit deny |
| VPC endpoint | Endpoint policy | Không thấy trong ví dụ của docs |
| role trust | Trust policy của role đích | Không thấy trong ví dụ của docs |

- **Hai loại lệch khuôn:** boundary không có chữ "policy" (`because no permissions boundary allows…`, `in a permissions boundary`); trust policy dùng "the" (`with an explicit deny in the role trust policy`).
- **Explicit deny không có ARN:** có thể là inline policy, hoặc loại không kèm ARN.
- **Chỉ một loại được nêu** dù nhiều loại cùng chặn. Sửa xong lại lỗi loại khác là bình thường.
- **Action trong thông báo khác action bạn gọi:** đó mới là quyền thiếu. `s3:GetObject` báo `kms:Decrypt` thì sửa phía KMS; `RunInstances` báo `iam:PassRole` thì sửa PassRole.
- **S3 báo "explicit deny in a resource-based policy" mà bucket policy không có Deny:** kiểm `RestrictPublicBuckets` của Block Public Access. Báo thiếu Allow ở resource policy thì kiểm thêm `IgnorePublicAcls` ([docs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/troubleshoot-403-errors.html)).
- **S3 chỉ báo `Access Denied` trơ trọi:** thường là khác tổ chức, directory bucket, hoặc khác tài khoản cùng tổ chức mà endpoint policy chặn.
- **EC2 trả chuỗi mã hoá:** `sts:DecodeAuthorizationMessage`, xem [4.2 §7.2](../D4-iam/4.2-phan-quyen.md#72-thông-báo-mã-hoá-stsdecodeauthorizationmessage).

> **Mới, chưa thấy trong exam guide:** với một số dịch vụ, thông báo kèm *authorization ID*. Đưa ID này cho API `GetRequestAuthorizationDetails` để xem policy nào đã được xét và giá trị các condition key. AWS giữ chi tiết ít nhất 24 giờ, và không bảo đảm lỗi nào cũng có ID. Nguồn: [Access Troubleshooter](https://docs.aws.amazon.com/IAM/latest/UserGuide/troubleshoot_access-denied-authorization-id.html).

Bảng từng câu và cách tìm trong CloudTrail: [4.2 §7.1](../D4-iam/4.2-phan-quyen.md#71-đọc-thông-báo-accessdenied), [4.2 §7.3](../D4-iam/4.2-phan-quyen.md#73-tìm-trong-cloudtrail). Lần ra SCP nào chặn: [6.1, tình huống 1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#tình-huống-1-admin-tài-khoản-bị-từ-chối-không-rõ-scp-nào).

---

## 6. Khác tài khoản: ai phải cho phép

Người gọi ở A (`444455556666`), resource ở B (`111122223333`).

| | IAM role (trust policy) | S3 bucket | KMS key | Secrets Manager |
|---|---|---|---|---|
| **Cùng tài khoản**, chỉ identity policy có đủ không? | Không, trust policy phải cho | Đủ | Không, trừ khi key policy có câu `:root` | Đủ. Secret dùng customer managed key thì cần thêm `kms:Decrypt` |
| **Phía B** phải có | Trust policy | Bucket policy | Key policy, hoặc grant | Resource policy của secret **và** key policy |
| **Phía A** phải có | `sts:AssumeRole` | Action S3 trên bucket, object | Action KMS trên **key ARN** | `GetSecretValue` **và** `kms:Decrypt` |
| `Resource` trong policy phía B | Không có phần tử này | Bucket ARN, object ARN | `"*"` nghĩa là key này | `"*"` nghĩa là secret này |
| Khoá mặc định của AWS | | `aws/s3` không dùng được khác tài khoản | AWS managed key không sửa được policy | `aws/secretsmanager` không dùng được |
| Giới hạn riêng | Mất quyền ở A trong phiên | SSE-KMS thì cần thêm cột KMS | Chỉ một số action chạy khác tài khoản | `PutResourcePolicy` cho phép tự mở quyền |
| Điều kiện nên thêm | `aws:PrincipalOrgID`, `sts:ExternalId` | `aws:PrincipalOrgID` | `kms:ViaService` | `kms:EncryptionContext:SecretARN` ở key policy |
| Đọc thêm | [4.2 §2](../D4-iam/4.2-phan-quyen.md#21-đọc-một-trust-policy) | [5.2 §2.5](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#25-đọc-object-mã-hoá-từ-tài-khoản-khác) | [5.3 §2.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#21-key-policy-tách-người-quản-trị-và-người-dùng) | [5.3 §1.6](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#16-chia-sẻ-secret-khác-tài-khoản) |

- KMS khác tài khoản dùng được các thao tác mật mã, `CreateGrant`, `DescribeKey`, `GetKeyRotationStatus`, `GetPublicKey`, `ListGrants`, `RetireGrant`, `RevokeGrant`. Cấp action quản trị như `PutKeyPolicy` cho tài khoản khác thì không có tác dụng ([docs](https://docs.aws.amazon.com/kms/latest/developerguide/key-policy-modifying-external-accounts.html)).
- Customer managed key còn chia sẻ được qua AWS RAM: RAM tạo key policy thứ hai tên `AWS_RAM`, principal bên nhận vẫn cần identity policy.
- Dịch vụ không có resource policy thì đi qua role ở B, hoặc chia sẻ bằng AWS RAM nếu loại resource đó được hỗ trợ.
- SCP của B không chặn người của A gọi thẳng; RCP của B thì chặn được.

---

## 7. Kiểm policy bằng Access Analyzer

| Cần biết | Lệnh | Loại policy | Phí |
|---|---|---|---|
| Sai cú pháp, quá rộng | `validate-policy` | Identity, resource, SCP, RCP | Miễn phí |
| Bản mới rộng hơn bản cũ? | `check-no-new-access` | Identity, resource | Theo lần gọi |
| Có cấp action cấm không? | `check-access-not-granted` | Identity, resource | Theo lần gọi |
| Có công khai không? | `check-no-public-access` | Resource, loại được hỗ trợ | Theo lần gọi |

Nhóm `check-*` trả **exit code 0 kể cả khi FAIL**, nên phải tự kiểm chuỗi kết quả. Mẫu `check-access-not-granted` đã có ở [4.2 §8.1](../D4-iam/4.2-phan-quyen.md#81-iam-access-analyzer).

```bash
# RCP bản nháp: dừng nếu có lỗi hoặc cảnh báo bảo mật
test "$(aws accessanalyzer validate-policy \
  --policy-type RESOURCE_CONTROL_POLICY --policy-document file://rcp.json \
  --query "length(findings[?findingType=='ERROR' || findingType=='SECURITY_WARNING'])" \
  --output json)" = "0"

# Bucket policy: nêu loại resource để được kiểm theo luật riêng của S3
aws accessanalyzer validate-policy --policy-type RESOURCE_POLICY \
  --validate-policy-resource-type AWS::S3::Bucket --policy-document file://bucket.json

# Trust policy mới có mở rộng hơn bản đang chạy không
aws accessanalyzer check-no-new-access --policy-type RESOURCE_POLICY \
  --existing-policy-document file://trust-old.json \
  --new-policy-document file://trust-new.json \
  --query result --output text | grep -qx PASS

# Key policy có mở công khai không
aws accessanalyzer check-no-public-access --resource-type AWS::KMS::Key \
  --policy-document file://key-policy.json \
  --query result --output text | grep -qx PASS

# Sau khi sửa: quét lại ngay một resource, rồi xem finding còn mở
aws accessanalyzer start-resource-scan --analyzer-arn "$ANALYZER_ARN" \
  --resource-arn arn:aws:s3:::corp-handbook
aws accessanalyzer list-findings-v2 --analyzer-arn "$ANALYZER_ARN" \
  --filter '{"status":{"eq":["ACTIVE"]}}'
```

- Các lệnh này xét **văn bản policy**, không chạy thử request. Muốn hỏi "role X gọi action Y được không" thì dùng [Policy Simulator](../D4-iam/4.2-phan-quyen.md#74-iam-policy-simulator), và nhớ nó không xét RCP.
- PASS không có nghĩa là policy **chạy được**: bản sai ở 4.10 chặn hết, không mở thêm quyền nào.
- So ba analyzer và simulator: [X1 §2.2](X1-so-sanh-dich-vu.md#22-ba-analyzer-của-iam-access-analyzer-và-policy-simulator). Tự làm: [Lab 01](../labs/L01-iam-danh-gia-policy.md).

---

## 🔗 Tham khảo

- [Policy evaluation logic](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html)
- [Condition operators](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_condition_operators.html), [NotPrincipal](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_notprincipal.html), [NotAction](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_notaction.html)
- [PutKeyPolicy](https://docs.aws.amazon.com/kms/latest/APIReference/API_PutKeyPolicy.html), [EKS Pod Identity role](https://docs.aws.amazon.com/eks/latest/userguide/pod-id-role.html)
- [VPC endpoint policy](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-access.html), [SNS tới SQS](https://docs.aws.amazon.com/sns/latest/dg/subscribe-sqs-queue-to-sns-topic.html)
- [IoT Core policy cho MQTT](https://docs.aws.amazon.com/iot/latest/developerguide/pub-sub-policy.html), [Secrets Manager khác tài khoản](https://docs.aws.amazon.com/secretsmanager/latest/userguide/auth-and-access_examples_cross.html)
- [Custom policy checks](https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-custom-policy-checks.html)

---

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
