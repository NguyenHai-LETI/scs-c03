# 🏛️ Tổng quan Domain 6 — Security Foundations and Governance (14%)

> 3 task, 12 skill · khoảng 7 trên 50 câu tính điểm (suy từ trọng số, AWS không công bố số câu) · [Tổng quan kỳ thi](../00-tong-quan-scs-c03.md)

Phần gần SAP nhất. Đọc nhanh phần khái niệm, dành thời gian cho giới hạn, thứ tự bật và lỗi.

## 1. Domain này kiểm gì

1. **Đặt luật cho cả tổ chức:** Organizations, Control Tower, organization policy, delegated administrator, root ([6.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md)).
2. **Triển khai theo luật:** IaC, kiểm template, StackSets, tag, Firewall Manager, chia sẻ tài nguyên ([6.2](../D6-governance/6.2-trien-khai-an-toan.md)).
3. **Chứng minh đang theo luật:** Config, Security Hub CSPM, bằng chứng, đánh giá kiến trúc ([6.3](../D6-governance/6.3-danh-gia-tuan-thu.md)).

Đọc động từ trong đề trước. "Prevent" cần thứ chặn thật (SCP, RCP, declarative policy, Hook). "Detect" cấu hình sai thường là Config hoặc Security Hub CSPM. "Remediate" thường là Config kèm SSM Automation; finding của Security Hub CSPM thì đi qua EventBridge.

## 2. Bản đồ task → skill → file

| Task | Skill | Nội dung | Đọc ở |
|---|---|---|---|
| 6.1 | 6.1.1 | Dựng và cấu hình Organizations | [6.1 §1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#1-dựng-và-cấu-hình-aws-organizations) |
| 6.1 | 6.1.2 | Control Tower, control tuỳ chọn và tuỳ chỉnh | [6.1 §2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#2-aws-control-tower) |
| 6.1 | 6.1.3 | SCP, RCP, declarative policy, AI opt-out | [6.1 §3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#3-chọn-loại-organization-policy), [6.1 §4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#4-scp-cho-bảo-mật), [6.1 §5](../D6-governance/6.1-quan-ly-da-tai-khoan.md#5-rcp-và-data-perimeter), [6.1 §6](../D6-governance/6.1-quan-ly-da-tai-khoan.md#6-declarative-policy-và-các-policy-cấu-hình) |
| 6.1 | 6.1.4 | Quản lý tập trung dịch vụ bảo mật | [6.1 §7](../D6-governance/6.1-quan-ly-da-tai-khoan.md#7-quản-lý-tập-trung-dịch-vụ-bảo-mật) |
| 6.1 | 6.1.5 | Root user và break-glass | [6.1 §8](../D6-governance/6.1-quan-ly-da-tai-khoan.md#8-root-user-và-break-glass) |
| 6.2 | 6.2.1 | IaC, Guard, cfn-lint, Hooks, StackSets | [6.2 §1](../D6-governance/6.2-trien-khai-an-toan.md#1-quyền-triển-khai-ai-được-làm-gì), [6.2 §2](../D6-governance/6.2-trien-khai-an-toan.md#2-bảo-vệ-stack-và-secret-trong-template), [6.2 §3](../D6-governance/6.2-trien-khai-an-toan.md#3-kiểm-template-trước-khi-triển-khai), [6.2 §4](../D6-governance/6.2-trien-khai-an-toan.md#4-stacksets-triển-khai-ra-nhiều-tài-khoản) |
| 6.2 | 6.2.2 | Tag | [6.2 §5](../D6-governance/6.2-trien-khai-an-toan.md#5-tag-chuẩn-hoá-bắt-buộc-và-nhóm-tài-nguyên) |
| 6.2 | 6.2.3 | Firewall Manager và cấu hình từ một nguồn | [6.2 §6](../D6-governance/6.2-trien-khai-an-toan.md#6-firewall-manager-và-cấu-hình-từ-một-nguồn) |
| 6.2 | 6.2.4 | RAM, Service Catalog | [6.2 §7](../D6-governance/6.2-trien-khai-an-toan.md#7-aws-ram-chia-sẻ-tài-nguyên), [6.2 §8](../D6-governance/6.2-trien-khai-an-toan.md#8-service-catalog-chia-sẻ-cách-triển-khai) |
| 6.3 | 6.3.1 | Rule, remediation, thông báo | [6.3 §1](../D6-governance/6.3-danh-gia-tuan-thu.md#1-aws-config-ghi-cấu-hình-và-chấm-rule), [6.3 §2](../D6-governance/6.3-danh-gia-tuan-thu.md#2-sửa-tự-động-remediation), [6.3 §3](../D6-governance/6.3-danh-gia-tuan-thu.md#3-gửi-thông-báo), [6.3 §4](../D6-governance/6.3-danh-gia-tuan-thu.md#4-config-cho-nhiều-tài-khoản), [6.3 §5](../D6-governance/6.3-danh-gia-tuan-thu.md#5-security-hub-cspm) |
| 6.3 | 6.3.2 | Audit Manager, Artifact | [6.3 §6](../D6-governance/6.3-danh-gia-tuan-thu.md#6-thu-thập-bằng-chứng-audit-manager-và-artifact) |
| 6.3 | 6.3.3 | Well-Architected Tool, Trusted Advisor | [6.3 §7](../D6-governance/6.3-danh-gia-tuan-thu.md#7-đánh-giá-kiến-trúc) |

Domain này không có skill nào mới ở C03.

## 3. Dịch vụ nối với nhau thế nào

```mermaid
flowchart TD
  ORG["Organizations"] --> CT["Control Tower"]
  ORG --> POL["SCP, RCP, declarative policy, tag policy"]
  ORG -->|"delegated admin"| SEC["Security Tooling"]
  CT -->|"preventive"| POL
  CT -->|"proactive"| HOOK["CloudFormation Hooks"]
  CT -->|"detective"| CFG["AWS Config"]
  GIT["Template + Guard trong CI"] --> HOOK
  HOOK --> SS["Stack, StackSets"]
  SS --> ACC["Tài khoản thành viên"]
  POL -->|"chặn"| ACC
  RAM["AWS RAM, Service Catalog"] --> ACC
  FMS["Firewall Manager"] -->|"cần Config"| CFG
  FMS --> ACC
  ACC -->|"cấu hình"| CFG
  CFG --> SH["Security Hub CSPM"]
  SEC --> SH
  CFG -->|"remediation"| SSM["SSM Automation"]
  SSM --> ACC
  CFG --> AM["Audit Manager"]
```

## 4. Ý cốt lõi phải nhớ

1. **SCP không giới hạn ba thứ:** management account, service-linked role, principal ngoài tổ chức. Delegated administrator **vẫn** bị giới hạn. ([6.1 §4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#4-scp-cho-bảo-mật), [6.1 Bẫy](../D6-governance/6.1-quan-ly-da-tai-khoan.md#bẫy-thường-gặp))
2. **Người ngoài chạm vào resource của mình là việc của RCP**, và chỉ với dịch vụ RCP hỗ trợ. ([6.1 §5.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#51-rcp-giải-quyết-việc-scp-không-làm-được), [6.1 §5.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#52-dịch-vụ-hỗ-trợ))
3. **Declarative policy khoá giá trị cấu hình ở control plane**, nên áp cả management account và service-linked role. Với IMDSv2 cần `http_tokens_enforced`, không chỉ `http_tokens`. ([6.1 §6.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#61-vì-sao-khác-scp), [6.1 §6.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#62-policy-cho-ec2))
4. **Trusted access, delegated administrator, delegation policy là ba thứ khác nhau.** ([6.1 §1.5](../D6-governance/6.1-quan-ly-da-tai-khoan.md#15-trusted-access-và-hai-kiểu-uỷ-quyền))
5. **Dịch vụ bảo mật bật theo từng Region.** Với GuardDuty, chỉ định admin ở mỗi Region và dùng `ALL` để phủ tài khoản có sẵn. ([6.1 §7.3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#73-ví-dụ-bật-guardduty-cho-cả-tổ-chức))
6. **Preventive chặn, detective báo, proactive chỉ thấy CloudFormation.** ([6.1 §2.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#24-ba-kiểu-control))
7. **Đừng sửa tay SCP `aws-guardrails-*`.** Đó là drift; tạo SCP riêng hoặc dùng control có tham số. ([6.1 §2.7](../D6-governance/6.1-quan-ly-da-tai-khoan.md#27-drift))
8. **Root ở tài khoản thành viên:** xoá credentials, dùng `sts:AssumeRoot` tối đa 900 giây với một task policy. ([6.1 §8.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#81-quản-lý-root-tập-trung), [6.1 §8.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#82-stsassumeroot-và-task-policy))
9. **StackSets service-managed tự phủ tài khoản mới nhưng không vào management account.** ([6.2 §4.1](../D6-governance/6.2-trien-khai-an-toan.md#41-hai-mô-hình-quyền))
10. **Bốn cơ chế bảo vệ stack chặn bốn việc khác nhau.** Stack policy chỉ xét lúc update. ([6.2 §2.1](../D6-governance/6.2-trien-khai-an-toan.md#21-bốn-cơ-chế-bảo-vệ-mỗi-cái-chặn-một-việc))
11. **Tag policy kiểm key và giá trị; tự nó không chặn tài nguyên thiếu tag.** Bắt có tag với mọi đường gọi thì dùng SCP với `Null`, mỗi tag một statement. Riêng IaC, `report_required_tag_for` kèm CloudFormation Hook ở chế độ `FAIL` chặn được stack thiếu tag. ([6.2 §5.2](../D6-governance/6.2-trien-khai-an-toan.md#52-tag-policy), [6.2 §5.3](../D6-governance/6.2-trien-khai-an-toan.md#53-buộc-có-tag-bằng-scp))
12. **Config phát hiện sau khi tạo.** Role remediation phải tin `ssm.amazonaws.com`, và rule của Security Hub không gắn remediation được. ([6.3 §1.4](../D6-governance/6.3-danh-gia-tuan-thu.md#14-detective-và-proactive), [6.3 §2.1](../D6-governance/6.3-danh-gia-tuan-thu.md#21-cơ-chế), [6.3 §5.4](../D6-governance/6.3-danh-gia-tuan-thu.md#54-từ-finding-tới-hành-động))

## 5. Cặp dễ lẫn

| Cặp | Câu hỏi để tách | So sánh đầy đủ |
|---|---|---|
| SCP, RCP, declarative policy | Giới hạn người của mình, resource của mình, hay giá trị cấu hình? | [X1 §17](../X-tong-hop/X1-so-sanh-dich-vu.md#17-các-loại-policy) |
| Config, Audit Manager, Artifact, Trusted Advisor, Well-Architected | Bằng chứng về ai, đánh giá cái gì? | [X1 §31](../X-tong-hop/X1-so-sanh-dich-vu.md#31-config-audit-manager-artifact-trusted-advisor-well-architected) |
| Organization rule, conformance pack, aggregator | Đẩy một rule, đẩy cả bộ, hay chỉ xem? | [X1 §32](../X-tong-hop/X1-so-sanh-dich-vu.md#32-organization-rule-conformance-pack-aggregator) |
| Firewall Manager, StackSets, RAM, Service Catalog | Ép cấu hình, rải bản sao, dùng chung, hay cho tự chọn? | [X1 §33](../X-tong-hop/X1-so-sanh-dich-vu.md#33-firewall-manager-stacksets-ram-service-catalog) |
| cfn-lint, Guard, Hooks; các cơ chế bảo vệ stack | Kiểm ở đâu, chặn việc gì? | [X1 §34](../X-tong-hop/X1-so-sanh-dich-vu.md#34-kiểm-template-và-bảo-vệ-stack) |
| Preventive, detective, proactive | Trước, sau, hay lúc triển khai? | [X1 §35](../X-tong-hop/X1-so-sanh-dich-vu.md#35-preventive-detective-proactive-và-chuyện-tag) |
| Trusted access, delegated administrator, delegation policy | Cho dịch vụ hay cho tài khoản? | [X1 §36](../X-tong-hop/X1-so-sanh-dich-vu.md#36-trusted-access-delegated-administrator-delegation-policy) |

## 6. Liên hệ với domain khác

| Domain | Chỗ nối |
|---|---|
| [D1](../D1-detection/00-tong-quan-domain.md) | Organization trail, conformance pack, central configuration nay là cách cũ ([1.2 §2.2](../D1-detection/1.2-logging.md#22-organization-trail), [1.1 §7.1](../D1-detection/1.1-giam-sat-canh-bao.md#71-config-conformance-pack), [1.1 §3.4](../D1-detection/1.1-giam-sat-canh-bao.md#34-bật-cho-cả-tổ-chức-central-configuration-đã-thành-cách-cũ)) |
| [D2](../D2-incident-response/00-tong-quan-domain.md) | Config remediation, break-glass, SCP bảo vệ role ứng cứu ([2.1 §6.4](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#64-aws-config-remediation), [2.1 §3.3](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#33-break-glass), [2.1 §3.4](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#34-bảo-vệ-chính-bộ-đồ-nghề-ứng-cứu)) |
| [D3](../D3-infrastructure-security/00-tong-quan-domain.md) | Firewall Manager quản WAF, SG, Network Firewall; Bedrock policy của Organizations ([3.1 §9.3](../D3-infrastructure-security/3.1-bao-mat-edge.md#93-rule-waf-của-bên-thứ-ba), [3.2 §9.3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#93-bắt-buộc-dùng-guardrail)) |
| [D4](../D4-iam/00-tong-quan-domain.md) | Cách SCP và RCP tham gia đánh giá request ([4.2 §1.1](../D4-iam/4.2-phan-quyen.md#11-các-loại-policy), [4.2 §1.4](../D4-iam/4.2-phan-quyen.md#14-khác-tài-khoản-cả-hai-bên-phải-cho-phép)) |
| [D5](../D5-data-protection/00-tong-quan-domain.md) | Ép TLS cho cả tổ chức, AWS Backup nhiều tài khoản ([5.1 §3.2](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#32-áp-cho-cả-tổ-chức), [5.2 §8.3](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#83-copy-sang-tài-khoản-khác)) |

## 7. Lab liên quan

| Lab | Luyện được gì |
|---|---|
| [L10](../labs/L10-config-remediation-guard.md) | Config rule, remediation hỏng vì thiếu quyền, luật Guard và script CI (6.2.1, 6.3.1) |
| [L01](../labs/L01-iam-danh-gia-policy.md) | Thấy "trần" khác "cấp" bằng boundary, cùng cách suy luận với SCP (nền cho 6.1.3) |

SCP, RCP và Control Tower chưa có lab: cần cả một tổ chức thử nghiệm. Luyện bằng cách đọc mẫu ở [6.1 §4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#4-scp-cho-bảo-mật) và [6.1 §5](../D6-governance/6.1-quan-ly-da-tai-khoan.md#5-rcp-và-data-perimeter) rồi tự nói ai bị chặn, ai không.

## 8. Thứ tự đọc đề xuất

1. [6.1 §3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#3-chọn-loại-organization-policy), [6.1 §4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#4-scp-cho-bảo-mật), [6.1 §5](../D6-governance/6.1-quan-ly-da-tai-khoan.md#5-rcp-và-data-perimeter), [6.1 §6](../D6-governance/6.1-quan-ly-da-tai-khoan.md#6-declarative-policy-và-các-policy-cấu-hình): chọn và đọc policy, phần đáng điểm nhất.
2. [6.1 §1.5](../D6-governance/6.1-quan-ly-da-tai-khoan.md#15-trusted-access-và-hai-kiểu-uỷ-quyền) và [6.1 §7](../D6-governance/6.1-quan-ly-da-tai-khoan.md#7-quản-lý-tập-trung-dịch-vụ-bảo-mật): uỷ quyền và bật dịch vụ cho cả tổ chức.
3. [6.1 §8](../D6-governance/6.1-quan-ly-da-tai-khoan.md#8-root-user-và-break-glass): root và break-glass.
4. [6.1 §2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#2-aws-control-tower): Control Tower, chú ý enroll và drift.
5. [6.3 §1](../D6-governance/6.3-danh-gia-tuan-thu.md#1-aws-config-ghi-cấu-hình-và-chấm-rule) tới [6.3 §5](../D6-governance/6.3-danh-gia-tuan-thu.md#5-security-hub-cspm), sau đó làm [L10](../labs/L10-config-remediation-guard.md).
6. [6.2 §2](../D6-governance/6.2-trien-khai-an-toan.md#2-bảo-vệ-stack-và-secret-trong-template), [6.2 §3](../D6-governance/6.2-trien-khai-an-toan.md#3-kiểm-template-trước-khi-triển-khai), [6.2 §4](../D6-governance/6.2-trien-khai-an-toan.md#4-stacksets-triển-khai-ra-nhiều-tài-khoản), [6.2 §5](../D6-governance/6.2-trien-khai-an-toan.md#5-tag-chuẩn-hoá-bắt-buộc-và-nhóm-tài-nguyên): IaC và tag.
7. [6.2 §6](../D6-governance/6.2-trien-khai-an-toan.md#6-firewall-manager-và-cấu-hình-từ-một-nguồn), [6.2 §7](../D6-governance/6.2-trien-khai-an-toan.md#7-aws-ram-chia-sẻ-tài-nguyên), [6.2 §8](../D6-governance/6.2-trien-khai-an-toan.md#8-service-catalog-chia-sẻ-cách-triển-khai), [6.3 §6](../D6-governance/6.3-danh-gia-tuan-thu.md#6-thu-thập-bằng-chứng-audit-manager-và-artifact), [6.3 §7](../D6-governance/6.3-danh-gia-tuan-thu.md#7-đánh-giá-kiến-trúc): chọn đúng công cụ.
8. Chốt bằng [X2 Domain 6](../X-tong-hop/X2-tu-khoa-de.md#7-domain-6--security-foundations-and-governance-14), [X3 Organizations](../X-tong-hop/X3-so-lieu-gioi-han.md#3-organizations-và-công-cụ-quản-trị) và [X5 bật dịch vụ cho cả tổ chức](../X-tong-hop/X5-runbook-thu-tu-buoc.md#5-bật-dịch-vụ-cho-cả-tổ-chức).

> Audit Manager đã đóng với khách mới nhưng exam guide vẫn nêu. Biết cả vai trò cũ lẫn hướng thay thế: [6.3 §6.2](../D6-governance/6.3-danh-gia-tuan-thu.md#62-aws-audit-manager). Các thay đổi tương tự: [X2 §8](../X-tong-hop/X2-tu-khoa-de.md#8-đáp-án-cũ-nay-đã-đổi).

## 9. Tự kiểm nhanh

- Admin của một tài khoản bị từ chối: thông báo khác nhau thế nào giữa Deny tường minh và thiếu Allow trong SCP? ([6.1 TH1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#tình-huống-1-admin-tài-khoản-bị-từ-chối-không-rõ-scp-nào))
- SCP Region deny vì sao dùng `NotAction`, và quên phần đó thì hỏng gì? ([6.1 §4.3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#43-mẫu-chỉ-cho-dùng-một-số-region))
- Đã có SCP bắt IMDSv2 mà vẫn có máy IMDSv1: ba nguyên nhân? ([6.1 TH5](../D6-governance/6.1-quan-ly-da-tai-khoan.md#tình-huống-5-đã-có-scp-imdsv2-mà-vẫn-xuất-hiện-instance-imdsv1))
- Enroll tài khoản vào Control Tower hỏng vì Config: thứ gì còn sót? ([6.1 §2.3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#23-vướng-config-khi-enroll), [6.1 TH3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#tình-huống-3-enroll-tài-khoản-vào-control-tower-thất-bại))
- Bucket policy khoá hết mọi người ở tài khoản thành viên: mở lại bằng cách nào mà không khôi phục mật khẩu root? ([6.1 TH6](../D6-governance/6.1-quan-ly-da-tai-khoan.md#tình-huống-6-không-mở-được-bucket-bị-khoá-bằng-assumeroot))
- StackSet báo `SUCCEEDED` nhưng có instance `OUTDATED`: đọc ở đâu, vì sao? ([6.2 TH1](../D6-governance/6.2-trien-khai-an-toan.md#tình-huống-1-stackset-outdated-ở-một-số-tài-khoản))
- Guard trong CI đã chặn, vì sao vẫn cần Hook? ([6.2 §3.1](../D6-governance/6.2-trien-khai-an-toan.md#31-công-cụ-nào-kiểm-gì), [6.2 §3.5](../D6-governance/6.2-trien-khai-an-toan.md#35-cloudformation-hooks-chốt-phía-aws))
- RAM share không hiện ở tài khoản nhận: kiểm gì, và lệnh sửa có rủi ro gì? ([6.2 TH5](../D6-governance/6.2-trien-khai-an-toan.md#tình-huống-5-ram-share-không-thấy-ở-tài-khoản-nhận))
- Remediation báo `FAILED` rồi ngừng chạy: vì sao ngừng, làm sao chạy lại? ([6.3 TH2](../D6-governance/6.3-danh-gia-tuan-thu.md#tình-huống-2-remediation-báo-failed))
- Control hiện "Unknown" khác "No data" ở điểm nào? ([6.3 §5.3](../D6-governance/6.3-danh-gia-tuan-thu.md#53-đọc-trạng-thái))

---

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
