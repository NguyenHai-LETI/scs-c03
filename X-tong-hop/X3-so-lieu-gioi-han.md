# 🔢 X3 — Số liệu, giới hạn, giá trị mặc định

> Bảng tra số cho SCS-C03. Đề ít khi hỏi thẳng một con số. Số thường nằm trong điều kiện ("credentials cần sống 12 giờ", "policy vượt giới hạn") và quyết định phương án nào làm được.
>
> **⭐ = phải thuộc.** Các số còn lại chỉ cần nhận ra khi gặp. Quota dạng "mặc định → tối đa" nghĩa là xin tăng được. Số đã khác tài liệu ôn cũ nằm ở [mục 11](#11-số-đã-đổi-so-với-tài-liệu-cũ).

| Nhóm | Mục |
|---|---|
| Phiên, token, credentials | [1](#1-phiên-token-và-credentials) |
| Kích thước và số lượng policy | [2](#2-kích-thước-và-số-lượng-policy) |
| Organizations, Control Tower, Access Analyzer | [3](#3-organizations-và-công-cụ-quản-trị) |
| KMS, CloudHSM | [4](#4-kms-và-cloudhsm) |
| Secret, chứng chỉ | [5](#5-secret-và-chứng-chỉ) |
| Log: độ trễ, thời gian giữ, giới hạn | [6](#6-log-độ-trễ-và-thời-gian-giữ) |
| Dịch vụ phát hiện | [7](#7-dịch-vụ-phát-hiện) |
| WAF, Shield, CloudFront | [8](#8-waf-shield-cloudfront) |
| Mạng | [9](#9-mạng) |
| Backup, lưu giữ, ứng cứu, Config, FMS | [10](#10-lưu-giữ-ứng-cứu-và-tuân-thủ) |
| Số đã đổi | [11](#11-số-đã-đổi-so-với-tài-liệu-cũ) |
| Các cặp số dễ lẫn | [12](#12-cặp-số-dễ-lẫn) |

---

## 1. Phiên, token và credentials

### 1.1 AWS STS

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| ⭐ **1 giờ** mặc định; 15 phút tới **12 giờ** | Phiên `AssumeRole`. Trần là maximum session duration của role (1–12 giờ) | Cần phiên dài: tăng maximum session duration **và** truyền `DurationSeconds` | [4.1 §6.1](../D4-iam/4.1-xac-thuc.md#61-chọn-api) |
| ⭐ **1 giờ** | Trần của **role chaining** | Xin hơn 1 giờ thì lỗi, dù role cho phép 12 giờ. Cần lâu hơn: assume thẳng role đích | [4.2 §2.4](../D4-iam/4.2-phan-quyen.md#24-role-chaining) |
| 15 phút–**36 giờ**, mặc định 12 giờ | `GetSessionToken`, `GetFederationToken` gọi bằng IAM user | Gọi bằng root thì tối đa 1 giờ | [4.1 §6.1](../D4-iam/4.1-xac-thuc.md#61-chọn-api) |
| ⭐ **15 phút** (900 giây) | `AssumeRoot`, mỗi phiên một task policy | Đủ cho một việc sửa ở tài khoản thành viên, không phải quyền root đầy đủ | [4.1 §6.1](../D4-iam/4.1-xac-thuc.md#61-chọn-api) · [6.1 §8.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#82-stsassumeroot-và-task-policy) |
| 900–43.200 giây | `SessionDuration` trong SAML assertion | Vẫn bị chặn bởi trần của role | [4.1 §3.1](../D4-iam/4.1-xac-thuc.md#31-saml-20) |
| 900–43.200 giây, mặc định 3.600 | Phiên IAM Roles Anywhere | Máy chủ ngoài AWS lấy credentials tạm bằng chứng chỉ X.509 | [4.2 §3.1](../D4-iam/4.2-phan-quyen.md#31-iam-roles-anywhere) |
| Lệch quá **15 phút** | Đồng hồ client so với AWS | Lỗi `RequestExpired` hoặc lỗi chữ ký: sửa NTP, không sửa policy | [4.1 §10.1](../D4-iam/4.1-xac-thuc.md#101-bảng-mã-lỗi) |

### 1.2 IAM Identity Center và Cognito

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| ⭐ **1 giờ** mặc định, 1–12 giờ | Session duration của permission set | Khác với phiên portal. Đổi ở permission set, không sửa role `AWSReservedSSO_*` | [4.1 §2.2](../D4-iam/4.1-xac-thuc.md#22-permission-set) |
| **8 giờ** mặc định, tối đa 90 ngày | Phiên AWS access portal | Portal hết hạn không cắt phiên role đang mở | [4.1 §2.2](../D4-iam/4.1-xac-thuc.md#22-permission-set) |
| Tới **12 giờ** | Phiên role còn sống sau khi vô hiệu user | Cần cắt ngay: thêm Deny theo `identitystore:userId`, giữ ít nhất 12 giờ | [4.1 §2.7](../D4-iam/4.1-xac-thuc.md#27-thu-hồi-truy-cập-khi-một-người-nghỉ-việc) |
| **1 năm** | Hạn của SCIM access token | Đồng bộ user đột ngột dừng: kiểm token hết hạn | [4.1 §2.3](../D4-iam/4.1-xac-thuc.md#23-external-idp-saml-và-scim) |
| 5 phút–1 ngày | ID token và access token của Cognito | Rút ngắn khi đề lo token bị lộ | [4.1 §4.1](../D4-iam/4.1-xac-thuc.md#41-token) |
| **30 ngày** mặc định; 60 phút–10 năm | Refresh token của Cognito | Người dùng phải đăng nhập lại quá thường xuyên: xem refresh token, không phải ID token | [4.1 §4.1](../D4-iam/4.1-xac-thuc.md#41-token) |

### 1.3 Máy, container và presigned URL

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| 1 giây–**6 giờ** | TTL của token IMDSv2 | Token gắn với một máy, không dùng ở máy khác | [4.1 §7.1](../D4-iam/4.1-xac-thuc.md#71-ec2-và-imdsv2) |
| ⭐ Hop limit **1** hoặc **2** (dải 1–64) | `HttpPutResponseHopLimit` | 1 để chặn container lấy credentials của host; 2 khi container thật sự cần IMDS | [3.2 §1.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#14-bắt-buộc-imdsv2) · [3.2 §3.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#34-chặn-container-lấy-credentials-của-host) |
| ⭐ **7 ngày** | Presigned URL tối đa, ký bằng key của IAM user | URL chết sớm hơn dự kiến: thường do ký bằng credentials tạm | [4.1 §8.1](../D4-iam/4.1-xac-thuc.md#81-thời-hạn-thật) |
| **Tới hết phiên** | Presigned URL ký bằng credentials tạm | Vô hiệu hoặc hết hạn credentials là URL hỏng, dù `X-Amz-Expires` còn | [4.1 §8.1](../D4-iam/4.1-xac-thuc.md#81-thời-hạn-thật) |
| 12 giờ | Presigned URL tạo từ console | Cần tới 7 ngày thì dùng CLI hoặc SDK | [4.1 §8.1](../D4-iam/4.1-xac-thuc.md#81-thời-hạn-thật) |
| **Mili giây** | Đơn vị của `s3:signatureAge` | 15 phút là `900000`; ghi `900` là chưa tới một giây | [4.1 §8.2](../D4-iam/4.1-xac-thuc.md#82-giới-hạn-bằng-bucket-policy) |
| ⭐ **2** | Access key tối đa của một IAM user | Đủ để xoay không gián đoạn: tạo key thứ hai, chuyển ứng dụng, tắt rồi xoá key cũ | [IAM access keys](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html) |
| 60 giây | Public key do EC2 Instance Connect đẩy vào máy | Quá 60 giây phải đẩy lại | [3.2 §7.5](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#75-ec2-instance-connect-endpoint-và-serial-console) |

### 1.4 MFA

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| **8** thiết bị | MFA cho mỗi IAM user hoặc root | Root nên có ít nhất hai thiết bị để không bị khoá ngoài | [4.1 §5.1](../D4-iam/4.1-xac-thuc.md#51-thiết-bị-và-root) |
| 14 ngày | Thời hạn đăng ký MFA cho root, tính từ lần đăng nhập console đầu tiên khi chưa có MFA | Áp dụng cho cả tài khoản độc lập, management account và tài khoản thành viên | [4.1 §5.1](../D4-iam/4.1-xac-thuc.md#51-thiết-bị-và-root) |
| Key vắng mặt | `aws:MultiFactorAuthPresent` với access key dài hạn | Deny phải dùng `BoolIfExists`. `Bool` bỏ lọt request bằng access key | [4.1 §5.2](../D4-iam/4.1-xac-thuc.md#52-hai-condition-key) |

---

## 2. Kích thước và số lượng policy

### 2.1 IAM và session

IAM không tính khoảng trắng vào kích thước policy.

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| ⭐ **6.144** ký tự | Một customer managed policy | Vượt thì tách policy, gộp action bằng wildcard hẹp, hoặc chuyển sang ABAC | [IAM quotas](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_iam-quotas.html) |
| **2.048 / 5.120 / 10.240** ký tự | Tổng inline policy của user / group / role | Đây là tổng mọi inline policy, không phải từng cái | [IAM quotas](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_iam-quotas.html) |
| 2.048 → 8.192 ký tự | Trust policy của role | Trust policy quá dài: dùng `aws:PrincipalOrgID` thay danh sách tài khoản | [IAM quotas](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_iam-quotas.html) |
| **20 → 25** | Managed policy gắn vào một role | "Không gắn thêm được policy" không phải lỗi quyền | [IAM quotas](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_iam-quotas.html) |
| **5** | Version lưu được của một customer managed policy | Đủ 5 thì phải xoá version cũ mới sửa tiếp được. Inline policy không có version | [Policy versioning](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_managed-versioning.html) |
| 10 → 20 | Managed policy gắn vào một user | Group có hạn mức 10 riêng | [IAM quotas](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_iam-quotas.html) |
| 1 inline + **10** managed ARN, tổng **2.048** ký tự | Session policy truyền khi assume role | Session policy chỉ thu hẹp, không cấp thêm | [4.2 §5.2](../D4-iam/4.2-phan-quyen.md#52-session-policy-một-role-nhiều-mức-quyền) · [IAM quotas](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_iam-quotas.html) |
| 50 tag; key 128, value 256 ký tự | Session tag | Đủ cho ABAC; nhiều tag vẫn có thể làm session token quá lớn | [4.2 §4.3](../D4-iam/4.2-phan-quyen.md#43-session-tag-và-transitive-tag) · [IAM quotas](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_iam-quotas.html) |
| 2–1.224 ký tự | `sts:ExternalId` | Bên thứ ba tạo giá trị riêng cho từng khách hàng. Không phải mật khẩu | [4.2 §2.2](../D4-iam/4.2-phan-quyen.md#22-bên-thứ-ba-stsexternalid) |
| 1.000 → 10.000 | Role trong một tài khoản | Role theo từng người dễ chạm trần; dùng Identity Center hoặc ABAC | [IAM quotas](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_iam-quotas.html) |

### 2.2 Resource policy

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| **20 KB** | S3 bucket policy | Flow log mới thêm dần statement tới khi vượt: gộp `Resource` thành wildcard | [S3 bucket policy](https://docs.aws.amazon.com/AmazonS3/latest/userguide/add-bucket-policy.html) · [1.3 §6.1](../D1-detection/1.3-xu-ly-loi-giam-sat.md#61-trạng-thái-và-thông-báo-lỗi) |
| **32 KB** | KMS key policy | Nhiều principal tạm thời: dùng grant thay vì kéo dài key policy | [KMS key policy](https://docs.aws.amazon.com/kms/latest/developerguide/key-policy-overview.html) |
| 50.000 | Grant trên một KMS key | Dịch vụ như EBS tự tạo grant; nhớ retire grant không dùng | [KMS quotas](https://docs.aws.amazon.com/kms/latest/developerguide/resource-limits.html) |

### 2.3 Organization policy

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| ⭐ **10.240** ký tự, **10** policy mỗi điểm gắn | SCP | Chạm trần: gộp statement hoặc gắn ở cấp khác. Trước 15/5/2026: 5.120 và 5 | [6.1 §3.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#32-kích-thước-và-số-lượng) |
| ⭐ **5.120** ký tự, **5** policy mỗi điểm gắn | RCP | `RCPFullAWSAccess` chiếm sẵn một chỗ, còn 4 | [6.1 §3.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#32-kích-thước-và-số-lượng) |
| 10.000 ký tự, 10 mỗi điểm gắn | Declarative policy cho EC2 và S3, tag policy, backup policy, Security Hub policy | Cùng hạn mức, khác cú pháp với SCP | [6.1 §3.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#32-kích-thước-và-số-lượng) |
| 2.500 ký tự, 5 mỗi điểm gắn | AI services opt-out policy | Thường chỉ cần một policy ở root | [6.1 §3.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#32-kích-thước-và-số-lượng) |
| **0** | Tác dụng của SCP lên management account | Phương án "gắn SCP để giới hạn management account" sai | [6.1 §4.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#41-trước-khi-gắn) |

---

## 3. Organizations và công cụ quản trị

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| 10 → 50.000 | Tài khoản trong một tổ chức | Không tạo được tài khoản mới: kiểm quota này trước | [6.1 §1.6](../D6-governance/6.1-quan-ly-da-tai-khoan.md#16-hạn-mức-đáng-nhớ) |
| **5** cấp | OU lồng nhau dưới root | Cây OU sâu hơn không dựng được; chia OU theo chính sách, không theo sơ đồ phòng ban | [6.1 §1.6](../D6-governance/6.1-quan-ly-da-tai-khoan.md#16-hạn-mức-đáng-nhớ) |
| 2.000 | OU trong một tổ chức | Ít khi là điểm chặn | [6.1 §1.6](../D6-governance/6.1-quan-ly-da-tai-khoan.md#16-hạn-mức-đáng-nhớ) |
| 15 ngày | Lời mời vào tổ chức | Quá hạn phải gửi lại | [6.1 §1.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#14-vòng-đời-tài-khoản) |
| Tối đa 90 ngày | Tài khoản ở trạng thái đã đóng trước khi xoá hẳn | Mở lại được trong khoảng này. Management account đóng thì phải mở support case từ management account; tài khoản tự đóng thì tự mở lại được. Muốn chặn: SCP Deny `account:ReopenAccount` | [6.1 §1.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#14-vòng-đời-tài-khoản) |
| ≥4 ngày tuổi | Tài khoản tạo trong tổ chức mới gỡ ra được | Muốn gỡ còn phải có thông tin thanh toán riêng | [6.1 §1.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#14-vòng-đời-tài-khoản) |
| 1.000 tài khoản | Một OU khi register vào Control Tower | OU quá lớn: chia nhỏ rồi register | [6.1 §2.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#22-dựng-mới-và-dựng-trên-tổ-chức-có-sẵn) |
| Khoảng **30 phút** | Access Analyzer phân tích lại sau khi policy đổi | Finding chưa mất ngay sau khi sửa là bình thường | [1.1 §5.4](../D1-detection/1.1-giam-sat-canh-bao.md#54-iam-access-analyzer) · [4.2 §8.1](../D4-iam/4.2-phan-quyen.md#81-iam-access-analyzer) |
| 1–365 ngày | Khoảng theo dõi của unused access analyzer | Tính phí theo số role và user. Tạo ở một Region là đủ | [4.2 §8.1](../D4-iam/4.2-phan-quyen.md#81-iam-access-analyzer) |
| ⭐ **90 ngày** | CloudTrail tối đa mà policy generation đọc | Việc hiếm khi chạy sẽ bị bỏ sót; soát tay trước khi gắn | [4.2 §8.1](../D4-iam/4.2-phan-quyen.md#81-iam-access-analyzer) |
| Ít nhất **400 ngày** | Dữ liệu last accessed của IAM ở mức dịch vụ | Dùng để gỡ dịch vụ không dùng trước khi siết tới từng action | [4.2 §8.1](../D4-iam/4.2-phan-quyen.md#81-iam-access-analyzer) |

---

## 4. KMS và CloudHSM

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| ⭐ **7–30 ngày**, mặc định **30** | Thời gian chờ khi xoá KMS key | Không có xoá ngay. Cần ngừng dùng ngay: disable. Lỡ lên lịch: `CancelKeyDeletion` | [5.3 §3.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#32-vô-hiệu-hoá-và-xoá) |
| ⭐ **365 ngày** mặc định, chỉnh **90–2.560** | Tự động xoay customer managed key | "Xoay mỗi 90 ngày" làm được bằng tự động xoay, không cần Lambda | [5.3 §3.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#31-xoay-khoá) |
| ⭐ **25 lần** | On-demand rotation cho mỗi key, không tăng được | Dùng cho sự cố hoặc key `EXTERNAL`, không dùng làm lịch xoay | [5.3 §3.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#31-xoay-khoá) |
| Mỗi năm | AWS managed key tự xoay | Không bật, tắt, đổi chu kỳ hay sửa key policy được | [5.3 §3.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#31-xoay-khoá) |
| ⭐ **4 KB** | Dữ liệu đưa thẳng vào `kms:Encrypt` | Lớn hơn: `GenerateDataKey` và envelope encryption | [5.2 §1.3](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#13-server-side-hay-client-side) |
| ⭐ **24 giờ** | Hạn của public key và import token khi nhập key material | Hết hạn thì tải lại cả cặp | [5.3 §4.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#41-quy-trình-nhập) |
| 365 ngày | Hạn tối đa đặt cho key material tự nhập | Hết hạn thì key không dùng được; nhập lại đúng material cũ là dùng lại được | [5.3 §4.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#42-hết-hạn-và-xoá-key-material) |
| Tới 5 phút | Đổi alias có hiệu lực với quyền cấp theo `kms:ResourceAliases` | Lỗi ngay sau khi sửa: chờ rồi thử lại | [5.3 §2.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#22-condition-key-hay-gặp) |
| Giảm tới **99%** | Số request tới KMS khi bật S3 Bucket Key | "Giảm chi phí KMS" hoặc bị throttle với S3: bật Bucket Key | [5.2 §2.3](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#23-s3-bucket-key) |
| 7 ngày | Khoảng cứu RDS sau khi mất quyền dùng KMS key | Bật lại key rồi start instance trong thời gian này; quá hạn phải restore từ backup. Read replica và instance đang có replica không được 7 ngày này | [5.2 §3.3](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#33-rds-và-aurora) |
| ≥**2** HSM ở 2 AZ | CloudHSM key store của KMS | Cần 2 HSM để **tạo** key store và tạo KMS key trong đó; kết nối và các thao tác khác chỉ cần 1 HSM đang chạy | [5.3 §5.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#52-cloudhsm-key-store) |
| 10 | Custom key store mỗi tài khoản mỗi Region | Tính chung CloudHSM key store và XKS | [5.3 §5.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#51-giới-hạn-chung) |
| 250 ms | XKS proxy phải trả lời | Proxy chậm hoặc mất là mọi thao tác mã hoá lỗi; độ sẵn sàng do bạn chịu | [5.3 §5.4](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#54-external-key-store-xks) |

---

## 5. Secret và chứng chỉ

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| 65.536 byte | Một secret | Lớn hơn: mã hoá phía client và để ở S3 | [5.3 §1.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#11-secrets-manager-hay-parameter-store) |
| ⭐ **4 KB** standard, **8 KB** advanced | Tham số Parameter Store | Parameter Store không có xoay dựng sẵn. "Tự xoay": Secrets Manager | [5.3 §1.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#11-secrets-manager-hay-parameter-store) |
| Mỗi **4 giờ** | Lịch xoay dày nhất của Secrets Manager | Cửa sổ xoay ngắn nhất 1 giờ | [5.3 §1.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#13-ba-cách-xoay) |
| ⭐ **7–30 ngày** | Recovery window khi xoá secret | Cứu bằng `RestoreSecret`. Trong lúc chờ không đọc được secret | [5.3 §1.7](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#17-nhân-bản-secret) |
| 300 giây; 1 giờ | TTL cache mặc định của AWS Workload Credentials Provider; của thư viện cache Python, Java | Lỗi đăng nhập ngắn sau khi xoay: đọc lại secret rồi thử lại | [5.3 §1.5](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#15-single-user-hay-alternating-users) |
| 6 ký tự ngẫu nhiên | Đuôi ARN của secret | Viết policy theo tên phải kết thúc bằng `-??????` | [5.3 §1.6](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#16-chia-sẻ-secret-khác-tài-khoản) |
| ⭐ **198 ngày** | Chứng chỉ public của ACM | Đề và tài liệu cũ: 13 tháng (395 ngày) | [5.3 §8.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#81-các-loại-chứng-chỉ-trong-acm) |
| **45 ngày** / 60 ngày trước hạn | ACM bắt đầu gia hạn, public / private | Tự gia hạn khi chứng chỉ đang gắn với dịch vụ AWS hoặc đã xuất, và CNAME còn (nếu dùng DNS validation). Chứng chỉ import thì không | [5.3 §8.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#82-xác-minh-tên-miền-và-gia-hạn) |
| ⭐ **us-east-1** | Chứng chỉ ACM và web ACL cho CloudFront | Không chọn được chứng chỉ trong CloudFront: sai Region | [5.3 §8.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#83-chứng-chỉ-ở-nhiều-region) · [3.1 §2.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#21-web-acl-gắn-vào-đâu) |
| ≤7 ngày | Chứng chỉ của CA short-lived mode | Hạn ngắn thay cho việc thu hồi | [5.3 §8.4](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#84-aws-private-ca) |
| 7–30 ngày | Khôi phục CA đã xoá của AWS Private CA | Phải disable trước khi xoá | [5.3 §8.4](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#84-aws-private-ca) |
| Khoảng 30 phút / tới 60 phút | Thu hồi hiện ra trong CRL / OCSP | Thu hồi không có tác dụng tức thời | [5.3 §8.4](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#84-aws-private-ca) |

---

## 6. Log: độ trễ và thời gian giữ

### 6.1 Độ trễ giao

Gặp "mới bật, chưa thấy log" thì so với bảng này trước khi sửa quyền.

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| ⭐ Khoảng **5 phút** | CloudTrail giao file vào S3 (trung bình, không cam kết) | Cần phản ứng gần tức thời: EventBridge, không quét file S3 | [1.2 §1.2](../D1-detection/1.2-logging.md#12-đích-và-độ-trễ) |
| Mỗi giờ | File digest của CloudTrail | Chỉ có khi bật log file validation | [1.2 §2.6](../D1-detection/1.2-logging.md#26-kiểm-tra-tính-toàn-vẹn-của-log) |
| ⭐ **10 phút** mặc định, chỉnh **1 phút** | Khoảng gộp của VPC Flow Logs | Cần chi tiết hơn: đặt 1 phút. Interface trên máy Nitro luôn từ 1 phút trở xuống. Cộng thêm thời gian giao | [1.2 §4.2](../D1-detection/1.2-logging.md#42-vpc-flow-logs) |
| 5 phút | ALB và NLB access log, WAF log giao vào S3 | ALB access log kiểu cũ chỉ dùng SSE-S3 | [1.2 §1.2](../D1-detection/1.2-logging.md#12-đích-và-độ-trễ) · [1.3 §4.2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#42-elb) |
| Vài giờ | S3 server access log, giao kiểu best effort | Cần đầy đủ và đúng hạn: CloudTrail data events | [1.2 §5.1](../D1-detection/1.2-logging.md#51-cloudtrail-data-events-hay-s3-server-access-log) |
| Tới 24 giờ | CloudFront standard log có thể đến trễ | Cần gần thời gian thực: real-time log qua Kinesis Data Streams | [1.3 §1.3](../D1-detection/1.3-xu-ly-loi-giam-sat.md#13-không-phải-lỗi-log-đến-trễ) |
| Tới 36 giờ | CloudTrail Insights cho finding đầu sau khi bật | Không thấy gì trong ngày đầu là bình thường | [1.1 §6.1](../D1-detection/1.1-giam-sat-canh-bao.md#61-ba-đường-biến-một-api-call-thành-cảnh-báo) |

### 6.2 Giữ bao lâu

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| ⭐ **90 ngày** | CloudTrail Event history | Chỉ management event, từng Region. Lâu hơn hoặc cần data event: tạo trail | [1.2 §2.1](../D1-detection/1.2-logging.md#21-bốn-loại-sự-kiện) |
| ⭐ **Không hết hạn** | Log group mặc định | "Giảm chi phí log": đặt retention, chuyển log cũ sang S3 | [1.2 §3.5](../D1-detection/1.2-logging.md#35-lớp-log-group-và-thời-gian-giữ) |
| Tới 72 giờ | Xoá thật sau khi quá retention | Dung lượng không giảm ngay | [1.2 §3.5](../D1-detection/1.2-logging.md#35-lớp-log-group-và-thời-gian-giữ) |
| 2 ngày | Lớp log group `Delivery` | Chỉ để chuyển tiếp log Lambda | [1.2 §3.5](../D1-detection/1.2-logging.md#35-lớp-log-group-và-thời-gian-giữ) |
| 2555 ngày | Bảy năm | Object Lock hoặc lifecycle cho yêu cầu "giữ 7 năm" | [1.2 §6.1](../D1-detection/1.2-logging.md#61-bucket-log-chống-xoá) |

### 6.3 Giới hạn hay thành nguyên nhân lỗi

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| **5** | Trail mỗi Region, không tăng được | Không tạo được trail mới: gộp vào organization trail | [CloudTrail quotas](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/WhatIsCloudTrail-Limits.html) |
| 256 KB | Một event CloudTrail | Trường quá dài bị cắt hoặc bỏ nội dung | [1.2 §2.1](../D1-detection/1.2-logging.md#21-bốn-loại-sự-kiện) |
| >2 giờ tương lai, >14 ngày cũ | Log event bị CloudWatch Logs từ chối | Agent gửi thành công mà log không hiện: kiểm đồng hồ và retention | [1.3 §7.5](../D1-detection/1.3-xu-ly-loi-giam-sat.md#75-gửi-thành-công-mà-log-không-hiện) |
| 24 giờ | Subscription filter thử lại khi đích lỗi | Quá thời gian thì mất log | [1.3 §8](../D1-detection/1.3-xu-ly-loi-giam-sat.md#8-subscription-filter-khác-tài-khoản) |
| 6 MB, 5 phút | Lambda biến đổi trong Firehose | Trả về quá lớn là record rơi vào bucket lỗi | [1.2 §8.1](../D1-detection/1.2-logging.md#81-chọn-chỗ-biến-đổi) |
| **24 giờ, 185 lần** | EventBridge thử lại target | Thiếu quyền thì không thử lại. Đặt DLQ để không mất event | [1.1 §3.6](../D1-detection/1.1-giam-sat-canh-bao.md#36-eventbridge-khác-tài-khoản) · [1.3 §10.3](../D1-detection/1.3-xu-ly-loi-giam-sat.md#103-khớp-rồi-mà-target-không-chạy) |
| 30 ngày | CloudTrail thử lại khi giao vào S3 lỗi | Sửa bucket policy sớm thì log vẫn được giao bù | [1.3 §5.1](../D1-detection/1.3-xu-ly-loi-giam-sat.md#51-phân-biệt-không-giao-với-không-ghi) |

---

## 7. Dịch vụ phát hiện

### 7.1 GuardDuty

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| ⭐ **90 ngày** | GuardDuty giữ finding | Lâu hơn: export sang S3 (cần KMS key) | [1.1 §4.7](../D1-detection/1.1-giam-sat-canh-bao.md#47-đưa-finding-ra-ngoài) |
| ⭐ **6 giờ** mặc định; 1 giờ hoặc 15 phút | Chu kỳ báo finding **lặp lại** ra EventBridge | Finding mới báo riêng, sớm hơn. Cần cập nhật nhanh: đặt 15 phút | [1.1 §4.7](../D1-detection/1.1-giam-sat-canh-bao.md#47-đưa-finding-ra-ngoài) |
| 1–3,9 / 4–6,9 / ⭐ **7–8,9** / 9–10 | Low / Medium / High / Critical | Rule "từ High trở lên": `{"numeric": [">=", 7]}` | [1.1 §4.4](../D1-detection/1.1-giam-sat-canh-bao.md#44-severity) |
| Low | Severity của `RootCredentialUsage` và `CloudTrailLoggingDisabled` | Lọc theo severity sẽ bỏ sót; lọc thêm theo `type` | [2.2 §3.3](../D2-incident-response/2.2-phan-ung-su-co.md#33-severity-không-phải-là-mức-ưu-tiên) |
| 24 giờ | Cửa sổ ghép chuỗi của Extended Threat Detection | Finding `AttackSequence:…` luôn Critical | [1.1 §4.5](../D1-detection/1.1-giam-sat-canh-bao.md#45-extended-threat-detection) |
| 1 trusted + 6 threat | Danh sách IP mỗi detector | IP tin cậy không sinh finding; đừng cho cả dải khách hàng vào | [1.1 §4.6](../D1-detection/1.1-giam-sat-canh-bao.md#46-danh-sách-tin-cậy-danh-sách-đe-doạ-và-suppression-rule) |
| Tới 24 giờ | Auto-enable áp dụng cho tài khoản thành viên | Chưa thấy ngay thì chờ, rồi mới tìm lỗi | [1.1 §4.8](../D1-detection/1.1-giam-sat-canh-bao.md#48-guardduty-cho-tổ-chức) |

### 7.2 Security Hub CSPM, Macie, Detective

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| 90 ngày active, 30 ngày archived | Security Hub CSPM giữ finding | Lâu hơn: EventBridge tới Firehose rồi S3 | [1.2 §7.6](../D1-detection/1.2-logging.md#76-security-hub-findings) |
| Tới 2 giờ | Lần kiểm tra đầu sau khi bật standard | `No data` lúc đầu chưa phải lỗi. Kéo dài: xem AWS Config | [1.1 §3.2](../D1-detection/1.1-giam-sat-canh-bao.md#32-security-hub-cspm-điều-kiện-để-có-finding) |
| 12 hoặc 24 giờ | Chu kỳ của control kiểm định kỳ | Sửa xong mà finding chưa đổi: có thể đang chờ chu kỳ | [1.1 §3.2](../D1-detection/1.1-giam-sat-canh-bao.md#32-security-hub-cspm-điều-kiện-để-có-finding) |
| 20 finding | Chọn cho một lần chạy custom action | Xử lý hàng loạt: dùng automation rule hoặc EventBridge | [1.1 §7.4](../D1-detection/1.1-giam-sat-canh-bao.md#74-từ-finding-tới-hành-động) |
| 90 ngày | Macie giữ chi tiết kết quả | Lâu hơn: cấu hình bucket kết quả ngay từ đầu | [1.1 §5.1](../D1-detection/1.1-giam-sat-canh-bao.md#51-macie) |
| 1 năm | Dữ liệu Detective giữ | Đủ dựng lại vụ việc cũ hơn 90 ngày của GuardDuty | [1.1 §5.3](../D1-detection/1.1-giam-sat-canh-bao.md#53-detective) |
| Khoảng 2 tuần | Detective học đường nền | Bật sau khi có sự cố thì giá trị ít | [2.2 §7.1](../D2-incident-response/2.2-phan-ung-su-co.md#71-amazon-detective) |

### 7.3 Inspector và health check

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| 7/7 ngày hoặc 14/14 ngày | Inspector tiếp tục quét image ECR (từ lúc push / lần dùng cuối) | Tuỳ ngày bật; docs đang lệch nhau. `SCAN_ELIGIBILITY_EXPIRED`: nới cửa sổ | [3.2 §4.3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#43-ecr-và-lambda-khi-nào-inspector-ngừng-quét) |
| 24 giờ | Chu kỳ quét agentless | Máy phải <8 volume và tổng ≤1.200 GB | [3.2 §4.2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#42-ec2-agent-based-và-agentless) |
| 90 ngày | Lambda không được gọi hay cập nhật thì ngừng quét | Function "im lặng" không có finding không có nghĩa là sạch | [3.2 §4.3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#43-ecr-và-lambda-khi-nào-inspector-ngừng-quét) |
| 30 giây hoặc 10 giây | Chu kỳ Route 53 health check | Failover nhanh: 10 giây và ngưỡng lỗi thấp | [1.1 §2.2](../D1-detection/1.1-giam-sat-canh-bao.md#22-route-53-health-check) |
| **>18%** | Tỷ lệ checker báo khoẻ để Route 53 coi là healthy | Firewall chặn bớt dải IP checker gây báo sai | [1.1 §2.2](../D1-detection/1.1-giam-sat-canh-bao.md#22-route-53-health-check) |

---

## 8. WAF, Shield, CloudFront

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| ⭐ **5.000 WCU** | Trần của một web ACL | Shield Advanced chỉ gồm phí tới 1.500 WCU. Đó là mức phí, không phải trần | [3.1 §2.3](../D3-infrastructure-security/3.1-bao-mat-edge.md#23-managed-rule-group) · [3.1 §6.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#61-shield-standard-và-shield-advanced) |
| **700** / 200 / 200 / 25 / 50 WCU | Core rule set / Known bad inputs / SQLi / IP reputation / Anonymous IP | Cộng dồn trước khi thêm rule group | [3.1 §2.3](../D3-infrastructure-security/3.1-bao-mat-edge.md#23-managed-rule-group) |
| ⭐ **8 KB** mặc định cho ALB | Phần body WAF đọc, tăng được tới 64 KB | Tấn công nằm sau phần đọc được sẽ lọt nếu oversize handling là Continue | [3.1 §2.5](../D3-infrastructure-security/3.1-bao-mat-edge.md#25-giới-hạn-kích-thước-body) |
| ⭐ **16 KB** mặc định, tới **64 KB** | Body với CloudFront, API Gateway, Cognito | AppSync cố định 8 KB | [3.1 §2.5](../D3-infrastructure-security/3.1-bao-mat-edge.md#25-giới-hạn-kích-thước-body) |
| **60 / 120 / 300 / 600 giây** | Cửa sổ của rate-based rule, mặc định 300 | Ngưỡng thấp nhất 10 request. Trước 3/2024 chỉ có cửa sổ 5 phút | [3.1 §3.2](../D3-infrastructure-security/3.1-bao-mat-edge.md#32-rate-based-rule) |
| 10.000 | IP bị giới hạn cùng lúc trong một rate-based rule | Botnet lớn: gộp theo JA3/JA4 hoặc header, hoặc dùng Anti-DDoS rule group | [3.1 §3.2](../D3-infrastructure-security/3.1-bao-mat-edge.md#32-rate-based-rule) |
| 300 giây | Immunity time mặc định của CAPTCHA và Challenge | Bị hỏi lại liên tục: tăng thời gian này | [3.1 §2.2](../D3-infrastructure-security/3.1-bao-mat-edge.md#22-thứ-tự-rule-và-action) |
| **405** / **202** | Mã HTTP của CAPTCHA / Challenge | API client không giải được; chỉ dùng cho trình duyệt | [3.1 §2.2](../D3-infrastructure-security/3.1-bao-mat-edge.md#22-thứ-tự-rule-và-action) |
| 3 giờ, 100 mẫu mỗi rule | Sampled requests | Điều tra vụ đã qua: cần WAF log bật từ trước | [3.1 §2.6](../D3-infrastructure-security/3.1-bao-mat-edge.md#26-log-che-dữ-liệu-nhạy-cảm) |
| ⭐ **3.000 USD/tháng**, cam kết 1 năm | Shield Advanced | Trả một lần cho cả nhóm tài khoản dùng chung hoá đơn. Đề nhấn "cost-effective" mà không cần SRT: Shield Standard và WAF | [3.1 §6.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#61-shield-standard-và-shield-advanced) |
| 15 ngày | Nộp yêu cầu hoàn phí sau tháng bị DDoS | Cost protection không tự động trả | [3.1 §6.2](../D3-infrastructure-security/3.1-bao-mat-edge.md#62-điều-kiện-của-từng-tính-năng) |
| 55 | Trọng số của prefix list CloudFront trong security group | Sát quota 60 rule: thêm nó dễ vượt | [3.1 §4.2](../D3-infrastructure-security/3.1-bao-mat-edge.md#42-khoá-origin-lại) |
| 100 | Rule CORS mỗi bucket | CORS không phải cơ chế phân quyền | [3.1 §5](../D3-infrastructure-security/3.1-bao-mat-edge.md#5-s3-cors) |

---

## 9. Mạng

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| ⭐ **60** rule mỗi chiều, **5** SG mỗi ENI | Security group | Tích hai quota tối đa 1.000. Chạm trần: dùng prefix list hoặc tham chiếu SG | [3.3 §1.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#11-so-sánh-ở-mức-cấu-hình) |
| 20 → 40 | Rule mỗi chiều của NACL | Chặn hàng nghìn IP: WAF hoặc Network Firewall, không dùng NACL | [3.3 §1.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#11-so-sánh-ở-mức-cấu-hình) |
| ⭐ **1024–65535** | Dải cổng tạm thời nên mở ở NACL | NACL stateless; quên chiều về là kết nối treo | [3.3 §1.2](../D3-infrastructure-security/3.3-bao-mat-mang.md#12-cổng-tạm-thời-ephemeral-port) |
| 432.000 giây (5 ngày); 350 giây trên Nitro v6 | TCP idle timeout của connection tracking | Kết nối đã theo dõi vẫn sống sau khi đổi SG: cô lập cần thêm NACL | [3.3 §1.3](../D3-infrastructure-security/3.3-bao-mat-mang.md#13-kết-nối-được-theo-dõi-và-không-được-theo-dõi) |
| ⭐ **2 tunnel**, 1,25 Gbps mỗi tunnel | Site-to-Site VPN | Cấu hình cả hai tunnel. Loại 5 Gbps cần Transit Gateway hoặc Cloud WAN | [3.3 §5.2](../D3-infrastructure-security/3.3-bao-mat-mang.md#52-site-to-site-vpn) |
| 28.800 / 3.600 giây | Lifetime phase 1 / phase 2 | VPN rớt đều đặn: kiểm lệch lifetime | [3.3 §5.2](../D3-infrastructure-security/3.3-bao-mat-mang.md#52-site-to-site-vpn) |
| **10 / 100 / 400 Gbps**, dedicated | Cổng Direct Connect hỗ trợ MACsec | Hosted connection không có MACsec: dùng IPsec VPN trên Direct Connect | [3.3 §5.3](../D3-infrastructure-security/3.3-bao-mat-mang.md#53-direct-connect-và-macsec) |
| 64 ký tự hex | CKN và CAK của MACsec | Khoá nằm trong Secrets Manager; đừng xoá secret đó | [3.3 §5.3](../D3-infrastructure-security/3.3-bao-mat-mang.md#53-direct-connect-và-macsec) |
| 1–99 và 9.901–10.000 | Ưu tiên rule group DNS Firewall do Firewall Manager giữ | Đội ứng dụng dùng khoảng ở giữa | [6.2 §6.3](../D6-governance/6.2-trien-khai-an-toan.md#63-các-loại-policy) |

---

## 10. Lưu giữ, ứng cứu và tuân thủ

### 10.1 Backup và lưu giữ

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| ⭐ **≥3 ngày** | Grace time của AWS Backup Vault Lock ở compliance mode | Hết hạn thì không ai gỡ được, kể cả root và AWS | [5.2 §8.4](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#84-vault-lock) |
| ⭐ **24 giờ** | Thử Glacier Vault Lock trước khi complete | Quá hạn policy tự bị gỡ, phải làm lại từ đầu | [5.2 §5.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#52-glacier-vault-lock) |
| ≥7 ngày | Retention tối thiểu của logically air-gapped vault | Vault này luôn ở compliance mode | [5.2 §8.5](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#85-logically-air-gapped-vault-và-multi-party-approval) |
| ⭐ **35 ngày** | Point-in-time recovery tối đa | Giữ lâu hơn: snapshot qua AWS Backup | [5.2 §8.6](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#86-chứng-minh-backup-dùng-được) |
| 1–72 giờ | Cooling-off của EBS snapshot lock compliance | Hết cooling-off thì không rút ngắn hay gỡ được | [5.2 §6.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#62-efs-fsx-ebs-và-recycle-bin) |
| 1–365 ngày; volume 1–7 ngày | Recycle Bin cho snapshot và AMI; cho EBS volume | Phải có rule **trước** khi xoá mới cứu được | [5.2 §6.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#62-efs-fsx-ebs-và-recycle-bin) |

### 10.2 Ứng cứu và tự động hoá

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| **15 phút** | Mục tiêu phản hồi của AWS Security Incident Response | Đề cần người của AWS trực 24/7 và triage finding | [2.1 §4.4](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#44-dịch-vụ-aws-security-incident-response) |
| 7 ngày mặc định, tối đa 30 | Thời gian chờ của `aws:approve` | Không ai duyệt thì runbook dừng; đặt timeout ngắn cho containment | [2.1 §2.5](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#25-bước-duyệt-tay-trong-automation) |
| 24.000 ký tự | Output Run Command hiện trong console | Bằng chứng dài: gửi output sang S3 hoặc CloudWatch Logs | [2.2 §1.2](../D2-incident-response/2.2-phan-ung-su-co.md#12-ram-và-trạng-thái-đang-chạy) |
| 1 phút–3 ngày | Thời hạn zonal shift | Gia hạn được; không phải failover vĩnh viễn | [2.1 §8](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#8-application-recovery-controller) |
| 7 ngày | Patch baseline mặc định tự duyệt bản vá sau khi phát hành | Cần vá sớm hơn: dùng baseline riêng. Ubuntu và Debian duyệt ngay | [3.2 §6.1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#61-patch-baseline) |
| **30 phút** | Thời gian chạy tối đa của Lambda on-demand. Lambda Managed Instances gọi bất đồng bộ: 90 phút | Trước 19/11/2026 là 15 phút; đề cũ dùng số này để loại Lambda. Việc dài: Step Functions, Fargate | [Lambda quotas](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html) · [2.1 §2.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#21-chọn-công-cụ) |

### 10.3 Config, Firewall Manager, RAM

| Con số | Là của cái gì | Hệ quả khi làm bài | Nguồn |
|---|---|---|---|
| 30–2.557 ngày | AWS Config giữ configuration item | Khoảng 7 năm. Rút ngắn được để giảm dữ liệu | [6.3 §1.1](../D6-governance/6.3-danh-gia-tuan-thu.md#11-recorder-và-delivery-channel) |
| ⭐ **1.000** | Config rule mỗi Region mỗi tài khoản, không tăng | Rule do Security Hub CSPM tạo không tính vào số này | [6.3 §1.3](../D6-governance/6.3-danh-gia-tuan-thu.md#13-các-loại-rule) |
| 50 pack, 130 rule mỗi pack | Conformance pack | Chia pack theo chuẩn | [6.3 §1.5](../D6-governance/6.3-danh-gia-tuan-thu.md#15-conformance-pack) |
| 1, 3, 6, 12, 24 giờ | Chu kỳ rule định kỳ | Cần nhanh hơn: rule theo thay đổi cấu hình | [6.3 §1.3](../D6-governance/6.3-danh-gia-tuan-thu.md#13-các-loại-rule) |
| **5** lần mặc định (1–25) | Remediation tự động thử lại | Hết lượt thì vào trạng thái exception, ngừng tự sửa | [6.3 §2.1](../D6-governance/6.3-danh-gia-tuan-thu.md#21-cơ-chế) |
| 6 | Tag trong một rule `required-tags` | Nhiều hơn: thêm rule hoặc dùng tag policy | [6.2 §5.4](../D6-governance/6.2-trien-khai-an-toan.md#54-phát-hiện-nhóm-và-phân-bổ-chi-phí) |
| 12 tháng | Backfill cost allocation tag | Tag kích hoạt muộn vẫn cứu được chi phí cũ, nếu tài nguyên đã có tag lúc đó | [6.2 §5.4](../D6-governance/6.2-trien-khai-an-toan.md#54-phát-hiện-nhóm-và-phân-bổ-chi-phí) |
| 10 | Firewall Manager administrator | Gồm cả default administrator | [6.2 §6.2](../D6-governance/6.2-trien-khai-an-toan.md#62-điều-kiện-bắt-buộc) |
| 12 giờ | Lời mời AWS RAM ra ngoài tổ chức | Subnet, transit gateway, Resolver rule: 7 ngày. Trong tổ chức đã bật sharing thì không cần lời mời | [6.2 §7.1](../D6-governance/6.2-trien-khai-an-toan.md#71-cơ-chế) |
| Mặc định **true** | `allowExternalPrincipals` của RAM | Phải tự tắt hoặc chặn bằng SCP | [6.2 §7.5](../D6-governance/6.2-trien-khai-an-toan.md#75-chặn-chia-sẻ-ra-ngoài-tổ-chức) |

---

## 11. Số đã đổi so với tài liệu cũ

Đề có thể chưa cập nhật. Phương án chỉ có số cũ thì hiểu đề viết trước khi đổi; có cả hai số thì chọn số hiện hành. Khi thiết kế thật, dùng cột "hiện hành".

### 11.1 Con số

| Nội dung | Tài liệu và đề cũ | Hiện hành | Nguồn |
|---|---|---|---|
| SCP: kích thước, số lượng mỗi điểm gắn | 5.120 ký tự, 5 | **10.240 ký tự, 10** | [6.1 §3.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#32-kích-thước-và-số-lượng) |
| Chứng chỉ public của ACM | 13 tháng (395 ngày) | **198 ngày**; loại ACME 45 ngày | [5.3 §8.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#81-các-loại-chứng-chỉ-trong-acm) |
| Tự động xoay KMS key | Cố định mỗi năm | **90–2.560 ngày**, mặc định 365 | [5.3 §3.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#31-xoay-khoá) |
| Xoay key material tự nhập | Chỉ làm tay bằng key mới | On-demand rotation dùng được cho key đối xứng `EXTERNAL` | [5.3 §4.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#43-xoay-key-material-tự-nhập) |
| Lambda timeout | 15 phút | **30 phút** | [Lambda quotas](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html) |
| Điều kiện bật Detective | GuardDuty đã chạy 48 giờ | **Bỏ điều kiện này** từ 02/02/2024; không cần dùng GuardDuty | [1.1 §5.3](../D1-detection/1.1-giam-sat-canh-bao.md#53-detective) |
| Inspector quét lại image ECR | 14/14 ngày (bật 16/5/2024–14/10/2026) | **7/7 ngày** cho tài khoản bật từ 15/10/2026 | [3.2 §4.3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#43-ecr-và-lambda-khi-nào-inspector-ngừng-quét) |
| Cú pháp SCP | Allow chỉ nhận `Resource: "*"`, không có Condition | Đầy đủ ngôn ngữ IAM từ 9/2025, trừ `Principal` | [6.1 §4.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#41-trước-khi-gắn) |

### 11.2 Giá trị mặc định

| Nội dung | Trước | Nay | Nguồn |
|---|---|---|---|
| Object S3 mới | Không mã hoá nếu không cấu hình | SSE-S3 từ 05/01/2023 | [5.2 §2.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#21-bốn-kiểu-server-side-encryption) |
| SSE-C trên bucket mới | Dùng được | Tắt sẵn từ 4/2026, có ngoại lệ | [2.2 §5.6](../D2-incident-response/2.2-phan-ung-su-co.md#56-ransomware-trên-s3-và-sse-c) |
| `require_ssl` của Redshift | Tắt | Bật từ 10/01/2025 cho parameter group mặc định mới | [5.1 §4.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#41-tham-số-theo-engine) |
| SCP chặn rời tổ chức và đóng tài khoản | Tự viết | Có sẵn nếu tạo tổ chức bằng console sau 10/7/2026 | [6.1 §1.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#11-những-việc-làm-ngay-sau-khi-tạo-tổ-chức) |

### 11.3 Dịch vụ, tính năng đã đóng hoặc đổi hướng

| Đề có thể nhắc | Tình trạng | Thiết kế mới | Nguồn |
|---|---|---|---|
| CloudTrail Lake | Không nhận khách mới từ 31/5/2026 | CloudWatch, Athena trên S3, Security Lake | [1.2 §2.8](../D1-detection/1.2-logging.md#28-cloudtrail-lake-đã-đóng-với-khách-mới) |
| Incident Manager | Không nhận khách mới từ 7/11/2025 | OpsCenter, công cụ trực ca ngoài | [2.1 §2.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#21-chọn-công-cụ) |
| Audit Manager | Không nhận khách mới từ 30/4/2026 | Config conformance pack | [6.3 §6.2](../D6-governance/6.3-danh-gia-tuan-thu.md#62-aws-audit-manager) |
| SNS message data protection | Không nhận khách mới từ 30/4/2026 | Lambda kết hợp Bedrock Guardrails | [5.3 §7.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#72-sns-message-data-protection) |
| S3 Object Lambda | Chỉ khách cũ từ 7/11/2025 | Che dữ liệu ở lớp ứng dụng | [5.3 §7.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#73-chọn-công-cụ-theo-nơi-chứa-dữ-liệu) |
| Security Hub CSPM central configuration | Cách cũ | Security Hub CSPM policy trong Organizations | [6.1 §7.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#74-security-hub-cspm-ba-cách-cấu-hình) |
| Shield Advanced tự chặn L7 | Khách mới phải hỏi Support từ 26/3/2026 | Anti-DDoS managed rule group | [3.1 §6.3](../D3-infrastructure-security/3.1-bao-mat-edge.md#63-chống-http-flood-cơ-chế-cũ-và-mới) |
| WAF Classic | Hết hỗ trợ 30/9/2025 | AWS WAF (v2) | [3.1 §2.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#21-web-acl-gắn-vào-đâu) |
| Inspector Classic | Ngừng 20/5/2026 | Amazon Inspector | [3.2 §4.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#44-quản-lý-finding) |
| App Mesh | Ngừng 30/9/2026 | Xem lựa chọn trong file task | [5.1 §7.5](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#75-amazon-eks-và-ecs) |
| ARC readiness check | Không nhận khách mới | Region switch | [2.1 §8](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#8-application-recovery-controller) |
| Glacier vault | Không nhận khách mới | S3 Object Lock | [5.2 §5.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#52-glacier-vault-lock) |
| Control Tower báo drift qua SNS | Landing zone 3.x | Landing zone 4.0 báo qua EventBridge | [6.1 §2.6](../D6-governance/6.1-quan-ly-da-tai-khoan.md#26-landing-zone-40-thay-đổi-gì) |

---

## 12. Cặp số dễ lẫn

| Dễ lẫn | Phân biệt |
|---|---|
| 7–30 ngày của KMS và của Secrets Manager | KMS key trong lúc chờ **không dùng được** và huỷ lịch bằng `CancelKeyDeletion`. Secret cứu bằng `RestoreSecret`. Secret có tuỳ chọn xoá ngay, KMS không có |
| 24 giờ của Glacier và 3 ngày của AWS Backup | Glacier: phải **complete** trong 24 giờ, không thì mất khoá. AWS Backup: để yên hết grace time thì **tự khoá** |
| 1 giờ của AssumeRole và của role chaining | Mặc định 1 giờ thì nâng được. Trần 1 giờ của chaining thì không |
| 90 ngày của Event history, của GuardDuty và của policy generation | Ba dịch vụ khác nhau, cùng một hệ quả: cần lâu hơn thì phải lưu ra S3 từ trước |
| 5 phút của CloudTrail và 6 giờ của GuardDuty | Một bên là độ trễ giao file; một bên là chu kỳ báo finding **lặp lại** |
| 1.500 và 5.000 WCU | Mức phí Shield Advanced bao sẵn và trần kỹ thuật của web ACL |
| 8 KB và 16 KB body | ALB và CloudFront/API Gateway. Cả hai tăng được tới 64 KB |
| 6.144 và 10.240 ký tự | Một customer managed policy và tổng inline của một role. SCP cũng 10.240 |
| 15 phút của AssumeRoot và của SIR | Độ dài phiên và mục tiêu phản hồi |

---

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
