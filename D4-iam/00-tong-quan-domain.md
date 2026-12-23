# 🔐 Tổng quan Domain 4 — Identity and Access Management (20%)

> 2 task, 8 skill · khoảng 10 trên 50 câu tính điểm (suy từ trọng số, AWS không công bố số câu) · [Tổng quan kỳ thi](../00-tong-quan-scs-c03.md)

Domain nặng nhất và là nền của năm domain còn lại. Học trước.

## 1. Domain này kiểm gì

1. **Bạn là ai?** Người, ứng dụng, máy lấy credentials tạm bằng cách nào, và đăng nhập hỏng ở đoạn nào ([4.1](../D4-iam/4.1-xac-thuc.md)).
2. **Bạn được làm gì?** Đọc nhiều lớp policy, tính quyền thực tế, tìm lớp đã chặn, siết quyền thừa ([4.2](../D4-iam/4.2-phan-quyen.md)).

SAP hỏi chọn Identity Center hay Cognito. SCS đưa trust policy, condition, thông báo `AccessDenied` và hỏi dòng nào sai.

## 2. Bản đồ task → skill → file

| Task | Skill | Nội dung | Đọc ở |
|---|---|---|---|
| 4.1 | 4.1.1 | Identity Center, federation, Cognito, MFA, Directory Service | [4.1 §1](../D4-iam/4.1-xac-thuc.md#1-chọn-cách-xác-thực), [4.1 §2](../D4-iam/4.1-xac-thuc.md#2-iam-identity-center), [4.1 §3](../D4-iam/4.1-xac-thuc.md#3-federation-thẳng-vào-iam), [4.1 §4](../D4-iam/4.1-xac-thuc.md#4-amazon-cognito), [4.1 §5](../D4-iam/4.1-xac-thuc.md#5-mfa), [4.1 §9](../D4-iam/4.1-xac-thuc.md#9-aws-directory-service) |
| 4.1 | 4.1.2 | STS, credentials cho workload, presigned URL | [4.1 §6](../D4-iam/4.1-xac-thuc.md#6-aws-sts), [4.1 §7](../D4-iam/4.1-xac-thuc.md#7-credentials-cho-workload), [4.1 §8](../D4-iam/4.1-xac-thuc.md#8-s3-presigned-url) |
| 4.1 | 4.1.3 | Xử lý lỗi xác thực | [4.1 §10](../D4-iam/4.1-xac-thuc.md#10-xử-lý-lỗi-xác-thực), [4.1 Tình huống](../D4-iam/4.1-xac-thuc.md#tình-huống-xử-lý-lỗi) |
| 4.2 | 4.2.1 | Trust policy, khác tài khoản, Roles Anywhere, Verified Permissions | [4.2 §2](../D4-iam/4.2-phan-quyen.md#2-trust-policy-và-truy-cập-khác-tài-khoản), [4.2 §3](../D4-iam/4.2-phan-quyen.md#3-quyền-cho-workload-ngoài-aws-và-cho-ứng-dụng) |
| 4.2 | 4.2.2 | RBAC và ABAC | [4.2 §4](../D4-iam/4.2-phan-quyen.md#4-rbac-và-abac) |
| 4.2 | 4.2.3 | Quyền tối thiểu, boundary, session policy, condition | [4.2 §1](../D4-iam/4.2-phan-quyen.md#1-cách-aws-ra-quyết-định-cho-phép-hay-từ-chối), [4.2 §5](../D4-iam/4.2-phan-quyen.md#5-viết-policy-theo-quyền-tối-thiểu), [4.2 §6](../D4-iam/4.2-phan-quyen.md#6-condition-những-chỗ-hay-đọc-sai) |
| 4.2 | 4.2.4 | Phân tích lỗi phân quyền | [4.2 §7](../D4-iam/4.2-phan-quyen.md#7-phân-tích-lỗi-phân-quyền) |
| 4.2 | 4.2.5 | Tìm và sửa quyền ngoài ý muốn | [4.2 §8](../D4-iam/4.2-phan-quyen.md#8-tìm-và-sửa-quyền-ngoài-ý-muốn) |

Domain này không có skill nào mới ở C03, nhưng trọng số tăng từ 16% lên 20% ([so sánh C02 và C03](../raw/exam-guide/c02-vs-c03.md)).

## 3. Dịch vụ nối với nhau thế nào

```mermaid
flowchart LR
  subgraph WHO["Xác thực"]
    H["Nhân viên"] --> IDC["Identity Center"]
    A["Khách hàng ứng dụng"] --> COG["Cognito"]
    M["Máy ngoài AWS"] --> RA["Roles Anywhere hoặc OIDC"]
    W["EC2, ECS, EKS, Lambda"] --> R["Role gắn vào compute"]
  end
  IDC --> STS["Phiên role, credentials tạm"]
  COG -->|"identity pool"| STS
  RA --> STS
  R --> STS
  STS --> D{"Đánh giá policy"}
  G["Cấp quyền: identity policy, resource policy"] --> D
  C["Đặt trần: SCP, RCP, boundary, session policy"] --> D
  D -->|"cho phép"| OK["API AWS"]
  D -->|"từ chối"| AD["AccessDenied: đọc loại policy được nêu"]
  COG -->|"JWT của user pool"| APP["Ứng dụng, Verified Permissions"]
  AN["Access Analyzer"] -.->|"tìm quyền thừa"| G
```

## 4. Ý cốt lõi phải nhớ

1. **Hai loại policy cấp quyền chính:** identity-based và resource-based. ACL kiểu cũ (chỉ cấp cho tài khoản khác) và KMS grant cũng cấp quyền. SCP, RCP, permissions boundary, session policy và VPC endpoint policy chỉ đặt trần. Explicit deny ở lớp nào cũng thắng. ([4.2 §1.1](../D4-iam/4.2-phan-quyen.md#11-các-loại-policy))
2. **Cùng tài khoản: một bên Allow là đủ. Khác tài khoản: cả hai bên.** Cả hai trường hợp vẫn phải lọt qua các trần và không có explicit deny. ([4.2 §1.2](../D4-iam/4.2-phan-quyen.md#12-cùng-tài-khoản-hợp-hai-nguồn-cấp-rồi-giao-với-các-trần), [4.2 §1.4](../D4-iam/4.2-phan-quyen.md#14-khác-tài-khoản-cả-hai-bên-phải-cho-phép))
3. **KMS key policy và role trust policy là ngoại lệ** của luật cùng tài khoản. ([4.2 §1.5](../D4-iam/4.2-phan-quyen.md#15-hai-ngoại-lệ-kms-key-policy-và-role-trust-policy))
4. **Boundary không chặn được mọi thứ.** Resource policy cùng tài khoản nêu thẳng IAM user hoặc role session có thể đi vòng; cần chắc thì viết Deny. ([4.2 §1.3](../D4-iam/4.2-phan-quyen.md#13-resource-policy-có-thể-vượt-qua-boundary-và-session-policy))
5. **Luôn hỏi "key vắng mặt thì sao?".** Toán tử phủ định trả về đúng khi thiếu key, nên Deny theo `aws:SourceIp` chặn luôn request qua VPC endpoint. ([4.2 §6.2](../D4-iam/4.2-phan-quyen.md#62-khi-key-không-có-trong-request), [4.2 §6.4](../D4-iam/4.2-phan-quyen.md#64-awssourceip-vpc-endpoint-và-dịch-vụ-gọi-thay))
6. **`ForAllValues` trong Allow không chặt.** Request không có key vẫn khớp; thêm `Null`. ([4.2 §6.3](../D4-iam/4.2-phan-quyen.md#63-forallvalues-và-foranyvalue))
7. **Confused deputy có hai lời giải.** Bên thứ ba: `sts:ExternalId`. Dịch vụ AWS: `aws:SourceArn` và các key cùng nhóm. ([4.2 §2.2](../D4-iam/4.2-phan-quyen.md#22-bên-thứ-ba-stsexternalid), [4.2 §2.3](../D4-iam/4.2-phan-quyen.md#23-dịch-vụ-aws-gọi-vào-resource-awssourcearn-và-các-key-cùng-nhóm))
8. **Role chaining tối đa 1 giờ**, dù role cho phép dài hơn. ([4.2 §2.4](../D4-iam/4.2-phan-quyen.md#24-role-chaining))
9. **Đọc phần cuối của AccessDenied.** Nó nêu loại policy đã chặn; sửa đúng lớp đó. ([4.2 §7.1](../D4-iam/4.2-phan-quyen.md#71-đọc-thông-báo-accessdenied))
10. **SAML lo đăng nhập, SCIM lo tạo và gỡ user.** ([4.1 §2.3](../D4-iam/4.1-xac-thuc.md#23-external-idp-saml-và-scim))
11. **User pool xác thực và trả JWT. Identity pool đổi token lấy credentials AWS.** ([4.1 §4.1](../D4-iam/4.1-xac-thuc.md#41-token), [4.1 §4.4](../D4-iam/4.1-xac-thuc.md#44-identity-pool-và-chọn-role))
12. **Credentials tạm có hiệu lực tới khi hết hạn; muốn cắt sớm thì phải Deny.** Khoá user không cắt phiên role đang mở; presigned URL chết theo credentials đã ký nó. ([4.1 §2.7](../D4-iam/4.1-xac-thuc.md#27-thu-hồi-truy-cập-khi-một-người-nghỉ-việc), [4.1 §8.1](../D4-iam/4.1-xac-thuc.md#81-thời-hạn-thật))

## 5. Cặp dễ lẫn

| Cặp | Câu hỏi để tách | So sánh đầy đủ |
|---|---|---|
| Identity policy, resource policy, boundary, SCP, RCP, session policy | Cấp hay giới hạn, gắn vào đâu? | [X1 §17](../X-tong-hop/X1-so-sanh-dich-vu.md#17-các-loại-policy) |
| `ExternalId`, `SourceArn`, `PrincipalOrgID` và các key gần giống | Người gọi là ai? | [X1 §18](../X-tong-hop/X1-so-sanh-dich-vu.md#18-ba-condition-chống-confused-deputy) |
| Identity Center, IAM federation, Cognito, Roles Anywhere | Nhân viên, khách hàng hay máy? | [X1 §19](../X-tong-hop/X1-so-sanh-dich-vu.md#19-identity-center-iam-federation-cognito-roles-anywhere) |
| Managed Microsoft AD, AD Connector, Simple AD | AD nằm ở đâu? | [X1 §20](../X-tong-hop/X1-so-sanh-dich-vu.md#20-ba-loại-directory-service) |
| Pod Identity, IRSA, task role, execution role | Nền tảng nào, ai dùng quyền? | [X1 §21](../X-tong-hop/X1-so-sanh-dich-vu.md#21-role-cho-container) |
| External, internal, unused access; Policy Simulator | Tìm người lạ, người trong nhà, quyền thừa hay thử trước? | [X1 §22](../X-tong-hop/X1-so-sanh-dich-vu.md#22-ba-analyzer-của-iam-access-analyzer-và-policy-simulator) |

**Dấu hiệu trong đề → hướng nghĩ:**

| Đề nói | Nghĩ tới |
|---|---|
| "delegate role creation" mà không leo thang | Permissions boundary ([4.2 §5.1](../D4-iam/4.2-phan-quyen.md#51-permissions-boundary-cho-đội-khác-tự-tạo-role-mà-không-leo-thang)) |
| "third-party vendor" cần vào tài khoản | External ID ([4.2 §2.2](../D4-iam/4.2-phan-quyen.md#22-bên-thứ-ba-stsexternalid)) |
| "scale permissions without new policies" | ABAC ([4.2 §4](../D4-iam/4.2-phan-quyen.md#4-rbac-và-abac)) |
| "shared with an external entity" | Access Analyzer ([4.2 §8.1](../D4-iam/4.2-phan-quyen.md#81-iam-access-analyzer)) |
| "existing sessions must stop now" | Thu hồi phiên bằng Deny ([4.2 §8.2](../D4-iam/4.2-phan-quyen.md#82-thu-hồi-phiên-đang-sống)) |

Đầy đủ: [X2 Domain 4](../X-tong-hop/X2-tu-khoa-de.md#5-domain-4--identity-and-access-management-20). Luyện đọc policy: [X4: các policy để đọc](../X-tong-hop/X4-doc-policy.md#4-mười-bốn-policy-để-đọc) và [X4: đọc AccessDenied](../X-tong-hop/X4-doc-policy.md#5-đọc-thông-báo-accessdenied).

## 6. Liên hệ với domain khác

| Domain | Chỗ nối |
|---|---|
| [D1](../D1-detection/00-tong-quan-domain.md) | CloudTrail là nơi tìm event đăng nhập và event bị từ chối ([4.1 §10.5](../D4-iam/4.1-xac-thuc.md#105-tìm-event-ở-đâu), [1.2 §7.3](../D1-detection/1.2-logging.md#73-truy-vấn-assumerole-từ-tài-khoản-lạ)) |
| [D2](../D2-incident-response/00-tong-quan-domain.md) | Thu hồi phiên, access key lộ, chỗ bám lại ([2.2 §5.3](../D2-incident-response/2.2-phan-ung-su-co.md#53-access-key-dài-hạn-bị-lộ), [2.2 §5.4](../D2-incident-response/2.2-phan-ung-su-co.md#54-phiên-của-role-hoặc-người-dùng-sso-bị-lộ)) |
| [D3](../D3-infrastructure-security/00-tong-quan-domain.md) | Role cho compute, chặn container lấy credentials của host ([3.2 §3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#3-role-cho-workload)) |
| [D5](../D5-data-protection/00-tong-quan-domain.md) | Key policy, grant, bucket policy theo endpoint ([5.3 §2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#2-kms-quyền-dùng-khoá), [5.1 §5.4](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#54-chỉ-nhận-request-từ-endpoint-của-mình)) |
| [D6](../D6-governance/00-tong-quan-domain.md) | SCP, RCP, data perimeter, root tập trung ([6.1 §4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#4-scp-cho-bảo-mật), [6.1 §5](../D6-governance/6.1-quan-ly-da-tai-khoan.md#5-rcp-và-data-perimeter), [6.1 §8](../D6-governance/6.1-quan-ly-da-tai-khoan.md#8-root-user-và-break-glass)) |

## 7. Lab liên quan

| Lab | Luyện được gì |
|---|---|
| [L01](../labs/L01-iam-danh-gia-policy.md) | Boundary là trần, implicit và explicit deny, key vắng mặt, kiểm policy trước khi áp (4.2.3, 4.2.4, 4.2.5) |
| [L02](../labs/L02-kms-key-policy-grant.md) | Key policy, grant, `kms:ViaService`: phân quyền có luật riêng (4.2.4) |
| [L06](../labs/L06-co-lap-ec2-thu-bang-chung.md) | Chặn credentials và thu hồi phiên của một role |

## 8. Thứ tự đọc đề xuất

1. [4.2 §1](../D4-iam/4.2-phan-quyen.md#1-cách-aws-ra-quyết-định-cho-phép-hay-từ-chối): thuộc luật đánh giá trước mọi thứ khác.
2. [4.2 §6](../D4-iam/4.2-phan-quyen.md#6-condition-những-chỗ-hay-đọc-sai) và [4.2 §7](../D4-iam/4.2-phan-quyen.md#7-phân-tích-lỗi-phân-quyền): condition và cách đọc lỗi. Làm [L01](../labs/L01-iam-danh-gia-policy.md) ngay sau đó.
3. [4.2 §2](../D4-iam/4.2-phan-quyen.md#2-trust-policy-và-truy-cập-khác-tài-khoản): trust policy, ExternalId, PassRole, chaining.
4. [4.1 §1](../D4-iam/4.1-xac-thuc.md#1-chọn-cách-xác-thực), [4.1 §2](../D4-iam/4.1-xac-thuc.md#2-iam-identity-center), [4.1 §3](../D4-iam/4.1-xac-thuc.md#3-federation-thẳng-vào-iam): nhân viên đi vào bằng cửa nào.
5. [4.1 §6](../D4-iam/4.1-xac-thuc.md#6-aws-sts), [4.1 §7](../D4-iam/4.1-xac-thuc.md#7-credentials-cho-workload), [4.1 §8](../D4-iam/4.1-xac-thuc.md#8-s3-presigned-url): credentials tạm.
6. [4.1 §4](../D4-iam/4.1-xac-thuc.md#4-amazon-cognito) và [4.1 §9](../D4-iam/4.1-xac-thuc.md#9-aws-directory-service): Cognito, Directory Service.
7. [4.2 §4](../D4-iam/4.2-phan-quyen.md#4-rbac-và-abac), [4.2 §5](../D4-iam/4.2-phan-quyen.md#5-viết-policy-theo-quyền-tối-thiểu), [4.2 §8](../D4-iam/4.2-phan-quyen.md#8-tìm-và-sửa-quyền-ngoài-ý-muốn): ABAC, ủy quyền bằng boundary, siết quyền.
8. Làm hết phần Tình huống của hai file, rồi tra [X2 Domain 4](../X-tong-hop/X2-tu-khoa-de.md#5-domain-4--identity-and-access-management-20) và [X3 phiên và token](../X-tong-hop/X3-so-lieu-gioi-han.md#1-phiên-token-và-credentials).

Đã vững SAP thì lướt phần chọn dịch vụ ở [4.1 §1](../D4-iam/4.1-xac-thuc.md#1-chọn-cách-xác-thực), dành thời gian cho [4.2 §6](../D4-iam/4.2-phan-quyen.md#6-condition-những-chỗ-hay-đọc-sai), [4.2 §7](../D4-iam/4.2-phan-quyen.md#7-phân-tích-lỗi-phân-quyền) và [4.1 §10](../D4-iam/4.1-xac-thuc.md#10-xử-lý-lỗi-xác-thực).

## 9. Tự kiểm nhanh

- Role có `AdministratorAccess` vẫn bị từ chối: kể những lớp có thể đã chặn và cách biết là lớp nào. ([4.2 TH4](../D4-iam/4.2-phan-quyen.md#tình-huống-4-có-administratoraccess-mà-vẫn-bị-từ-chối), [4.2 §7.1](../D4-iam/4.2-phan-quyen.md#71-đọc-thông-báo-accessdenied))
- Đọc được danh sách object nhưng không đọc được object ở tài khoản khác: nghi lớp nào ngoài S3? ([4.2 TH1](../D4-iam/4.2-phan-quyen.md#tình-huống-1-đọc-được-bucket-nhưng-không-đọc-được-object))
- Xoá rồi tạo lại role cùng tên, trust policy bên kia hỏng: vì sao? ([4.2 TH2](../D4-iam/4.2-phan-quyen.md#tình-huống-2-assumerole-hỏng-sau-khi-dựng-lại-role))
- Cho đội khác tự tạo role mà không leo thang: policy cần những phần nào? ([4.2 §5.1](../D4-iam/4.2-phan-quyen.md#51-permissions-boundary-cho-đội-khác-tự-tạo-role-mà-không-leo-thang))
- `Deny` với `Bool` và với `BoolIfExists` trên key MFA khác nhau ở người gọi nào? ([4.1 §5.2](../D4-iam/4.1-xac-thuc.md#52-hai-condition-key))
- Trust policy cho GitHub Actions thiếu `sub` thì nguy hiểm gì? ([4.1 §3.2](../D4-iam/4.1-xac-thuc.md#32-oidc-và-github-actions))
- Permission set gán được ở nơi này, hỏng ở nơi kia: kiểm gì trước? ([4.1 TH1](../D4-iam/4.1-xac-thuc.md#tình-huống-1-permission-set-gán-được-ở-40-tài-khoản-hỏng-ở-3))
- Presigned URL khai 7 ngày nhưng hỏng sớm: ai đã ký nó? ([4.1 TH4](../D4-iam/4.1-xac-thuc.md#tình-huống-4-presigned-url-khai-7-ngày-nhưng-hỏng-sau-vài-giờ))
- ABAC trở nên vô nghĩa khi người dùng có quyền gì? ([4.2 §4.2](../D4-iam/4.2-phan-quyen.md#42-bốn-condition-key-về-tag))
- Policy Simulator báo Allow: còn những lớp nào nó chưa xét? ([4.2 §7.4](../D4-iam/4.2-phan-quyen.md#74-iam-policy-simulator))

---

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
