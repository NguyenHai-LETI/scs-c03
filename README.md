# AWS Certified Security - Specialty (SCS-C03): tài liệu ôn thi tiếng Việt

Dành cho người đã nắm kiến thức mức SAP-C03. Bộ này đi sâu vào cấu hình, đọc policy và xử lý lỗi, phủ đủ 16 task và 70 skill của exam guide.

**Bắt đầu ở đây: [Tổng quan kỳ thi và lộ trình học](00-tong-quan-scs-c03.md)**

**Đề thi:** 65 câu (50 tính điểm), 170 phút, đỗ 750/1000. Ngoài câu một và nhiều đáp án còn có câu sắp thứ tự và ghép cặp.

## Tài liệu theo domain

| Domain | Trọng số | Task |
|---|---|---|
| [D1. Detection](D1-detection/00-tong-quan-domain.md) | 16% | [1.1 — Giám sát và cảnh báo cho tài khoản và tổ chức](D1-detection/1.1-giam-sat-canh-bao.md)<br>[1.2 — Thiết kế và triển khai giải pháp ghi log](D1-detection/1.2-logging.md)<br>[1.3 — Xử lý lỗi giám sát, ghi log và cảnh báo](D1-detection/1.3-xu-ly-loi-giam-sat.md) |
| [D2. Incident Response](D2-incident-response/00-tong-quan-domain.md) | 14% | [2.1 — Kế hoạch ứng cứu: chuẩn bị, kiểm thử và tự động khắc phục](D2-incident-response/2.1-ke-hoach-ung-cuu.md)<br>[2.2 — Phản ứng khi có sự cố bảo mật](D2-incident-response/2.2-phan-ung-su-co.md) |
| [D3. Infrastructure Security](D3-infrastructure-security/00-tong-quan-domain.md) | 18% | [3.1 — Bảo mật dịch vụ edge: thiết kế, triển khai và xử lý lỗi](D3-infrastructure-security/3.1-bao-mat-edge.md)<br>[3.2 — Bảo mật compute và ứng dụng GenAI](D3-infrastructure-security/3.2-bao-mat-compute-genai.md)<br>[3.3 — Bảo mật mạng: thiết kế, phân đoạn và xử lý lỗi](D3-infrastructure-security/3.3-bao-mat-mang.md) |
| [D4. Identity and Access Management](D4-iam/00-tong-quan-domain.md) | 20% | [4.1 — Xác thực: thiết kế, triển khai và xử lý lỗi](D4-iam/4.1-xac-thuc.md)<br>[4.2 — Phân quyền: thiết kế, triển khai và xử lý lỗi](D4-iam/4.2-phan-quyen.md) |
| [D5. Data Protection](D5-data-protection/00-tong-quan-domain.md) | 18% | [5.1 — Mã hoá đường truyền: thiết kế, bắt buộc và xử lý lỗi](D5-data-protection/5.1-ma-hoa-duong-truyen.md)<br>[5.2 — Dữ liệu lưu trữ: mã hoá, toàn vẹn, vòng đời và backup](D5-data-protection/5.2-ma-hoa-luu-tru-backup.md)<br>[5.3 — Bảo vệ secret, khoá mã hoá và chứng chỉ](D5-data-protection/5.3-secrets-khoa-chung-chi.md) |
| [D6. Security Foundations and Governance](D6-governance/00-tong-quan-domain.md) | 14% | [6.1 — Quản lý tập trung nhiều tài khoản AWS](D6-governance/6.1-quan-ly-da-tai-khoan.md)<br>[6.2 — Triển khai tài nguyên an toàn và nhất quán](D6-governance/6.2-trien-khai-an-toan.md)<br>[6.3 — Đánh giá mức tuân thủ của tài nguyên AWS](D6-governance/6.3-danh-gia-tuan-thu.md) |

## Tổng hợp để ôn nhanh

| File | Dùng khi |
|---|---|
| [X1. So sánh dịch vụ](X-tong-hop/X1-so-sanh-dich-vu.md) | Phân vân giữa hai dịch vụ gần giống nhau |
| [X2. Từ khoá đề](X-tong-hop/X2-tu-khoa-de.md) | Luyện phản xạ từ câu chữ tới đáp án, và xem đáp án cũ nào đã đổi |
| [X3. Số liệu và giới hạn](X-tong-hop/X3-so-lieu-gioi-han.md) | Học thuộc các con số có ⭐ |
| [X4. Đọc policy](X-tong-hop/X4-doc-policy.md) | Luyện đọc policy IAM, KMS, S3, SCP, RCP |
| [X5. Runbook thứ tự bước](X-tong-hop/X5-runbook-thu-tu-buoc.md) | Luyện dạng câu sắp thứ tự và ghép cặp |

## Lab

Chạy bằng AWS CLI trong **tài khoản thử riêng**. Các bài đã đối chiếu với docs nhưng **chưa chạy thử trên AWS thật**. Một số bước có tính phí, làm xong nhớ chạy phần dọn dẹp.

| Lab | Task |
|---|---|
| [Lab 01 — IAM: đoán, thử và giải thích kết quả đánh giá policy](labs/L01-iam-danh-gia-policy.md) | 4.2 |
| [Lab 02 — KMS: key policy, grant, encryption context và ViaService](labs/L02-kms-key-policy-grant.md) | 5.3 |
| [Lab 03 — S3: bắt buộc TLS, đúng KMS key và Object Lock](labs/L03-s3-tls-sse-object-lock.md) | 5.1, 5.2 |
| [Lab 04 — CloudTrail: từ một API call tới cảnh báo và truy vấn](labs/L04-cloudtrail-canh-bao-truy-van.md) | 1.1, 1.2 |
| [Lab 05 — GuardDuty: đưa finding tới người trực, và biết khi nó không tới](labs/L05-guardduty-eventbridge.md) | 1.1, 1.3, 2.2 |
| [Lab 06 — Cô lập EC2 bị chiếm và thu bằng chứng](labs/L06-co-lap-ec2-thu-bang-chung.md) | 2.1, 2.2 |
| [Lab 07 — CloudFront, S3 OAC và AWS WAF: tìm xem 403 từ đâu](labs/L07-cloudfront-waf-oac.md) | 3.1 |
| [Lab 08 — Session Manager, IMDSv2 và đọc VPC Flow Logs](labs/L08-session-manager-imdsv2.md) | 3.2, 3.3 |
| [Lab 09 — Secrets Manager: xoay secret bằng Lambda, làm kẹt rồi gỡ](labs/L09-secrets-manager-rotation.md) | 5.3 |
| [Lab 10 — AWS Config tự đóng cổng 22, CloudFormation Guard chặn từ CI](labs/L10-config-remediation-guard.md) | 6.2, 6.3 |

## Nguồn và quy ước

- Exam guide gốc: [raw/exam-guide/scs-c03-exam-guide.md](raw/exam-guide/scs-c03-exam-guide.md) · [khác gì C02](raw/exam-guide/c02-vs-c03.md)
- Quy ước viết và nguồn: [STYLE.md](STYLE.md) · Nhật ký và điểm chưa kiểm được: [.orchestration/status.md](.orchestration/status.md) · Kiểm tra: `node .orchestration/audit.mjs`
- Bộ SAP-C03 đi trước: [sap-c03](https://github.com/NguyenHai-LETI/sap-c03)

Nội dung đối chiếu với docs AWS tháng 12/2026. Tài liệu cá nhân, không liên kết với AWS.
