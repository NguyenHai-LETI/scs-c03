# 🔒 Tổng quan Domain 5 — Data Protection (18%)

> 3 task, 12 skill · khoảng 9 trên 50 câu tính điểm (suy từ trọng số, AWS không công bố số câu) · [Tổng quan kỳ thi](../00-tong-quan-scs-c03.md)

Domain có nhiều skill mới nhất: 4 trong 7 skill mới của C03 nằm ở đây.

## 1. Domain này kiểm gì

1. **Dữ liệu đang đi:** mã hoá từng chặng, bắt buộc mã hoá, giữ đường riêng tư ([5.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md)).
2. **Dữ liệu đang nằm:** ai đọc được, ai xoá được, giữ bao lâu, mất thì lấy lại từ đâu ([5.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md)).
3. **Khoá, secret, chứng chỉ, dữ liệu lọt vào log:** ai được dùng, thay mới thế nào, ai chịu trách nhiệm khi mất ([5.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md)).

Bẫy chung của domain: phương án đúng cho **một câu hỏi khác**. Đề hỏi chống xoá mà phương án nói mã hoá; đề hỏi bắt buộc mà phương án chỉ đặt mặc định.

## 2. Bản đồ task → skill → file

| Task | Skill | Nội dung | Mới ở C03? | Đọc ở |
|---|---|---|---|---|
| 5.1 | 5.1.1 | Bắt buộc TLS: ELB, CloudFront, S3, database | | [5.1 §1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#1-tls-trên-load-balancer), [5.1 §2](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#2-tls-trên-cloudfront-và-api-gateway), [5.1 §3](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#3-bắt-buộc-tls-bằng-policy), [5.1 §4](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#4-tls-tới-database-và-cache) |
| 5.1 | 5.1.2 | Truy cập riêng tư: endpoint, PrivateLink, Client VPN, Verified Access | | [5.1 §5](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#5-truy-cập-riêng-tư-bằng-vpc-endpoint-và-privatelink), [5.1 §6](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#6-người-dùng-từ-xa-client-vpn-và-verified-access) |
| 5.1 | 5.1.3 | Mã hoá giữa các resource: Nitro, EMR, EKS, SageMaker AI | **Mới** | [5.1 §7](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#7-mã-hoá-giữa-các-resource) |
| 5.2 | 5.2.1 | Chọn nơi giữ khoá và kiểu mã hoá | | [5.2 §1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#1-chọn-nơi-giữ-khoá-và-nơi-mã-hoá), [5.2 §2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#2-mã-hoá-trong-s3), [5.2 §3](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#3-mã-hoá-ebs-rds-efs-dynamodb), [5.2 §4](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#4-chia-sẻ-snapshot-và-ami-đã-mã-hoá) |
| 5.2 | 5.2.2 | Toàn vẹn: Object Lock, Vault Lock, chữ ký số | | [5.2 §5](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#5-toàn-vẹn-và-bất-biến) |
| 5.2 | 5.2.3 | Vòng đời và thời hạn lưu giữ | | [5.2 §6](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#6-vòng-đời-và-thời-hạn-lưu-giữ) |
| 5.2 | 5.2.4 | Sao chép, backup, chống ransomware | | [5.2 §7](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#7-sao-chép-dữ-liệu), [5.2 §8](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#8-backup), [5.2 §9](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#9-chống-ransomware) |
| 5.3 | 5.3.1 | Quản lý và xoay secret | | [5.3 §1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#1-quản-lý-và-xoay-secret) |
| 5.3 | 5.3.2 | Key material tự nhập, external key store | | [5.3 §4](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#4-key-material-tự-nhập), [5.3 §5](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#5-custom-key-store-cloudhsm-và-xks) |
| 5.3 | 5.3.3 | Khoá tự nhập khác khoá AWS sinh ra sao | **Mới** | [5.3 §6](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#6-chọn-nguồn-key-material) |
| 5.3 | 5.3.4 | Che dữ liệu nhạy cảm | **Mới** | [5.3 §7](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#7-che-dữ-liệu-nhạy-cảm) |
| 5.3 | 5.3.5 | Khoá và chứng chỉ ở một hoặc nhiều Region | **Mới** | [5.3 §2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#2-kms-quyền-dùng-khoá), [5.3 §3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#3-kms-vòng-đời-khoá-và-nhiều-region), [5.3 §8](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#8-chứng-chỉ-acm-và-aws-private-ca) |

## 3. Dịch vụ nối với nhau thế nào

```mermaid
flowchart LR
  CL["Client"] -->|"TLS"| ED["CloudFront, ELB"]
  ACM["ACM"] --> ED
  PCA["AWS Private CA"] --> ACM
  ED -->|"TLS tới target"| APP["Ứng dụng"]
  APP -->|"GetSecretValue"| SM["Secrets Manager"]
  SM -->|"xoay mật khẩu"| DB["RDS, Aurora"]
  APP -->|"TLS bắt buộc"| DB
  APP -->|"VPC endpoint"| S3["S3"]
  KMS["AWS KMS"] --> SM
  KMS --> S3
  KMS --> DB
  HSM["CloudHSM, external key store"] -.->|"custom key store"| KMS
  S3 --> LOCK["Object Lock"]
  S3 --> BK["AWS Backup, Vault Lock"]
  DB --> BK
  BK -->|"copy khác tài khoản"| AG["Vault ở tài khoản khác"]
  APP -->|"log"| CWL["CloudWatch Logs, data protection policy"]
  MAC["Macie"] -.->|"tìm PII"| S3
```

KMS đứng giữa sơ đồ: mất quyền dùng key hoặc mất key thì secret, object, database và bản backup dùng key đó đều không đọc được.

## 4. Ý cốt lõi phải nhớ

1. **Mã hoá, bắt buộc, riêng tư là ba yêu cầu.** PrivateLink không biến HTTP thành HTTPS. ([5.1 Tổng quan](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#️-bức-tranh-tổng-quan), [5.1 §5.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#51-chọn-loại-endpoint))
2. **Bắt buộc nghĩa là request sai bị từ chối.** Với S3, dùng Deny khi `aws:SecureTransport` là `false`; Allow có điều kiện không đủ. Với RDS for PostgreSQL, đặt `rds.force_ssl` là `1`. ([5.1 §3.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#31-bucket-policy-từ-chối-http))
3. **Xét từng chặng.** ALB không kiểm chứng chỉ của target; CloudFront có kiểm chứng chỉ của origin. ([5.1 §1.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#11-chọn-chỗ-kết-thúc-tls), [5.1 §2.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#21-cloudfront-hai-chặng-hai-cấu-hình))
4. **Từ on-premises tới S3 bằng đường riêng tư qua VPC thì dùng interface endpoint.** Gateway endpoint không dùng được từ ngoài VPC. ([5.1 §5.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#51-chọn-loại-endpoint))
5. **Mã hoá không chống xoá, Object Lock không chống mất KMS key, replication không phải backup.** ([5.2 Tổng quan](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#️-bức-tranh-tổng-quan))
6. **Default encryption không ép đúng key.** Header trong request thắng; cần bucket policy. ([5.2 §2.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#22-mã-hoá-mặc-định-không-phải-là-bắt-buộc))
7. **Dữ liệu mã hoá bằng KMS mà chia sẻ khác tài khoản thì cần customer managed key.** Key policy của AWS managed key không sửa được. ([5.2 §1.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#11-ba-loại-kms-key), [5.2 §4.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#41-quy-trình-chuẩn))
8. **Chặn cả root thì dùng compliance; chưa biết giữ bao lâu thì dùng legal hold.** Backup Vault Lock thiếu `--changeable-for-days` chỉ là governance. ([5.2 §5.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#51-s3-object-lock), [5.2 §8.4](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#84-vault-lock))
9. **Xoay KMS key không mã hoá lại dữ liệu cũ.** Khoá tự nhập loại đối xứng xoay on-demand được, không có lịch tự động; loại bất đối xứng và HMAC phải xoay thủ công. ([5.3 §3.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#31-xoay-khoá), [5.3 §4.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#43-xoay-key-material-tự-nhập))
10. **Tự nhập khoá thì tự lo độ bền.** AWS vẫn giữ và dùng khoá đó; yêu cầu "khoá nằm ngoài AWS" là external key store. ([5.3 §6](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#6-chọn-nguồn-key-material))
11. **Secret khác tài khoản cần đủ ba chỗ:** resource policy của secret, key policy, identity policy của người gọi. ([5.3 §1.6](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#16-chia-sẻ-secret-khác-tài-khoản))
12. **Che khác mã hoá.** Data protection policy của CloudWatch Logs chỉ che log ghi sau khi bật; Macie tìm chứ không che. ([5.3 §7.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#71-cloudwatch-logs-data-protection-policy), [5.3 §7.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#73-chọn-công-cụ-theo-nơi-chứa-dữ-liệu))

## 5. Cặp dễ lẫn

| Cặp | Câu hỏi để tách | So sánh đầy đủ |
|---|---|---|
| Gateway endpoint và interface endpoint | Gọi từ đâu, tới dịch vụ nào? | [X1 §15](../X-tong-hop/X1-so-sanh-dich-vu.md#15-gateway-endpoint-và-interface-endpoint) |
| KMS, CloudHSM, CloudHSM key store, external key store | Khoá được phép nằm ở đâu? | [X1 §23](../X-tong-hop/X1-so-sanh-dich-vu.md#23-nguồn-khoá-kms-và-cloudhsm) |
| Disable, schedule deletion, xoá key material, xoay | Có quay lại được không? | [X1 §24](../X-tong-hop/X1-so-sanh-dich-vu.md#24-tắt-xoá-xoay-khoá) |
| SSE-S3, SSE-KMS, DSSE-KMS, SSE-C, client-side | Ai giữ khoá, có cần audit không? | [X1 §25](../X-tong-hop/X1-so-sanh-dich-vu.md#25-các-kiểu-mã-hoá-s3) |
| Secrets Manager và Parameter Store | Có cần tự động xoay không? | [X1 §26](../X-tong-hop/X1-so-sanh-dich-vu.md#26-secrets-manager-và-parameter-store) |
| ACM và AWS Private CA | Client công cộng hay nội bộ? | [X1 §27](../X-tong-hop/X1-so-sanh-dich-vu.md#27-acm-và-aws-private-ca) |
| Object Lock, Vault Lock, air-gapped vault, snapshot lock | Dữ liệu ở đâu, ai không được gỡ? | [X1 §28](../X-tong-hop/X1-so-sanh-dich-vu.md#28-các-cơ-chế-khoá-chống-xoá) |
| DLM, AWS Backup, replication | Lịch snapshot, quản tập trung hay sẵn sàng? | [X1 §29](../X-tong-hop/X1-so-sanh-dich-vu.md#29-dlm-aws-backup-và-replication) |
| Macie, data protection policy, Glue, Guardrails | Tìm hay che, dữ liệu ở đâu? | [X1 §30](../X-tong-hop/X1-so-sanh-dich-vu.md#30-tìm-và-che-dữ-liệu-nhạy-cảm) |

## 6. Liên hệ với domain khác

| Domain | Chỗ nối |
|---|---|
| [D1](../D1-detection/00-tong-quan-domain.md) | Trail và log group mã hoá cần key policy cho dịch vụ ghi log ([1.2 §2.3](../D1-detection/1.2-logging.md#23-mã-hoá-trail-bằng-kms), [1.3 §2.2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#22-đích-mã-hoá-bằng-kms)) |
| [D2](../D2-incident-response/00-tong-quan-domain.md) | Bằng chứng bất biến, chia sẻ snapshot, phục hồi sạch ([2.2 §1.6](../D2-incident-response/2.2-phan-ung-su-co.md#16-chuỗi-giữ-bằng-chứng), [2.2 §6](../D2-incident-response/2.2-phan-ung-su-co.md#6-phục-hồi-từ-bản-sao-lưu-sạch)) |
| [D3](../D3-infrastructure-security/00-tong-quan-domain.md) | OAC với SSE-KMS, MACsec và VPN, Guardrails che PII ([3.1 §4.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#41-oac-cho-s3), [3.3 §5.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#51-chọn-theo-yêu-cầu-mã-hoá), [3.2 §9.2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#92-bedrock-guardrails)) |
| [D4](../D4-iam/00-tong-quan-domain.md) | Key policy là ngoại lệ của luật đánh giá policy; condition khi key vắng mặt ([4.2 §1.5](../D4-iam/4.2-phan-quyen.md#15-hai-ngoại-lệ-kms-key-policy-và-role-trust-policy), [4.2 §6.2](../D4-iam/4.2-phan-quyen.md#62-khi-key-không-có-trong-request)) |
| [D6](../D6-governance/00-tong-quan-domain.md) | Backup policy, RCP ép TLS và data perimeter, chia sẻ CA qua RAM ([6.1 §6.5](../D6-governance/6.1-quan-ly-da-tai-khoan.md#65-các-loại-còn-lại), [6.1 §5](../D6-governance/6.1-quan-ly-da-tai-khoan.md#5-rcp-và-data-perimeter), [6.2 §7.4](../D6-governance/6.2-trien-khai-an-toan.md#74-tài-nguyên-hay-gặp-trong-đề)) |

## 7. Lab liên quan

| Lab | Luyện được gì |
|---|---|
| [L02](../labs/L02-kms-key-policy-grant.md) | Key policy tách vai, grant, encryption context, `kms:ViaService` (5.3.5) |
| [L03](../labs/L03-s3-tls-sse-object-lock.md) | Ép TLS, ép đúng KMS key, Object Lock governance (5.1.1, 5.2.1, 5.2.2, 5.2.3) |
| [L09](../labs/L09-secrets-manager-rotation.md) | Xoay secret bằng Lambda, làm kẹt rồi gỡ (5.3.1) |

## 8. Thứ tự đọc đề xuất

1. [5.3 §2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#2-kms-quyền-dùng-khoá) và [5.3 §3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#3-kms-vòng-đời-khoá-và-nhiều-region): KMS trước, vì mọi phần sau đều dựa vào nó. Làm [L02](../labs/L02-kms-key-policy-grant.md).
2. [5.2 §1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#1-chọn-nơi-giữ-khoá-và-nơi-mã-hoá) tới [5.2 §4](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#4-chia-sẻ-snapshot-và-ami-đã-mã-hoá): mã hoá lưu trữ và chia sẻ khác tài khoản.
3. [5.2 §5](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#5-toàn-vẹn-và-bất-biến), [5.2 §8](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#8-backup), [5.2 §9](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#9-chống-ransomware): bất biến, backup, ransomware. Làm [L03](../labs/L03-s3-tls-sse-object-lock.md).
4. [5.1 §1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#1-tls-trên-load-balancer), [5.1 §2](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#2-tls-trên-cloudfront-và-api-gateway), [5.1 §3](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#3-bắt-buộc-tls-bằng-policy), [5.1 §5](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#5-truy-cập-riêng-tư-bằng-vpc-endpoint-và-privatelink): TLS và endpoint.
5. [5.3 §1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#1-quản-lý-và-xoay-secret): secret. Làm [L09](../labs/L09-secrets-manager-rotation.md).
6. Bốn skill mới: [5.1 §7](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#7-mã-hoá-giữa-các-resource), [5.3 §6](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#6-chọn-nguồn-key-material), [5.3 §7](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#7-che-dữ-liệu-nhạy-cảm), [5.3 §8](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#8-chứng-chỉ-acm-và-aws-private-ca).
7. Chốt bằng [X2 Domain 5](../X-tong-hop/X2-tu-khoa-de.md#6-domain-5--data-protection-18), [X3 KMS](../X-tong-hop/X3-so-lieu-gioi-han.md#4-kms-và-cloudhsm) và [X5 khoá, secret, chứng chỉ](../X-tong-hop/X5-runbook-thu-tu-buoc.md#4-khoá-secret-chứng-chỉ).

## 9. Tự kiểm nhanh

- CloudFront trả 502 ngay sau khi chuyển origin sang HTTPS: kiểm tên nào với tên nào? ([5.1 TH1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#tình-huống-1-cloudfront-trả-502-sau-khi-chuyển-origin-sang-https))
- Khoá bucket theo VPC endpoint rồi mất log CloudTrail và console: câu Deny thiếu gì? ([5.1 TH3](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#tình-huống-3-khoá-bucket-theo-endpoint-xong-thì-mất-log-và-console))
- Nitro encryption cần những điều kiện nào, và đi qua load balancer thì sao? ([5.1 §7.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#71-nitro-encryption))
- Mã hoá giữa các container training của SageMaker AI cần mở gì ở security group? ([5.1 §7.4](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#74-sagemaker-ai))
- Copy backup sang tài khoản khác thất bại: kiểm key ở vault đích và ở nguồn ra sao? ([5.2 TH1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#tình-huống-1-copy-backup-sang-tài-khoản-khác-thất-bại))
- Tự chạy EC2 thì được, Auto Scaling thì instance chết ngay: ai thiếu quyền trên key? ([5.2 TH3](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#tình-huống-3-auto-scaling-không-khởi-chạy-được-instance))
- So khoá AWS sinh và khoá tự nhập về nguồn gốc, độ bền, hạn dùng, xoay. ([5.3 §6](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#6-chọn-nguồn-key-material))
- Rotation kẹt ở `AWSPENDING`: vì sao gỡ nhãn ngay có thể vẫn sai? ([5.3 TH2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#tình-huống-2-rotation-kẹt-ở-awspending))
- Multi-Region key: phần nào đồng bộ, phần nào phải sửa ở từng Region? ([5.3 §3.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#33-multi-region-key))
- Khi nào ACM **không** tự gia hạn chứng chỉ? ([5.3 §8.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#82-xác-minh-tên-miền-và-gia-hạn), [5.3 TH5](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#tình-huống-5-chứng-chỉ-acm-không-tự-gia-hạn))

---

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
