# 🚨 Tổng quan Domain 2 — Incident Response (14%)

> 2 task, 9 skill · khoảng 7 trên 50 câu tính điểm (suy từ trọng số, AWS không công bố số câu) · [Tổng quan kỳ thi](../00-tong-quan-scs-c03.md)

Domain nhỏ về trọng số nhưng ít được SAP chuẩn bị nhất. Nội dung là quy trình có thứ tự, hợp với dạng câu **ordering**.

## 1. Domain này kiểm gì

1. **Trước sự cố:** kế hoạch, quyền, tài khoản forensics, diễn tập, tự động hoá ([2.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md)).
2. **Trong và sau sự cố:** giữ bằng chứng, xác minh, cô lập, diệt, phục hồi, tìm nguyên nhân gốc ([2.2](../D2-incident-response/2.2-phan-ung-su-co.md)).

Đề hay hỏi "bước đầu tiên", "giữ bằng chứng", "ít vận hành nhất". Hai phương án có thể cùng đúng về kỹ thuật; phương án làm mất bằng chứng hoặc bỏ sót danh tính bị chiếm là phương án sai.

## 2. Bản đồ task → skill → file

| Task | Skill | Nội dung | Mới ở C03? | Đọc ở |
|---|---|---|---|---|
| 2.1 | 2.1.1 | Kế hoạch, playbook, runbook, OpsCenter, notebook | | [2.1 §1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#1-kế-hoạch-playbook-và-runbook), [2.1 §2](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#2-công-cụ-chạy-runbook-và-điều-tra) |
| 2.1 | 2.1.2 | Quyền, tài khoản, Shield Advanced, đầu mối hỗ trợ | | [2.1 §3](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#3-chuẩn-bị-quyền-và-tài-khoản-trước-sự-cố), [2.1 §4](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#4-chuẩn-bị-dịch-vụ-và-đầu-mối-hỗ-trợ) |
| 2.1 | 2.1.3 | Tabletop, FIS, Resilience Hub, restore testing | | [2.1 §5](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#5-kiểm-thử-kế-hoạch) |
| 2.1 | 2.1.4 | Tự động khắc phục, Orchestrator, ARC | | [2.1 §6](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#6-tự-động-khắc-phục), [2.1 §7](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#7-automated-forensics-orchestrator-for-amazon-ec2), [2.1 §8](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#8-application-recovery-controller) |
| 2.2 | 2.2.1 | Thu và giữ bằng chứng | | [2.2 §1](../D2-incident-response/2.2-phan-ung-su-co.md#1-thu-và-giữ-bằng-chứng) |
| 2.2 | 2.2.2 | Tìm và tương quan log | | [2.2 §2](../D2-incident-response/2.2-phan-ung-su-co.md#2-tìm-và-tương-quan-log) |
| 2.2 | 2.2.3 | Xác minh finding, phạm vi, tác động | **Mới** | [2.2 §3](../D2-incident-response/2.2-phan-ung-su-co.md#3-xác-minh-finding-phạm-vi-và-tác-động) |
| 2.2 | 2.2.4 | Cô lập, diệt, phục hồi | | [2.2 §4](../D2-incident-response/2.2-phan-ung-su-co.md#4-nguyên-tắc-cô-lập-diệt-và-phục-hồi), [2.2 §5](../D2-incident-response/2.2-phan-ung-su-co.md#5-quy-trình-theo-từng-loại-sự-cố), [2.2 §6](../D2-incident-response/2.2-phan-ung-su-co.md#6-phục-hồi-từ-bản-sao-lưu-sạch) |
| 2.2 | 2.2.5 | Tìm nguyên nhân gốc, Detective | | [2.2 §7](../D2-incident-response/2.2-phan-ung-su-co.md#7-tìm-nguyên-nhân-gốc) |

## 3. Dịch vụ nối với nhau thế nào

```mermaid
flowchart TD
  F["GuardDuty, Security Hub, Config"] --> EB["EventBridge"]
  EB --> Q{"Loại việc?"}
  Q -->|"Một thao tác"| SSM["SSM Automation"]
  Q -->|"Nhiều bước, chờ duyệt"| SFN["Step Functions Standard"]
  Q -->|"Người điều tra"| OPS["OpsCenter"]
  SSM --> ISO["Cô lập: security group, NACL"]
  SSM --> IAM["Chặn danh tính: Deny, vô hiệu khoá key"]
  SFN --> ISO
  SFN --> IAM
  SFN --> EVD["Bằng chứng: RAM, EBS snapshot"]
  EVD --> FOR["Tài khoản forensics: S3 Object Lock, KMS key riêng"]
  LOG["CloudTrail, Flow Logs"] --> INV["Athena, Detective"]
  FOR --> INV
  INV -->|"mốc xâm nhập đầu tiên"| REC["Phục hồi từ backup sạch"]
  REC --> LES["Bài học, sửa runbook"]
```

## 4. Ý cốt lõi phải nhớ

1. **Thứ cần lúc có sự cố phải có từ trước:** role ứng cứu, tài khoản forensics, security group cách ly, log. ([2.1 §3](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#3-chuẩn-bị-quyền-và-tài-khoản-trước-sự-cố), [2.1 §4.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#41-bật-trước-thì-mới-có-dữ-liệu))
2. **Break-glass không được phụ thuộc IdP** mà nó thay thế, và phải diễn tập. ([2.1 §3.3](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#33-break-glass))
3. **Kế hoạch, playbook, runbook là ba thứ.** Runbook là các bước thực hiện; playbook là cách xử lý một loại sự cố. ([2.1 §1.2](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#12-ba-loại-tài-liệu-đừng-nhầm))
4. **Finding là giả thuyết.** Chưa loại trừ được nhanh thì coi là thật và cô lập theo cách đảo ngược được. ([2.2 §3.1](../D2-incident-response/2.2-phan-ung-su-co.md#31-năm-câu-hỏi-theo-thứ-tự))
5. **Không terminate, không xoá khi chưa có bằng chứng.** RAM mất khi máy dừng; EBS snapshot không chứa RAM. ([2.2 §1.1](../D2-incident-response/2.2-phan-ung-su-co.md#11-thu-cái-dễ-mất-trước), [2.2 §1.2](../D2-incident-response/2.2-phan-ung-su-co.md#12-ram-và-trạng-thái-đang-chạy))
6. **Security group không cắt kết nối đang được theo dõi.** NACL cắt được, nhưng tác động cả subnet. ([2.2 §4.2](../D2-incident-response/2.2-phan-ung-su-co.md#42-chọn-lớp-cô-lập))
7. **Cô lập mạng chưa thu hồi credentials.** Gỡ instance profile cũng chưa. Phải Deny trên role hoặc thu hồi phiên. ([2.2 §5.2](../D2-incident-response/2.2-phan-ung-su-co.md#52-credentials-của-instance-role-bị-dùng-ngoài-máy), [2.2 §5.4](../D2-incident-response/2.2-phan-ung-su-co.md#54-phiên-của-role-hoặc-người-dùng-sso-bị-lộ))
8. **Access key lộ: vô hiệu hoá key, chặn các phiên tạm đã sinh ra từ nó, điều tra và gỡ chỗ bám, cuối cùng mới xoá key.** ([2.2 §5.3](../D2-incident-response/2.2-phan-ung-su-co.md#53-access-key-dài-hạn-bị-lộ))
9. **Đóng danh tính trước khi dọn tài nguyên**, nếu không kẻ tấn công tạo lại. ([2.2 §5.11](../D2-incident-response/2.2-phan-ung-su-co.md#511-đào-tiền-ảo), [2.2 TH5](../D2-incident-response/2.2-phan-ung-su-co.md#tình-huống-5-terminate-máy-đào-tiền-thì-máy-khác-mọc-lên))
10. **Snapshot mã hoá chỉ chia sẻ được khi dùng customer managed key**, và cần quyền ở cả key policy lẫn identity policy. ([2.2 §1.4](../D2-incident-response/2.2-phan-ung-su-co.md#14-đưa-sang-tài-khoản-forensics))
11. **Phục hồi theo mốc xâm nhập đầu tiên**, không theo mốc phát hiện, và quét trước khi restore. ([2.2 §6](../D2-incident-response/2.2-phan-ung-su-co.md#6-phục-hồi-từ-bản-sao-lưu-sạch))
12. **Chọn bộ máy tự động theo số bước.** Cần chờ người duyệt lâu thì Step Functions Standard; Express và Lambda không hợp. ([2.1 §6.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#61-chọn-bộ-máy-chạy))

> Tài liệu AWS không thống nhất việc cô lập trước hay lấy RAM trước. Cách đọc đề để chọn nằm ở [X5 §2.1](../X-tong-hop/X5-runbook-thu-tu-buoc.md#21-ec2-bị-chiếm).

## 5. Cặp dễ lẫn

| Cặp | Câu hỏi để tách | So sánh đầy đủ |
|---|---|---|
| Config remediation, SSM Automation, Lambda, Step Functions | Bao nhiêu bước, có chờ duyệt không? | [X1 §9](../X-tong-hop/X1-so-sanh-dich-vu.md#9-bộ-máy-tự-động-khắc-phục) |
| SRT, CIRT, AWS Security Incident Response, Trust & Safety | DDoS, sự cố chung, hay báo cáo lạm dụng? | [X1 §10](../X-tong-hop/X1-so-sanh-dich-vu.md#10-ai-giúp-được-gì-khi-có-sự-cố) |
| Security group, NACL, Deny IAM khi cô lập | Cắt cái gì, ảnh hưởng tới ai? | [X1 §11](../X-tong-hop/X1-so-sanh-dich-vu.md#11-chọn-lớp-cô-lập) |
| Governance, compliance, legal hold | Ai gỡ được, có ngày hết hạn không? | [X1 §28](../X-tong-hop/X1-so-sanh-dich-vu.md#28-các-cơ-chế-khoá-chống-xoá) |
| Tabletop, sample finding, FIS, Resilience Hub | Muốn chứng minh người, đường ống hay hệ thống? | [2.1 §5.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#51-chọn-cách-thử-theo-thứ-muốn-chứng-minh) |
| Stop condition và safety lever của FIS | Một thí nghiệm hay mọi thí nghiệm? | [2.1 §5.3](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#53-aws-fis-cho-ứng-cứu-sự-cố) |

**Dấu hiệu trong đề → hướng nghĩ:**

| Đề nói | Nghĩ tới |
|---|---|
| "preserve evidence", "forensic" | Không terminate; RAM rồi snapshot; tài khoản riêng ([2.2 §1](../D2-incident-response/2.2-phan-ung-su-co.md#1-thu-và-giữ-bằng-chứng)) |
| "existing connections are still active" | Tracked connection, NACL ([2.2 §4.2](../D2-incident-response/2.2-phan-ung-su-co.md#42-chọn-lớp-cô-lập)) |
| "credentials used outside AWS" | Deny trên role, thu hồi phiên ([2.2 §5.2](../D2-incident-response/2.2-phan-ung-su-co.md#52-credentials-của-instance-role-bị-dùng-ngoài-máy)) |
| "test the plan without impact" | Tabletop, sample finding ([2.1 §5.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#51-chọn-cách-thử-theo-thứ-muốn-chứng-minh)) |
| "approval before remediation" | `aws:approve`, hoặc chờ token ở Step Functions ([2.1 §6.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#61-chọn-bộ-máy-chạy)) |
| "which objects were accessed" | S3 data events ([2.2 TH6](../D2-incident-response/2.2-phan-ung-su-co.md#tình-huống-6-không-chứng-minh-được-file-nào-đã-bị-lấy)) |

Đầy đủ: [X2 Domain 2](../X-tong-hop/X2-tu-khoa-de.md#3-domain-2--incident-response-14).

## 6. Liên hệ với domain khác

| Domain | Chỗ nối |
|---|---|
| [D1](../D1-detection/00-tong-quan-domain.md) | Nguồn finding và log; suppression rule rộng tạo điểm mù ([1.1 §4.6](../D1-detection/1.1-giam-sat-canh-bao.md#46-danh-sách-tin-cậy-danh-sách-đe-doạ-và-suppression-rule), [1.2 §1.1](../D1-detection/1.2-logging.md#11-từ-mối-đe-doạ-ra-nguồn-log)) |
| [D3](../D3-infrastructure-security/00-tong-quan-domain.md) | NACL, security group, tracked connection; IMDSv2 chặn đường lấy credentials ([3.3 §1.3](../D3-infrastructure-security/3.3-bao-mat-mang.md#13-kết-nối-được-theo-dõi-và-không-được-theo-dõi), [3.2 §1.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#14-bắt-buộc-imdsv2)) |
| [D4](../D4-iam/00-tong-quan-domain.md) | Thu hồi phiên, đường leo thang đặc quyền ([4.2 §8.2](../D4-iam/4.2-phan-quyen.md#82-thu-hồi-phiên-đang-sống), [4.2 §8.3](../D4-iam/4.2-phan-quyen.md#83-các-đường-leo-thang-đặc-quyền-qua-iam)) |
| [D5](../D5-data-protection/00-tong-quan-domain.md) | Object Lock cho bằng chứng, chia sẻ snapshot, vault air-gapped ([5.2 §5.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#51-s3-object-lock), [5.2 §4.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#41-quy-trình-chuẩn), [5.2 §8.5](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#85-logically-air-gapped-vault-và-multi-party-approval)) |
| [D6](../D6-governance/00-tong-quan-domain.md) | Break-glass, quản lý root tập trung, SCP bảo vệ đồ nghề ứng cứu ([6.1 §8](../D6-governance/6.1-quan-ly-da-tai-khoan.md#8-root-user-và-break-glass), [2.1 §3.4](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#34-bảo-vệ-chính-bộ-đồ-nghề-ứng-cứu)) |

## 7. Lab liên quan

| Lab | Luyện được gì |
|---|---|
| [L06](../labs/L06-co-lap-ec2-thu-bang-chung.md) | Cô lập EC2, chặn credentials, thu bằng chứng, niêm phong (2.1.2, 2.2.1, 2.2.4) |
| [L05](../labs/L05-guardduty-eventbridge.md) | Đọc finding, phân biệt mẫu và thật (2.2.3) |

## 8. Thứ tự đọc đề xuất

1. [X5: nguyên tắc xếp thứ tự](../X-tong-hop/X5-runbook-thu-tu-buoc.md#1-nguyên-tắc-xếp-thứ-tự): một trang, đọc trước để có khung.
2. [2.2 §4](../D2-incident-response/2.2-phan-ung-su-co.md#4-nguyên-tắc-cô-lập-diệt-và-phục-hồi) rồi [2.2 §5.1](../D2-incident-response/2.2-phan-ung-su-co.md#51-ec2-bị-chiếm) tới [2.2 §5.4](../D2-incident-response/2.2-phan-ung-su-co.md#54-phiên-của-role-hoặc-người-dùng-sso-bị-lộ): EC2, credentials, access key, phiên.
3. [2.2 §3](../D2-incident-response/2.2-phan-ung-su-co.md#3-xác-minh-finding-phạm-vi-và-tác-động): skill mới, cách đọc finding.
4. [2.2 §1](../D2-incident-response/2.2-phan-ung-su-co.md#1-thu-và-giữ-bằng-chứng) và [2.2 §6](../D2-incident-response/2.2-phan-ung-su-co.md#6-phục-hồi-từ-bản-sao-lưu-sạch), sau đó làm [L06](../labs/L06-co-lap-ec2-thu-bang-chung.md).
5. [2.1 §3](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#3-chuẩn-bị-quyền-và-tài-khoản-trước-sự-cố) và [2.1 §4](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#4-chuẩn-bị-dịch-vụ-và-đầu-mối-hỗ-trợ): giờ mới thấy vì sao phải chuẩn bị.
6. [2.1 §5](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#5-kiểm-thử-kế-hoạch) và [2.1 §6](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#6-tự-động-khắc-phục): kiểm thử, tự động hoá.
7. [2.2 §5.5](../D2-incident-response/2.2-phan-ung-su-co.md#55-s3-bị-công-khai-hoặc-bị-đọc-trộm) tới [2.2 §5.12](../D2-incident-response/2.2-phan-ung-su-co.md#512-bedrock-bị-lạm-dụng): các loại sự cố còn lại, học theo bảng.
8. Tự sắp lại các runbook ở [X5 §2](../X-tong-hop/X5-runbook-thu-tu-buoc.md#2-ứng-cứu-sự-cố) và ghép bảng ở [X5 §9](../X-tong-hop/X5-runbook-thu-tu-buoc.md#9-bảng-ghép-cặp).

## 9. Tự kiểm nhanh

- Kể các bước xử lý EC2 bị chiếm và nói vì sao tách khỏi Auto Scaling group phải làm sớm. ([X5 §2.1](../X-tong-hop/X5-runbook-thu-tu-buoc.md#21-ec2-bị-chiếm))
- Đã gắn security group cách ly mà máy vẫn gửi dữ liệu ra ngoài: ba thứ cần kiểm? ([2.1 TH3](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#tình-huống-3-cách-ly-rồi-mà-máy-vẫn-gửi-dữ-liệu-ra-ngoài))
- Đã thu hồi phiên mà vẫn thấy lời gọi thành công: đọc `userIdentity` để kết luận thế nào? ([2.2 TH3](../D2-incident-response/2.2-phan-ung-su-co.md#tình-huống-3-đã-thu-hồi-phiên-mà-vẫn-thấy-lời-gọi-lạ))
- `resourceRole` là `ACTOR` và `TARGET` dẫn tới hai hướng xử lý nào? ([2.2 §3.2](../D2-incident-response/2.2-phan-ung-su-co.md#32-đọc-một-finding-guardduty))
- Finding báo credentials bị dùng ngoài AWS nhưng IP là của công ty: xác minh và suppress ra sao cho hẹp? ([2.2 TH4](../D2-incident-response/2.2-phan-ung-su-co.md#tình-huống-4-finding-lộ-credentials-nhưng-ip-là-của-công-ty))
- Cô lập máy mà vẫn giữ được Systems Manager: cần chừa đường mạng nào và quyền nào? ([2.2 TH1](../D2-incident-response/2.2-phan-ung-su-co.md#tình-huống-1-cô-lập-xong-thì-ssm-mất-kết-nối))
- Trust policy break-glass có điều kiện MFA: người đi qua một role khác bị gì, vì sao? ([2.1 TH2](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#tình-huống-2-người-ứng-cứu-không-assume-được-role-break-glass))
- Shield Advanced đã đăng ký mà SRT không gọi: thiếu gì? ([2.1 TH4](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#tình-huống-4-srt-không-gọi-khi-bị-tấn-công))
- Object S3 bị ghi đè bằng SSE-C: AWS giải mã giúp được không, còn cách nào? ([2.2 §5.6](../D2-incident-response/2.2-phan-ung-su-co.md#56-ransomware-trên-s3-và-sse-c))

---

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
