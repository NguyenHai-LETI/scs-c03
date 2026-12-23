# 🎯 Tổng quan kỳ thi AWS Certified Security - Specialty (SCS-C03)

> Điểm vào của cả bộ tài liệu: đề có hình dạng ra sao, 6 domain và 16 task nằm ở file nào, người đã có SAP-C03 cần học thêm gì, lộ trình, và cách làm bài trong 170 phút.
> Nguồn khung: [exam guide SCS-C03](raw/exam-guide/scs-c03-exam-guide.md), truy xuất 2026-12-23.

**Mục lục:** [1 Đề thi](#1-đề-thi) · [2 Bản đồ](#2-bản-đồ-6-domain-16-task) · [3 Từ SAP sang](#3-đã-có-sap-c03-học-thêm-gì-bỏ-qua-gì) · [4 Skill mới](#4-7-skill-mới-của-c03) · [5 Lộ trình](#5-lộ-trình-học) · [6 Labs, X](#6-dùng-labs-và-x-tong-hop) · [7 Làm bài](#7-chiến-lược-làm-bài) · [8 Ordering, matching](#8-câu-ordering-và-matching) · [9 Checklist](#9-checklist-trước-ngày-thi)

## 1. Đề thi

### 1.1 Thông số

| Hạng mục | Giá trị | Ghi chú |
|---|---|---|
| Số câu | **65** | **50** câu tính điểm, **15** câu không tính điểm và không được đánh dấu |
| Thời gian | **170 phút** | Khoảng 2,6 phút mỗi câu |
| Thang điểm | 100–1.000 | Điểm quy đổi (scaled) |
| Điểm đỗ | **750** | |
| Câu bỏ trống | Tính là sai | |
| Đoán sai | **Không bị trừ điểm** | Trả lời hết mọi câu |
| Ngôn ngữ | Không có tiếng Việt; có tiếng Anh, Nhật, Hàn, Bồ Đào Nha (Brazil), Trung giản thể, Tây Ban Nha (Mỹ Latinh) | Ba bản sau cùng ngừng sau 31/12/2026. Người không nói tiếng Anh bản ngữ thi bản tiếng Anh xin được thêm 30 phút ("ESL +30"), phải xin **trước** khi đăng ký thi ([chính sách](https://aws.amazon.com/certification/policies/before-testing/)) |
| Lệ phí | 300 USD | Theo trang chứng chỉ, chưa gồm chênh lệch tỷ giá |
| Hiệu lực chứng chỉ | 3 năm | |
| Áp dụng | Từ **2/12/2025** | C02 dùng tới 1/12/2025 |

Exam guide mô tả người dự thi mục tiêu là người có kinh nghiệm tương đương **3–5 năm** bảo mật giải pháp cloud.

### 1.2 Dạng câu

| Dạng | Hình thức | Khi nào được điểm |
|---|---|---|
| **Multiple choice** | 1 đúng, 3 sai | Chọn đúng |
| **Multiple response** | Từ 2 đáp án đúng, trong 5 lựa chọn trở lên | Xem ghi chú dưới bảng |
| **Ordering** | Danh sách 3–5 lựa chọn để hoàn thành một việc | Chọn đúng **và** xếp đúng thứ tự |
| **Matching** | Ghép danh sách lựa chọn với 3–7 mục | Ghép đúng **tất cả** các cặp |

- Exam guide nói đề có "một hoặc nhiều" dạng trên, nên không chắc đề của bạn có đủ bốn dạng.
- Trang giới thiệu chứng chỉ chỉ ghi multiple choice và multiple response. Hãy chuẩn bị theo exam guide, vì nó đầy đủ hơn.
- *(Exam guide SCS-C03 không nói rõ: câu multiple response chọn thiếu có được điểm một phần không. Hãy làm như thể phải đúng hết.)*

### 1.3 Cách tính điểm

- **Bù trừ (compensatory):** không cần đạt riêng từng domain, chỉ cần tổng điểm đạt.
- **Điểm quy đổi:** 750 trên 1.000 không có nghĩa là đúng 75% số câu. AWS không công bố số câu cần đúng.
- **Bảng kết quả theo phần** chỉ cho biết điểm mạnh, yếu ở mức chung; exam guide khuyên đọc thận trọng.
- **Câu lạ có thể là câu không tính điểm**, nhưng không có cách nào biết. Làm nghiêm túc rồi đi tiếp, đừng để nó lấy quá nhiều thời gian.

### 1.4 Ngoài phạm vi

Exam guide nêu một số việc **không** kiểm (danh sách không đầy đủ): thiết kế thuật toán mật mã, phân tích traffic ở mức gói tin, thiết kế tổng thể hệ thống cloud, quản lý máy của người dùng cuối, huấn luyện model ML.

## 2. Bản đồ 6 domain, 16 task

Cột "câu" suy từ trọng số trên 50 câu tính điểm, chỉ để chia thời gian học. AWS không công bố số câu mỗi domain.

| Domain | Trọng số | Câu | Skill | Skill mới | Tổng quan |
|---|---|---|---|---|---|
| D1. Detection | 16% | ~8 | 13 | 0 | [mở](D1-detection/00-tong-quan-domain.md) |
| D2. Incident Response | 14% | ~7 | 9 | 1 | [mở](D2-incident-response/00-tong-quan-domain.md) |
| D3. Infrastructure Security | 18% | ~9 | 16 | 2 | [mở](D3-infrastructure-security/00-tong-quan-domain.md) |
| D4. Identity and Access Management | **20%** | ~10 | 8 | 0 | [mở](D4-iam/00-tong-quan-domain.md) |
| D5. Data Protection | 18% | ~9 | 12 | **4** | [mở](D5-data-protection/00-tong-quan-domain.md) |
| D6. Security Foundations and Governance | 14% | ~7 | 12 | 0 | [mở](D6-governance/00-tong-quan-domain.md) |
| **Cộng** | 100% | 50 | **70** | **7** | |

| Task | Trọng tâm | Skill | File |
|---|---|---|---|
| 1.1 | GuardDuty, Security Hub CSPM, metric, alarm, đánh giá tự động | 5 | [Giám sát và cảnh báo](D1-detection/1.1-giam-sat-canh-bao.md) |
| 1.2 | CloudTrail, CloudWatch Logs, log mạng, Security Lake, truy vấn | 6 | [Logging](D1-detection/1.2-logging.md) |
| 1.3 | Log thiếu, alarm câm, rule không chạy | 2 | [Xử lý lỗi giám sát](D1-detection/1.3-xu-ly-loi-giam-sat.md) |
| 2.1 | Kế hoạch, quyền có sẵn, diễn tập, tự động khắc phục | 4 | [Kế hoạch ứng cứu](D2-incident-response/2.1-ke-hoach-ung-cuu.md) |
| 2.2 | Bằng chứng, xác minh, cô lập, phục hồi, nguyên nhân gốc | 5 | [Phản ứng sự cố](D2-incident-response/2.2-phan-ung-su-co.md) |
| 3.1 | WAF, CloudFront, Shield, CORS, IoT policy, OCSF | 4 | [Bảo mật edge](D3-infrastructure-security/3.1-bao-mat-edge.md) |
| 3.2 | AMI, role, Inspector, vá, Session Manager, GenAI | 7 | [Compute và GenAI](D3-infrastructure-security/3.2-bao-mat-compute-genai.md) |
| 3.3 | SG, NACL, Network Firewall, VPN, MACsec, phân đoạn | 5 | [Bảo mật mạng](D3-infrastructure-security/3.3-bao-mat-mang.md) |
| 4.1 | Identity Center, federation, Cognito, STS, presigned URL | 3 | [Xác thực](D4-iam/4.1-xac-thuc.md) |
| 4.2 | Đánh giá policy, trust policy, ABAC, condition, AccessDenied | 5 | [Phân quyền](D4-iam/4.2-phan-quyen.md) |
| 5.1 | TLS, endpoint, PrivateLink, mã hoá giữa các resource | 3 | [Mã hoá đường truyền](D5-data-protection/5.1-ma-hoa-duong-truyen.md) |
| 5.2 | Mã hoá lưu trữ, Object Lock, vòng đời, backup | 4 | [Mã hoá lưu trữ và backup](D5-data-protection/5.2-ma-hoa-luu-tru-backup.md) |
| 5.3 | Secret, KMS, khoá tự nhập, che dữ liệu, chứng chỉ | 5 | [Secret, khoá, chứng chỉ](D5-data-protection/5.3-secrets-khoa-chung-chi.md) |
| 6.1 | Organizations, Control Tower, SCP, RCP, root | 5 | [Quản lý đa tài khoản](D6-governance/6.1-quan-ly-da-tai-khoan.md) |
| 6.2 | IaC, StackSets, tag, Firewall Manager, RAM | 4 | [Triển khai an toàn](D6-governance/6.2-trien-khai-an-toan.md) |
| 6.3 | Config, remediation, bằng chứng, Well-Architected | 3 | [Đánh giá tuân thủ](D6-governance/6.3-danh-gia-tuan-thu.md) |

```mermaid
flowchart LR
  D4["D4 IAM: ai được làm gì"] --> D5["D5 Data: khoá và dữ liệu"]
  D4 --> D6["D6 Governance: luật cho cả tổ chức"]
  D4 --> D3["D3 Infrastructure: biên, mạng, máy"]
  D5 --> D3
  D3 -->|"log, finding"| D1["D1 Detection: thấy gì"]
  D6 -->|"bật cho mọi tài khoản"| D1
  D1 -->|"finding, bằng chứng"| D2["D2 Incident Response: làm gì"]
  D2 -->|"bài học"| D6
```

## 3. Đã có SAP-C03: học thêm gì, bỏ qua gì

Khác biệt chính: SAP hỏi **chọn kiến trúc nào**, SCS hỏi thêm **cấu hình đúng chưa, dòng policy nào sai, lỗi nằm ở chặng nào**.

### 3.1 Cần học thêm

| Mảng | SAP đã cho | SCS cần thêm | Bắt đầu ở |
|---|---|---|---|
| Ứng cứu sự cố | DR, backup, tự động hoá vận hành | Bằng chứng, thứ tự cô lập, thu hồi phiên, Detective | [D2](D2-incident-response/00-tong-quan-domain.md) |
| Đọc policy | SCP, boundary, cross-account ở mức chọn | Key vắng mặt, `ForAllValues`, đọc AccessDenied | [4.2 §6](D4-iam/4.2-phan-quyen.md#6-condition-những-chỗ-hay-đọc-sai), [4.2 §7](D4-iam/4.2-phan-quyen.md#7-phân-tích-lỗi-phân-quyền) |
| Gỡ lỗi log | Observability | Quyền theo cặp nguồn và đích, metric của EventBridge | [1.3 §2](D1-detection/1.3-xu-ly-loi-giam-sat.md#2-quyền-tối-thiểu-theo-cặp-nguồn-và-đích), [1.3 §10](D1-detection/1.3-xu-ly-loi-giam-sat.md#10-eventbridge-rule-không-chạy) |
| WAF | Biết gắn WAF ở đâu | Thứ tự rule, label, rate-based rule, false positive | [3.1 §2](D3-infrastructure-security/3.1-bao-mat-edge.md#2-aws-waf), [3.1 §3](D3-infrastructure-security/3.1-bao-mat-edge.md#3-địa-lý-tốc-độ-và-dấu-vân-tay-client) |
| Network Firewall, NACL | Kiến trúc kiểm tra tập trung | Strict order, cổng tạm thời, đọc flow log | [3.3 §2](D3-infrastructure-security/3.3-bao-mat-mang.md#2-aws-network-firewall), [3.3 §8](D3-infrastructure-security/3.3-bao-mat-mang.md#8-đọc-log-để-tìm-chỗ-chặn) |
| KMS | Chọn loại khoá, multi-Region | Grant, encryption context, `ViaService`, nhập key material | [5.3 §2](D5-data-protection/5.3-secrets-khoa-chung-chi.md#2-kms-quyền-dùng-khoá), [5.3 §4](D5-data-protection/5.3-secrets-khoa-chung-chi.md#4-key-material-tự-nhập) |
| Secret, chứng chỉ | Dùng Secrets Manager, ACM | Bốn bước rotation, điều kiện gia hạn, CRL và OCSP | [5.3 §1.4](D5-data-protection/5.3-secrets-khoa-chung-chi.md#14-bốn-bước-của-lambda-rotation), [5.3 §8](D5-data-protection/5.3-secrets-khoa-chung-chi.md#8-chứng-chỉ-acm-và-aws-private-ca) |
| Compute | Chọn EC2, ECS, EKS, Lambda | AMI cứng hoá, Inspector, Patch Manager, Session Manager | [3.2](D3-infrastructure-security/3.2-bao-mat-compute-genai.md) |
| IoT | Gần như không có | IoT policy theo thing name | [3.1 §8](D3-infrastructure-security/3.1-bao-mat-edge.md#8-aws-iot-core-policy) |

### 3.2 Đọc lướt

| Đã quen từ SAP | Chỉ cần xem ở bộ này |
|---|---|
| Cấu trúc OU, landing zone | [6.1 §2.3](D6-governance/6.1-quan-ly-da-tai-khoan.md#23-vướng-config-khi-enroll), [6.1 §2.7](D6-governance/6.1-quan-ly-da-tai-khoan.md#27-drift) |
| Chọn Identity Center hay Cognito | [4.1 §10](D4-iam/4.1-xac-thuc.md#10-xử-lý-lỗi-xác-thực) và phần Tình huống |
| TGW, Direct Connect, PrivateLink ở mức kiến trúc | [3.3 §5.4](D3-infrastructure-security/3.3-bao-mat-mang.md#54-vpn-chạy-trên-direct-connect), [5.1 §5.4](D5-data-protection/5.1-ma-hoa-duong-truyen.md#54-chỉ-nhận-request-từ-endpoint-của-mình) |
| Guardrails, OWASP LLM ở mức khái niệm | [3.2 §9.2](D3-infrastructure-security/3.2-bao-mat-compute-genai.md#92-bedrock-guardrails), [3.2 §9.3](D3-infrastructure-security/3.2-bao-mat-compute-genai.md#93-bắt-buộc-dùng-guardrail) |
| Artifact, Config, conformance pack | [6.3 §2](D6-governance/6.3-danh-gia-tuan-thu.md#2-sửa-tự-động-remediation), [6.3 §5.3](D6-governance/6.3-danh-gia-tuan-thu.md#53-đọc-trạng-thái) |

### 3.3 Bỏ qua khi ôn SCS

Tối ưu chi phí và mô hình giá, chiến lược migration, chọn database, thiết kế hiệu năng, chiến lược DR đa Region ở mức kiến trúc. Exam guide không có task riêng cho các mảng này. Chi phí và ít vận hành vẫn xuất hiện như **điều kiện** trong đề.

Cần ôn lại nền thì mở bộ SAP: [identity](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.1-identity-federation.md) · [mã hoá](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.2-ma-hoa-quan-ly-khoa.md) · [governance](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.3-governance-da-tai-khoan.md) · [mạng](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D1-thiet-ke-kien-truc/1.4-kien-truc-mang.md).

## 4. 7 skill mới của C03

Theo phụ lục so sánh của AWS ([bản lưu](raw/exam-guide/c02-vs-c03.md)). Đây là bảy skill mà phụ lục ghi là được thêm vào exam guide.

| Skill | Nội dung | Điều phải nắm | Đọc ở |
|---|---|---|---|
| 2.2.3 | Xác minh finding, đánh giá phạm vi và tác động | Năm câu hỏi theo thứ tự; "có thể truy cập" khác "đã truy cập" | [2.2 §3](D2-incident-response/2.2-phan-ung-su-co.md#3-xác-minh-finding-phạm-vi-và-tác-động) |
| 3.1.4 | Tích hợp edge với bên thứ ba, OCSF | Bên gửi tự chuyển sang OCSF dạng Parquet; rule Marketplace | [3.1 §9](D3-infrastructure-security/3.1-bao-mat-edge.md#9-tích-hợp-ocsf-và-waf-của-bên-thứ-ba) |
| 3.2.7 | Guardrail cho ứng dụng GenAI | OWASP LLM Top 10; chỗ guardrail không kiểm; ba tầng bắt buộc | [3.2 §9](D3-infrastructure-security/3.2-bao-mat-compute-genai.md#9-bảo-vệ-ứng-dụng-genai) |
| 5.1.3 | Mã hoá giữa các resource | Điều kiện của Nitro; bật cho EMR, SageMaker AI, EKS | [5.1 §7](D5-data-protection/5.1-ma-hoa-duong-truyen.md#7-mã-hoá-giữa-các-resource) |
| 5.3.3 | Khoá tự nhập và khoá AWS sinh | Nguồn gốc, độ bền, hạn dùng, xoay | [5.3 §6](D5-data-protection/5.3-secrets-khoa-chung-chi.md#6-chọn-nguồn-key-material) |
| 5.3.4 | Che dữ liệu nhạy cảm | Data protection policy, `logs:Unmask`; SNS message data protection (không nhận khách mới từ 30/4/2026, exam guide vẫn nêu) | [5.3 §7](D5-data-protection/5.3-secrets-khoa-chung-chi.md#7-che-dữ-liệu-nhạy-cảm) |
| 5.3.5 | Khoá và chứng chỉ một hoặc nhiều Region | Multi-Region key không đồng bộ key policy; chứng chỉ theo Region | [5.3 §3.3](D5-data-protection/5.3-secrets-khoa-chung-chi.md#33-multi-region-key), [5.3 §8.3](D5-data-protection/5.3-secrets-khoa-chung-chi.md#83-chứng-chỉ-ở-nhiều-region), [5.3 §8.4](D5-data-protection/5.3-secrets-khoa-chung-chi.md#84-aws-private-ca) |

## 5. Lộ trình học

> **Đây là gợi ý của bộ tài liệu này, không phải của AWS.** Một "buổi" là một lần ngồi học khoảng 90–120 phút. Thứ tự ưu tiên trọng số và phụ thuộc kiến thức. Đổi theo điểm yếu của bạn.

### 5.1 Bản đầy đủ: 30 buổi

| Buổi | Nội dung | Kết thúc phải làm được |
|---|---|---|
| 1 | File này, [X2: từ giới hạn](X-tong-hop/X2-tu-khoa-de.md#1-từ-giới-hạn-đọc-trước-khi-xem-phương-án), sáu file tổng quan domain (chỉ đọc mục 1 và 4) | Nói được mỗi domain hỏi gì |
| 2–6 | **D4** (20%): [4.2](D4-iam/4.2-phan-quyen.md) trước, [4.1](D4-iam/4.1-xac-thuc.md) sau, [L01](labs/L01-iam-danh-gia-policy.md) | Tính quyền thực tế từ nhiều lớp policy |
| 7–11 | **D5** (18%): [5.3](D5-data-protection/5.3-secrets-khoa-chung-chi.md), [5.2](D5-data-protection/5.2-ma-hoa-luu-tru-backup.md), [5.1](D5-data-protection/5.1-ma-hoa-duong-truyen.md), [L02](labs/L02-kms-key-policy-grant.md), [L03](labs/L03-s3-tls-sse-object-lock.md), [L09](labs/L09-secrets-manager-rotation.md) | Đọc key policy, chia sẻ dữ liệu mã hoá khác tài khoản |
| 12–16 | **D3** (18%): [3.3](D3-infrastructure-security/3.3-bao-mat-mang.md), [3.1](D3-infrastructure-security/3.1-bao-mat-edge.md), [3.2](D3-infrastructure-security/3.2-bao-mat-compute-genai.md), [L07](labs/L07-cloudfront-waf-oac.md), [L08](labs/L08-session-manager-imdsv2.md) | Tìm lớp đã chặn request từ log |
| 17–20 | **D1** (16%): [1.2](D1-detection/1.2-logging.md), [1.1](D1-detection/1.1-giam-sat-canh-bao.md), [1.3](D1-detection/1.3-xu-ly-loi-giam-sat.md), [L04](labs/L04-cloudtrail-canh-bao-truy-van.md), [L05](labs/L05-guardduty-eventbridge.md) | Lần theo bốn chặng khi log thiếu |
| 21–23 | **D2** (14%): [2.2](D2-incident-response/2.2-phan-ung-su-co.md), [2.1](D2-incident-response/2.1-ke-hoach-ung-cuu.md), [L06](labs/L06-co-lap-ec2-thu-bang-chung.md) | Xếp đúng thứ tự xử lý EC2 và access key bị lộ |
| 24–26 | **D6** (14%): [6.1](D6-governance/6.1-quan-ly-da-tai-khoan.md), [6.3](D6-governance/6.3-danh-gia-tuan-thu.md), [6.2](D6-governance/6.2-trien-khai-an-toan.md), [L10](labs/L10-config-remediation-guard.md) | Chọn đúng SCP, RCP hay declarative policy |
| 27 | [X1](X-tong-hop/X1-so-sanh-dich-vu.md): tự nói câu phân biệt; [X4: policy để đọc](X-tong-hop/X4-doc-policy.md#4-mười-bốn-policy-để-đọc) | Không lẫn cặp nào; nói được ai bị chặn |
| 28 | [X5](X-tong-hop/X5-runbook-thu-tu-buoc.md): tự xếp lại các runbook, ghép bảng | Nói được vì sao bước này trước bước kia |
| 29 | [X3](X-tong-hop/X3-so-lieu-gioi-han.md) phần có dấu ⭐, [X2: đáp án cũ nay đã đổi](X-tong-hop/X2-tu-khoa-de.md#8-đáp-án-cũ-nay-đã-đổi) | Nhận ra số và tên dịch vụ đã đổi |
| 30 | Checklist cuối 16 file task; đọc lại mục còn trống | Danh sách điểm yếu ngắn, có link |

Vì sao D4 đi đầu: key policy, bucket policy, SCP và quyền ghi log đều dùng lại luật đánh giá ở [4.2 §1](D4-iam/4.2-phan-quyen.md#1-cách-aws-ra-quyết-định-cho-phép-hay-từ-chối).

### 5.2 Bản rút gọn: 15 buổi

Dành cho người vừa thi xong SAP và làm việc với AWS hằng ngày.

| Buổi | Nội dung |
|---|---|
| 1 | File này và mục 4 của sáu file tổng quan domain |
| 2–4 | D4: [4.2 §1](D4-iam/4.2-phan-quyen.md#1-cách-aws-ra-quyết-định-cho-phép-hay-từ-chối), [4.2 §6](D4-iam/4.2-phan-quyen.md#6-condition-những-chỗ-hay-đọc-sai), [4.2 §7](D4-iam/4.2-phan-quyen.md#7-phân-tích-lỗi-phân-quyền), Tình huống của [4.1](D4-iam/4.1-xac-thuc.md) và [4.2](D4-iam/4.2-phan-quyen.md), [L01](labs/L01-iam-danh-gia-policy.md) |
| 5–6 | D5: [5.3](D5-data-protection/5.3-secrets-khoa-chung-chi.md), [5.2 §5](D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#5-toàn-vẹn-và-bất-biến), [5.2 §8](D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#8-backup), [5.1 §7](D5-data-protection/5.1-ma-hoa-duong-truyen.md#7-mã-hoá-giữa-các-resource), [L02](labs/L02-kms-key-policy-grant.md) |
| 7–8 | D3: [3.1 §2](D3-infrastructure-security/3.1-bao-mat-edge.md#2-aws-waf), [3.3 §1](D3-infrastructure-security/3.3-bao-mat-mang.md#1-security-group-và-network-acl), [3.3 §2](D3-infrastructure-security/3.3-bao-mat-mang.md#2-aws-network-firewall), [3.2 §9](D3-infrastructure-security/3.2-bao-mat-compute-genai.md#9-bảo-vệ-ứng-dụng-genai) |
| 9–10 | D1: [1.3](D1-detection/1.3-xu-ly-loi-giam-sat.md), [1.1 §4](D1-detection/1.1-giam-sat-canh-bao.md#4-guardduty), [1.2 §2](D1-detection/1.2-logging.md#2-cloudtrail), [L05](labs/L05-guardduty-eventbridge.md) |
| 11–12 | D2: [2.2](D2-incident-response/2.2-phan-ung-su-co.md) trọn file, [L06](labs/L06-co-lap-ec2-thu-bang-chung.md) |
| 13 | D6: [6.1 §4](D6-governance/6.1-quan-ly-da-tai-khoan.md#4-scp-cho-bảo-mật), [6.1 §5](D6-governance/6.1-quan-ly-da-tai-khoan.md#5-rcp-và-data-perimeter), [6.1 §6](D6-governance/6.1-quan-ly-da-tai-khoan.md#6-declarative-policy-và-các-policy-cấu-hình), [6.3 §2](D6-governance/6.3-danh-gia-tuan-thu.md#2-sửa-tự-động-remediation) |
| 14–15 | [X1](X-tong-hop/X1-so-sanh-dich-vu.md), [X5](X-tong-hop/X5-runbook-thu-tu-buoc.md), [X4: policy để đọc](X-tong-hop/X4-doc-policy.md#4-mười-bốn-policy-để-đọc), [X2](X-tong-hop/X2-tu-khoa-de.md), [X3](X-tong-hop/X3-so-lieu-gioi-han.md), checklist |

### 5.3 Một buổi học nên có gì

1. Đọc bảng skill và sơ đồ tổng quan của file task.
2. Đọc Phần I của các mục trong buổi; gặp policy thì tự nói ai bị chặn trước khi đọc giải thích.
3. Che phần "Lần ra nguyên nhân" của Tình huống, tự đoán, rồi đối chiếu.
4. Ghi lại lỗi theo ba loại: thiếu kiến thức, đọc sót điều kiện, nhầm hai dịch vụ. Loại hai xem [X2 §1](X-tong-hop/X2-tu-khoa-de.md#1-từ-giới-hạn-đọc-trước-khi-xem-phương-án), loại ba xem [X1](X-tong-hop/X1-so-sanh-dich-vu.md).

## 6. Dùng labs và X-tong-hop

### 6.1 Labs

Lab chưa được chạy thử trên tài khoản AWS thật. Dùng **tài khoản thử riêng**, đọc phần chi phí ở đầu bài, và làm hết phần dọn dẹp. Phần lớn lab có bước cố ý làm hỏng: hãy đoán lỗi trước khi đọc tiếp.

| Lab | Chủ đề | Task |
|---|---|---|
| [L01](labs/L01-iam-danh-gia-policy.md) | IAM: đoán và giải thích kết quả đánh giá policy | 4.2 |
| [L02](labs/L02-kms-key-policy-grant.md) | KMS: key policy, grant, encryption context | 5.3 |
| [L03](labs/L03-s3-tls-sse-object-lock.md) | S3: ép TLS, đúng KMS key, Object Lock | 5.1, 5.2 |
| [L04](labs/L04-cloudtrail-canh-bao-truy-van.md) | CloudTrail: cảnh báo và truy vấn | 1.1, 1.2 |
| [L05](labs/L05-guardduty-eventbridge.md) | GuardDuty qua EventBridge tới người trực | 1.1, 1.3, 2.2 |
| [L06](labs/L06-co-lap-ec2-thu-bang-chung.md) | Cô lập EC2 và thu bằng chứng | 2.1, 2.2 |
| [L07](labs/L07-cloudfront-waf-oac.md) | CloudFront, OAC, WAF: 403 từ đâu | 3.1 |
| [L08](labs/L08-session-manager-imdsv2.md) | Session Manager, IMDSv2, flow log | 3.2, 3.3 |
| [L09](labs/L09-secrets-manager-rotation.md) | Secrets Manager: xoay, làm kẹt, gỡ | 5.3 |
| [L10](labs/L10-config-remediation-guard.md) | Config remediation và CloudFormation Guard | 6.2, 6.3 |

Ít thời gian thì làm bốn bài: [L01](labs/L01-iam-danh-gia-policy.md), [L02](labs/L02-kms-key-policy-grant.md), [L05](labs/L05-guardduty-eventbridge.md), [L06](labs/L06-co-lap-ec2-thu-bang-chung.md).

### 6.2 X-tong-hop

| File | Dùng khi |
|---|---|
| [X1 — So sánh dịch vụ](X-tong-hop/X1-so-sanh-dich-vu.md) | Phân vân giữa hai phương án gần giống |
| [X2 — Từ khoá đề](X-tong-hop/X2-tu-khoa-de.md) | Luyện đọc đề; kiểm tra dịch vụ đã đổi tên hoặc đóng |
| [X3 — Số liệu, giới hạn](X-tong-hop/X3-so-lieu-gioi-han.md) | Ôn số trước ngày thi; chỉ cần thuộc dòng có ⭐ |
| [X4 — Đọc policy](X-tong-hop/X4-doc-policy.md) | Luyện đọc policy và thông báo AccessDenied |
| [X5 — Runbook theo thứ tự](X-tong-hop/X5-runbook-thu-tu-buoc.md) | Luyện câu ordering và matching |

Các file X để tra và ôn lại, không thay file task. Gặp dòng không hiểu thì bấm link về file task.

## 7. Chiến lược làm bài

*Mục này là gợi ý của bộ tài liệu, không phải hướng dẫn của AWS.*

### 7.1 Chia 170 phút

*Đã được duyệt ESL +30 thì có 200 phút: giữ nhịp lượt 1, dồn phần thêm cho lượt 2.*

| Mốc | Đồng hồ đã chạy | Nên xong |
|---|---|---|
| Lượt 1, khoảng 2 phút mỗi câu | 45 phút | Câu 22 |
| | 90 phút | Câu 45 |
| | 130 phút | Câu 65 |
| Lượt 2, câu đã đánh dấu | 160 phút | Hết câu đánh dấu |
| Kiểm cuối | 170 phút | Không câu nào trống |

- Quá 3 phút mà chưa loại được xuống hai phương án: chọn tạm, đánh dấu, đi tiếp.
- Câu ordering và matching tốn thời gian hơn. Bù bằng các câu nhận ra ngay.
- Lượt 2 chỉ đổi đáp án khi tìm ra điều kiện đã đọc sót, không đổi vì cảm giác.

### 7.2 Đọc một câu

1. **Đọc câu cuối trước.** Tìm yêu cầu và từ giới hạn: "FIRST", "least operational overhead", "most secure" ([X2 §1](X-tong-hop/X2-tu-khoa-de.md#1-từ-giới-hạn-đọc-trước-khi-xem-phương-án)).
2. **Gạch điều kiện cứng:** nhiều tài khoản, tài khoản mới, on-premises, không sửa ứng dụng, giữ bằng chứng.
3. **Đọc động từ.** "Prevent" loại Config và GuardDuty; "detect" thì SCP không phải câu trả lời.
4. **Loại phương án không làm được về kỹ thuật**, rồi mới so các phương án còn lại bằng từ giới hạn.

### 7.3 Câu có policy hoặc log

| Gặp | Làm |
|---|---|
| Policy JSON | Theo checklist ở [X4 §1](X-tong-hop/X4-doc-policy.md#1-checklist-60-giây). Đọc `Effect`, `Principal`, `Action`, `Resource`, `Condition`. Hỏi thêm: key vắng mặt thì sao, có chặn nhầm dịch vụ AWS không ([4.2 §6.2](D4-iam/4.2-phan-quyen.md#62-khi-key-không-có-trong-request)) |
| Thông báo AccessDenied | Đọc phần cuối: loại policy nào, explicit deny hay thiếu Allow ([4.2 §7.1](D4-iam/4.2-phan-quyen.md#71-đọc-thông-báo-accessdenied)) |
| Khác tài khoản và có mã hoá | Kiểm hai bên, rồi kiểm KMS ([4.2 §1.4](D4-iam/4.2-phan-quyen.md#14-khác-tài-khoản-cả-hai-bên-phải-cho-phép), [4.2 TH1](D4-iam/4.2-phan-quyen.md#tình-huống-1-đọc-được-bucket-nhưng-không-đọc-được-object)) |
| Log thiếu | Đi theo bốn chặng ([1.3 §1.1](D1-detection/1.3-xu-ly-loi-giam-sat.md#11-bốn-câu-hỏi-theo-thứ-tự)) |
| Timeout hay bị từ chối | Timeout nghi mạng, `AccessDenied` nghi quyền ([1.3 TH2](D1-detection/1.3-xu-ly-loi-giam-sat.md#tình-huống-2-agent-gửi-được-metric-nhưng-không-gửi-được-log)) |

### 7.4 Loại phương án nhanh

- Dùng access key dài hạn khi role làm được.
- Terminate hoặc xoá trước khi giữ bằng chứng.
- Thêm Allow để thắng một explicit deny.
- Sửa key policy của AWS managed key.
- Làm tay ở từng tài khoản khi đề nói "tài khoản hiện tại và tương lai".
- Thêm một Lambda tự viết khi có tính năng managed và đề đòi ít vận hành.

Đây là mẹo loại nhanh, không phải luật. Đề có ràng buộc riêng thì ràng buộc đó thắng.

## 8. Câu ordering và matching

### 8.1 Ordering

Phải chọn đúng bước **và** đúng thứ tự mới có điểm. Danh sách có thể chứa bước thừa.

1. Xác định **mục tiêu cuối**: giữ bằng chứng, khôi phục dịch vụ, hay bật tính năng.
2. **Loại bước thừa:** bước phá bằng chứng, bước thuộc cách làm khác, bước không cần cho mục tiêu.
3. **Chốt bước đầu và bước cuối**, thường dễ nhất.
4. **Xếp phần giữa theo phụ thuộc:** bước nào cần kết quả của bước nào.
5. Đọc lại từ đầu, hỏi ở mỗi bước: "lúc này đã đủ điều kiện để làm chưa?".

| Nguyên tắc | Ví dụ |
|---|---|
| Chặn trước, dọn sau | Vô hiệu hoá key lộ rồi mới dọn tài nguyên ([X5 §2.3](X-tong-hop/X5-runbook-thu-tu-buoc.md#23-access-key-dài-hạn-bị-lộ)) |
| Dễ mất thì lấy trước | RAM rồi mới tới đĩa ([X5 §2.1](X-tong-hop/X5-runbook-thu-tu-buoc.md#21-ec2-bị-chiếm)) |
| Bên nhận sẵn sàng trước, bên gửi bật sau | Bucket policy rồi mới tạo trail ([X5 §5.1](X-tong-hop/X5-runbook-thu-tu-buoc.md#51-organization-trail)) |
| Quan sát trước, chặn sau | WAF Count rồi Block ([X5 §7.1](X-tong-hop/X5-runbook-thu-tu-buoc.md#71-waf-từ-count-sang-block)) |
| Khoá vĩnh viễn để cuối | Vault Lock compliance ([X5 §3.4](X-tong-hop/X5-runbook-thu-tu-buoc.md#34-aws-backup-vault-lock)) |

Bảng nguyên tắc đầy đủ: [X5 §1](X-tong-hop/X5-runbook-thu-tu-buoc.md#1-nguyên-tắc-xếp-thứ-tự). Nhóm nên luyện nhất: [X5 §2](X-tong-hop/X5-runbook-thu-tu-buoc.md#2-ứng-cứu-sự-cố), [X5 §4.1](X-tong-hop/X5-runbook-thu-tu-buoc.md#41-nhập-key-material-vào-kms), [X5 §4.3](X-tong-hop/X5-runbook-thu-tu-buoc.md#43-bốn-bước-của-lambda-rotation).

### 8.2 Matching

Phải ghép đúng tất cả mới có điểm, nên một cặp sai là mất cả câu.

1. **Ghép cặp chắc chắn trước** để thu hẹp phần còn lại.
2. **Đọc hướng dẫn xem một lựa chọn có được dùng nhiều lần không**; đừng tự giả định là mỗi lựa chọn dùng một lần.
3. Với hai mục giống nhau, tìm **một** điểm khác: chặn hay phát hiện, cấp hay giới hạn, tìm hay che.
4. Còn hai cặp phân vân thì thử đổi chỗ và xem cách nào không có cặp vô lý.

Bảng để luyện: [X5 §9.1](X-tong-hop/X5-runbook-thu-tu-buoc.md#91-finding--hành-động-đầu-tiên), [X5 §9.2](X-tong-hop/X5-runbook-thu-tu-buoc.md#92-câu-hỏi--nguồn-log), [X5 §9.3](X-tong-hop/X5-runbook-thu-tu-buoc.md#93-yêu-cầu--loại-policy), và các bảng ở [X1](X-tong-hop/X1-so-sanh-dich-vu.md).

## 9. Checklist trước ngày thi

- [ ] Viết ra giấy được thứ tự đánh giá policy, cùng tài khoản và khác tài khoản.
- [ ] Xếp được các bước cho EC2 bị chiếm, access key lộ, S3 công khai, ransomware mà không nhìn tài liệu.
- [ ] Nói được một câu phân biệt cho mỗi mục của [X1](X-tong-hop/X1-so-sanh-dich-vu.md).
- [ ] Đọc xong [X2 §8](X-tong-hop/X2-tu-khoa-de.md#8-đáp-án-cũ-nay-đã-đổi): biết đáp án cũ nào đã đổi.
- [ ] Trả lời được mục "Tự kiểm nhanh" của sáu file tổng quan domain.
- [ ] Mở lại trang exam guide của AWS xem có phiên bản mới không. Bản hiện hành là 1.0 (26/3/2026); AWS đăng bản cập nhật khoảng một tháng trước khi áp vào đề ([Revisions](https://docs.aws.amazon.com/aws-certification/latest/security-specialty-03/scs03-revisions.html)).

## 🔗 Tham khảo

- Exam guide SCS-C03: https://docs.aws.amazon.com/aws-certification/latest/security-specialty-03/security-specialty-03.html
- So sánh C02 và C03: https://docs.aws.amazon.com/aws-certification/latest/security-specialty-03/security-specialty-03-appendix-b.html
- Trang chứng chỉ (số câu, thời gian, lệ phí): https://aws.amazon.com/certification/certified-security-specialty/

---

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
