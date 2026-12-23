# Kế hoạch bộ tài liệu SCS-C03

**Giai đoạn 1 đã xong ngày 2026-12-23.** Giai đoạn 1 chỉ làm tài liệu học. Câu hỏi, đề thi thử và trainer làm ở giai đoạn 2, theo kế hoạch riêng.

1. **Khung:** exam guide, 70 skill, STYLE, audit, bảng dùng lại từ SAP (dưới đây).
2. **File mẫu:** Task 4.2, chủ repo duyệt văn phong và độ sâu trước khi làm hàng loạt.
3. **15 file task còn lại:** thứ tự D4, D5, D3, D1, D2, D6.
4. **Soát độc lập:** kiểm số liệu, policy JSON, tính năng mới với docs AWS.
5. **Phần X tổng hợp, lab, file tổng quan.**

## Dùng lại từ bộ SAP-C03

| Task | File ở repo này | File SAP làm nền |
|---|---|---|
| 1.1 | `D1-detection/1.1-giam-sat-canh-bao.md` | [5.3-observability](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D5-van-hanh-tu-dong-hoa/5.3-observability.md) · [2.4-tuan-thu-compliance](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.4-tuan-thu-compliance.md) |
| 1.2 | `D1-detection/1.2-logging.md` | [5.3-observability](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D5-van-hanh-tu-dong-hoa/5.3-observability.md) · [2.4-tuan-thu-compliance](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.4-tuan-thu-compliance.md) · [1.4-kien-truc-mang](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D1-thiet-ke-kien-truc/1.4-kien-truc-mang.md) |
| 1.3 | `D1-detection/1.3-xu-ly-loi-giam-sat.md` | [5.3-observability](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D5-van-hanh-tu-dong-hoa/5.3-observability.md) |
| 2.1 | `D2-incident-response/2.1-ke-hoach-ung-cuu.md` | [5.4-tu-dong-hoa-van-hanh](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D5-van-hanh-tu-dong-hoa/5.4-tu-dong-hoa-van-hanh.md) · [4.3-business-continuity](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D4-resilience-migration/4.3-business-continuity.md) |
| 2.2 | `D2-incident-response/2.2-phan-ung-su-co.md` | [4.2-disaster-recovery](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D4-resilience-migration/4.2-disaster-recovery.md) · [5.4-tu-dong-hoa-van-hanh](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D5-van-hanh-tu-dong-hoa/5.4-tu-dong-hoa-van-hanh.md) |
| 3.1 | `D3-infrastructure-security/3.1-bao-mat-edge.md` | [1.4-kien-truc-mang](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D1-thiet-ke-kien-truc/1.4-kien-truc-mang.md) · [2.4-tuan-thu-compliance](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.4-tuan-thu-compliance.md) |
| 3.2 | `D3-infrastructure-security/3.2-bao-mat-compute-genai.md` | [2.5-bao-mat-ai-co-trach-nhiem](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.5-bao-mat-ai-co-trach-nhiem.md) · [5.2-cicd-devsecops](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D5-van-hanh-tu-dong-hoa/5.2-cicd-devsecops.md) · [5.4-tu-dong-hoa-van-hanh](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D5-van-hanh-tu-dong-hoa/5.4-tu-dong-hoa-van-hanh.md) |
| 3.3 | `D3-infrastructure-security/3.3-bao-mat-mang.md` | [1.4-kien-truc-mang](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D1-thiet-ke-kien-truc/1.4-kien-truc-mang.md) · [1.3-hybrid-cloud](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D1-thiet-ke-kien-truc/1.3-hybrid-cloud.md) |
| 4.1 | `D4-iam/4.1-xac-thuc.md` | [2.1-identity-federation](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.1-identity-federation.md) |
| 4.2 | `D4-iam/4.2-phan-quyen.md` | [2.1-identity-federation](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.1-identity-federation.md) · [2.3-governance-da-tai-khoan](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.3-governance-da-tai-khoan.md) |
| 5.1 | `D5-data-protection/5.1-ma-hoa-duong-truyen.md` | [2.2-ma-hoa-quan-ly-khoa](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.2-ma-hoa-quan-ly-khoa.md) · [1.4-kien-truc-mang](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D1-thiet-ke-kien-truc/1.4-kien-truc-mang.md) |
| 5.2 | `D5-data-protection/5.2-ma-hoa-luu-tru-backup.md` | [2.2-ma-hoa-quan-ly-khoa](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.2-ma-hoa-quan-ly-khoa.md) · [4.2-disaster-recovery](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D4-resilience-migration/4.2-disaster-recovery.md) · [1.5-du-lieu-luu-tru-database](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D1-thiet-ke-kien-truc/1.5-du-lieu-luu-tru-database.md) |
| 5.3 | `D5-data-protection/5.3-secrets-khoa-chung-chi.md` | [2.2-ma-hoa-quan-ly-khoa](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.2-ma-hoa-quan-ly-khoa.md) |
| 6.1 | `D6-governance/6.1-quan-ly-da-tai-khoan.md` | [2.3-governance-da-tai-khoan](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.3-governance-da-tai-khoan.md) |
| 6.2 | `D6-governance/6.2-trien-khai-an-toan.md` | [5.1-infrastructure-as-code](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D5-van-hanh-tu-dong-hoa/5.1-infrastructure-as-code.md) · [2.3-governance-da-tai-khoan](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.3-governance-da-tai-khoan.md) |
| 6.3 | `D6-governance/6.3-danh-gia-tuan-thu.md` | [2.4-tuan-thu-compliance](https://github.com/NguyenHai-LETI/sap-c03/blob/main/D2-bao-mat-governance/2.4-tuan-thu-compliance.md) |

## Skill mới ở C03 (không có trong tài liệu C02)

- **2.2.3** Validate findings from AWS security services to assess the scope and impact of an event.
- **3.1.4** Configure integrations with AWS edge services and third-party services (for example, by ingesting data in Open Cybersecurity Schema Framework [OCSF] format, by using third-party WAF rules).
- **3.2.7** Implement protections and guardrails for generative AI applications (for example, by applying GenAI OWASP Top 10 for LLM Applications protections).
- **5.1.3** Design and configure inter-resource encryption in transit (for example, inter-node encryption configurations for Amazon EMR, Amazon EKS, SageMaker AI, Nitro encryption).
- **5.3.3** Describe the differences between imported key material and AWS generated key material.
- **5.3.4** Mask sensitive data (for example, CloudWatch Logs data protection policies, Amazon SNS message data protection).
- **5.3.5** Create and manage encryption keys and certificates across a single AWS Region or multiple Regions (for example, AWS KMS customer managed AWS KMS keys, AWS Private Certificate Authority).
