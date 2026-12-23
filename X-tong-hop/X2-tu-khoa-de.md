# 🔑 X2 — Từ khoá đề → đáp án

> Gộp từ 16 file task, đã bỏ trùng. Cách dùng: đọc câu đề, gạch **từ giới hạn** ([mục 1](#1-từ-giới-hạn-đọc-trước-khi-xem-phương-án)), rồi tra cụm từ kỹ thuật theo domain. Từ khoá chỉ gợi hướng; vẫn phải đối chiếu mọi ràng buộc trong đề.
> So sánh song song các dịch vụ: [X1](X1-so-sanh-dich-vu.md). Cột "Task" dẫn về phần giải thích đầy đủ.

## 📋 Mục lục

- [1. Từ giới hạn: đọc trước khi xem phương án](#1-từ-giới-hạn-đọc-trước-khi-xem-phương-án)
- [2. Domain 1 — Detection (16%)](#2-domain-1--detection-16)
- [3. Domain 2 — Incident Response (14%)](#3-domain-2--incident-response-14)
- [4. Domain 3 — Infrastructure Security (18%)](#4-domain-3--infrastructure-security-18)
- [5. Domain 4 — Identity and Access Management (20%)](#5-domain-4--identity-and-access-management-20)
- [6. Domain 5 — Data Protection (18%)](#6-domain-5--data-protection-18)
- [7. Domain 6 — Security Foundations and Governance (14%)](#7-domain-6--security-foundations-and-governance-14)
- [8. Đáp án cũ nay đã đổi](#8-đáp-án-cũ-nay-đã-đổi)

## 1. Từ giới hạn: đọc trước khi xem phương án

Hai phương án cùng đúng kỹ thuật thì từ giới hạn quyết định. Tìm nó trước, thường nằm ở câu cuối.

| Từ trong đề | Đọc là | Nghiêng về | Loại |
|---|---|---|---|
| "least operational overhead", "minimal effort" | Ít thứ phải tự vận hành nhất | Tính năng managed: managed rotation, managed rule, centralization rule, Athena | Lambda tự viết, EC2 tự dựng, cron |
| "most secure" | Bỏ được rủi ro, không chỉ giảm | Credentials tạm, Deny tường minh, private, MFA chống phishing | Access key dài hạn, `*`, mở Internet rồi lọc |
| "least privilege" | Vừa đủ action, resource, điều kiện | ARN cụ thể và condition | `FullAccess`, `iam:PassRole` trên `*` |
| "without changing the application", "no code changes" | Làm ở lớp trước hoặc dưới ứng dụng | CloudFront response headers policy, WAF, ALB redirect, EBS encryption by default | SDK mã hoá phía client, sửa code |
| "centrally", "across all accounts" | Một nơi quản cho cả tổ chức | Organizations policy, delegated admin, Firewall Manager, Identity Center | Làm từng tài khoản |
| "current and future accounts", "new accounts automatically" | Phải tự phủ tài khoản mới | Organization trail, auto-enable `ALL`, StackSets service-managed | Auto-enable `NEW` (sót tài khoản cũ), StackSets self-managed |
| "near real time" | Giây tới vài phút | Subscription filter, Firehose, EventBridge | Export task, S3 server access log |
| "immediately", "as soon as" | Phản ứng theo sự kiện | EventBridge; vô hiệu khoá key; NACL | Quét theo lịch, chờ hết hạn phiên |
| "immutable", "WORM", "cannot be deleted by anyone, including root" | Không ai gỡ được | Object Lock **compliance**, Vault Lock compliance | Governance, versioning, MFA Delete, bucket policy |
| "prevent", "ensure … cannot" | Chặn trước khi xảy ra | SCP, RCP, declarative policy, Hooks | Config, GuardDuty, Security Hub CSPM |
| "detect", "identify", "alert" | Chỉ cần biết | Config, GuardDuty, Access Analyzer, Macie | SCP |
| "automatically remediate" | Phát hiện **và** sửa | Config remediation, EventBridge với SSM Automation | Chỉ SNS, chỉ báo cáo |
| "enforce", "require" | Phải có câu Deny hoặc chế độ chặn | Deny với condition, `Enforce`, `must_encrypt` | Đặt mặc định, `Warn`, `should_encrypt` |
| "FIRST", "initial step" | Việc đầu tiên, không phải việc triệt để | Vô hiệu khoá key, cô lập, giữ bằng chứng | Xoá, terminate, tìm nguyên nhân gốc |
| "preserve evidence" | Không được làm mất RAM, đĩa, log | Cô lập, snapshot, legal hold | Terminate, reboot |
| "minimal downtime", "high availability" | Đổi mà không cắt dịch vụ | Alternating users, blue/green | Single user, snapshot rồi restore |
| "most cost-effective" | Rẻ nhất **mà vẫn đủ yêu cầu** | Gateway endpoint, Bucket Key, Parameter Store, DLM | CloudHSM, Shield Advanced khi không cần |
| "without traversing the internet" | Đường mạng riêng | VPC endpoint, PrivateLink, Private IP VPN | NAT gateway, VPN qua Internet |
| "end-to-end encryption" | Mã hoá mọi chặng tới ứng dụng | TLS tới target, NLB listener TCP | TLS dừng ở ALB, chỉ MACsec |
| "long-term credentials are not allowed" | Chỉ credentials tạm | Role, OIDC, Roles Anywhere, Identity Center | IAM user, access key |
| "customer controls the key" | Cần sửa key policy, tắt, xoay | Customer managed key | AWS managed key |

**Ba lỗi đọc hay gặp:**

- "Prevent" mà chọn Config. Config phát hiện sau khi tạo; bản proactive cũng chỉ trả kết quả ([6.3 §1.4](../D6-governance/6.3-danh-gia-tuan-thu.md#14-detective-và-proactive)).
- "Least operational overhead" mà bỏ qua yêu cầu còn lại. Đáp án managed nhưng không đủ yêu cầu vẫn sai.
- "Encrypted by default" không phải "must be encrypted". Mặc định thì request vẫn ghi đè được ([5.2 §2.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#22-mã-hoá-mặc-định-không-phải-là-bắt-buộc)).

## 2. Domain 1 — Detection (16%)

### Phát hiện mối đe doạ

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "continuously monitor for malicious activity", "without enabling VPC Flow Logs" | GuardDuty | Đọc luồng log riêng | [1.1 §4.1](../D1-detection/1.1-giam-sat-canh-bao.md#41-nguồn-nền-tảng-không-cần-bật-log) |
| "EC2 credentials used from outside AWS" | GuardDuty `InstanceCredentialExfiltration.OutsideAWS` | Finding dựng sẵn | [2.2 §5.2](../D2-incident-response/2.2-phan-ung-su-co.md#52-credentials-của-instance-role-bị-dùng-ngoài-máy) |
| "process-level visibility", "reverse shell in a container" | GuardDuty Runtime Monitoring | Chỉ agent thấy bên trong máy | [1.1 §4.2](../D1-detection/1.1-giam-sat-canh-bao.md#42-protection-plan) |
| "scan uploaded files for malware" | Malware Protection for S3 | Không cần bật GuardDuty; không tự cách ly file | [5.2 §9.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#91-guardduty-malware-protection) |
| "correlate signals into an attack sequence" | GuardDuty Extended Threat Detection | Ghép nhiều tín hiệu | [1.1 §4.5](../D1-detection/1.1-giam-sat-canh-bao.md#45-extended-threat-detection) |
| "expected activity keeps generating findings", "keep a record" | Suppression rule hẹp | Vẫn sinh finding, tự lưu kho | [1.1 §4.6](../D1-detection/1.1-giam-sat-canh-bao.md#46-danh-sách-tin-cậy-danh-sách-đe-doạ-và-suppression-rule) |
| "never generate findings for these IPs" | Trusted IP, entity list | Finding không sinh ra | [1.1 §4.6](../D1-detection/1.1-giam-sat-canh-bao.md#46-danh-sách-tin-cậy-danh-sách-đe-doạ-và-suppression-rule) |
| "discover PII across all S3 buckets" | Macie automated discovery | Lấy mẫu trải đều | [1.1 §5.1](../D1-detection/1.1-giam-sat-canh-bao.md#51-macie) |
| "company-specific identifier format" | Macie custom data identifier | Mẫu dựng sẵn không biết định dạng riêng | [1.1 §5.1](../D1-detection/1.1-giam-sat-canh-bao.md#51-macie) |
| "root cause", "visualize relationships", "historical" | Detective | Đồ thị hành vi tới 1 năm | [2.2 §7.1](../D2-incident-response/2.2-phan-ung-su-co.md#71-amazon-detective) |
| "score against CIS, PCI DSS, FSBP" | Security Hub CSPM | Chuẩn và điểm có sẵn | [6.3 §5](../D6-governance/6.3-danh-gia-tuan-thu.md#5-security-hub-cspm) |
| "single view of findings across Regions" | CSPM cross-Region aggregation | Gom về home Region | [1.1 §3.3](../D1-detection/1.1-giam-sat-canh-bao.md#33-gom-theo-tài-khoản-và-theo-region-là-hai-việc-khác-nhau) |
| "prioritize", "attack path", "exposure" | Security Hub (mới), gói Essentials | Tương quan nhiều dấu hiệu | [1.1 §3.1](../D1-detection/1.1-giam-sat-canh-bao.md#31-hai-dịch-vụ-cùng-tên-security-hub) |
| "analyst selects findings and triggers remediation" | Security Hub CSPM custom action | Có người quyết định | [1.1 §7.4](../D1-detection/1.1-giam-sat-canh-bao.md#74-từ-finding-tới-hành-động) |

### Metric, cảnh báo, giám sát

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "more than 5 failed logins in 5 minutes" | Metric filter + alarm | Đếm theo ngưỡng | [1.1 §6.2](../D1-detection/1.1-giam-sat-canh-bao.md#62-metric-filter-cho-sự-kiện-cloudtrail) |
| "unusual volume of API calls" | CloudTrail Insights | So với nền 28 ngày | [1.1 §6.6](../D1-detection/1.1-giam-sat-canh-bao.md#66-cloudtrail-insights) |
| "respond as soon as StopLogging is called" | EventBridge rule | Một sự kiện là đủ | [1.1 §6.7](../D1-detection/1.1-giam-sat-canh-bao.md#67-eventbridge-cho-sự-kiện-cloudtrail) |
| "reduce alarm noise", "only when both" | Composite alarm | Ghép trạng thái alarm | [1.1 §6.5](../D1-detection/1.1-giam-sat-canh-bao.md#65-composite-alarm-và-anomaly-detection) |
| "threshold varies by time of day" | CloudWatch anomaly detection | Dải bình thường theo chu kỳ | [1.1 §6.5](../D1-detection/1.1-giam-sat-canh-bao.md#65-composite-alarm-và-anomaly-detection) |
| "detect defacement", "test login flow every minute" | Synthetics canary | Chạy kịch bản như người dùng | [1.1 §2.4](../D1-detection/1.1-giam-sat-canh-bao.md#24-synthetics-canary) |
| "ensure the agent is always installed" | State Manager | Áp lại theo lịch, cả node mới | [1.1 §7.5](../D1-detection/1.1-giam-sat-canh-bao.md#75-systems-manager-state-manager) |

### Ghi log và phân tích

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "all current and future accounts", API activity | Organization trail nhiều Region | Thành viên không tắt được | [1.2 §2.2](../D1-detection/1.2-logging.md#22-organization-trail) |
| "who read the object" | CloudTrail S3 data events | Management events không có `GetObject` | [1.2 §2.4](../D1-detection/1.2-logging.md#24-event-selector-ghi-đúng-thứ-cần) |
| "requests denied by VPC endpoint policy" | CloudTrail network activity events | Log S3 thường không có | [1.2 §2.5](../D1-detection/1.2-logging.md#25-network-activity-events) |
| "prove logs were not altered" | Log file validation | Hash và chữ ký; phát hiện chứ không ngăn | [1.2 §2.6](../D1-detection/1.2-logging.md#26-kiểm-tra-tính-toàn-vẹn-của-log) |
| "centralize CloudWatch logs, least overhead" | Centralization rule | Một rule cho tổ chức, nhiều Region | [1.2 §3.2](../D1-detection/1.2-logging.md#32-centralization-rule) |
| "near real time to SIEM" | Subscription filter, Firehose | Export task chạy theo lô | [1.2 §3.3](../D1-detection/1.2-logging.md#33-subscription-filter-khác-tài-khoản) |
| "OCSF", "normalize logs from multiple sources" | Security Lake | Chuẩn hoá sẵn; custom source phải tự chuyển OCSF, Parquet | [1.2 §6.3](../D1-detection/1.2-logging.md#63-security-lake) |
| "domain names queried by instances" | Resolver query logs | Flow log không có tên miền | [1.2 §4.4](../D1-detection/1.2-logging.md#44-route-53-resolver-query-logs) |
| "traffic between VPCs through the transit gateway" | Transit gateway flow logs | Ghi ở hub, một chỗ cho nhiều VPC | [1.2 §4.3](../D1-detection/1.2-logging.md#43-transit-gateway-flow-logs) |
| "original source IP behind NAT" | Flow log có `pkt-srcaddr` | `srcaddr` là IP của interface | [1.2 §4.2](../D1-detection/1.2-logging.md#42-vpc-flow-logs) |
| "packet contents", "payload" | Traffic Mirroring | Flow log chỉ có metadata | [1.2 §4.5](../D1-detection/1.2-logging.md#45-network-firewall-và-traffic-mirroring) |
| "query logs in S3 using SQL", serverless | Athena, partition projection | Không cần nạp dữ liệu | [1.2 §7.1](../D1-detection/1.2-logging.md#71-chọn-công-cụ) |
| "full-text search", "interactive log dashboards" | OpenSearch Service | Tìm kiếm và phân tích log trên index | [1.2 §8.2](../D1-detection/1.2-logging.md#82-opensearch-service) |
| "correlate metrics and logs from multiple data sources in one dashboard" | Amazon Managed Grafana | Truy vấn và vẽ, không lưu log | [1.2 §8.3](../D1-detection/1.2-logging.md#83-amazon-managed-grafana) |

### Lỗi giám sát và ghi log

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "Lambda runs but no log group is created" | Quyền Logs ở **execution role** | Lambda ghi log bằng role này | [1.3 §3.1](../D1-detection/1.3-xu-ly-loi-giam-sat.md#31-lambda-chạy-nhưng-không-có-log) |
| "CloudWatch Logs role ARN must be set" | `cloudwatchRoleArn` của API Gateway, từng Region | Thiết lập cấp tài khoản | [1.3 §3.2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#32-api-gateway-rest-hai-loại-log-hai-loại-lỗi) |
| "bucket does not enable ACL access", CloudFront log | Bật ACL, hoặc chuyển sang v2 | Bản legacy cấp quyền bằng ACL | [1.3 §4.1](../D1-detection/1.3-xu-ly-loi-giam-sat.md#41-cloudfront-xác-định-đang-dùng-loại-log-nào) |
| "ALB access logs", bucket dùng SSE-KMS | Đổi sang SSE-S3 | Kiểu cũ của ALB chỉ hỗ trợ SSE-S3 | [1.3 §4.2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#42-elb) |
| "NLB access logs are empty", listener TCP | Flow Logs, hoặc listener TLS | NLB chỉ ghi request TLS | [1.3 §4.2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#42-elb) |
| "CloudTrail stopped delivering after key policy change" | `kms:GenerateDataKey*` cho `cloudtrail.amazonaws.com` | CloudTrail mã hoá bằng key của bạn | [1.3 §5.3](../D1-detection/1.3-xu-ly-loi-giam-sat.md#53-kms-key-policy) |
| "agent in a private subnet", "connection timeout" | Endpoint `logs`, `monitoring`, SG 443 | Lỗi mạng, không phải IAM | [1.3 §7.3](../D1-detection/1.3-xu-ly-loi-giam-sat.md#73-private-subnet-đủ-bộ-endpoint) |
| "rule never triggers for IAM API calls" | Tạo rule ở `us-east-1` | Event của dịch vụ toàn cầu nằm ở đó | [1.3 §10.2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#102-rule-không-khớp) |
| "FailedInvocations greater than zero" | Sửa quyền trên target, thêm DLQ | Rule đã khớp | [1.3 §10.3](../D1-detection/1.3-xu-ly-loi-giam-sat.md#103-khớp-rồi-mà-target-không-chạy) |
| "alarm remains in INSUFFICIENT_DATA" | Sai dimension, hoặc metric thưa | Alarm không thấy datapoint | [1.3 §9.2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#92-alarm-kẹt-ở-insufficient_data) |
| "in ALARM but no email", topic mã hoá | Customer managed key cho `cloudwatch.amazonaws.com` | Không sửa được policy của `aws/sns` | [1.3 §9.3](../D1-detection/1.3-xu-ly-loi-giam-sat.md#93-alarm-vào-alarm-mà-không-ai-nhận-tin) |
| "Security Hub controls show WARNING" | Bật ghi Config cho loại tài nguyên đó | Control dựa trên Config | [1.3 §11.2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#112-security-hub-cspm) |

## 3. Domain 2 — Incident Response (14%)

### Chuẩn bị và kiểm thử

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "view, investigate and resolve operational issues" | OpsCenter | OpsItem kèm tài nguyên và runbook | [2.1 §2.2](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#22-opscenter) |
| "repeatable, interactive analysis of logs" | SageMaker AI notebook | Truy vấn, mã, ghi chú chạy lại được | [2.1 §2.6](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#26-sagemaker-ai-notebook-cho-điều-tra) |
| "manual approval before remediation" | `aws:approve`, hoặc `.waitForTaskToken` | Automation nhiều tài khoản không dùng được `aws:approve` | [2.1 §2.5](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#25-bước-duyệt-tay-trong-automation) |
| "retries, parallel steps, long waits" | Step Functions **Standard** | Express tối đa 5 phút | [2.1 §6.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#61-chọn-bộ-máy-chạy) |
| "identity provider is unavailable" | Break-glass không phụ thuộc IdP | Federation chính là thứ đang hỏng | [6.1 §8.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#84-break-glass) |
| "notify the security team about exposed keys or abuse" | Security alternate contact, rule `aws.health` | Mặc định thư chỉ tới email root | [2.1 §4.2](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#42-liên-hệ-bảo-mật-của-tài-khoản) |
| "24/7 experts triage GuardDuty findings" | AWS Security Incident Response | SRT chỉ lo DDoS | [2.1 §4.4](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#44-dịch-vụ-aws-security-incident-response) |
| "SRT contacts you proactively" | Proactive engagement + health check | Thiếu health check thì không chạy | [2.1 §4.5](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#45-shield-advanced-phải-cấu-hình-trước-khi-bị-ddos) |
| "discuss roles without touching systems" | Tabletop exercise | Chỉ thảo luận | [2.1 §5.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#51-chọn-cách-thử-theo-thứ-muốn-chứng-minh) |
| "verify the alerting pipeline without a real attack" | `CreateSampleFindings` | Không chạm tài nguyên | [2.1 §5.2](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#52-thử-đường-đi-của-finding) |
| "automatically stop the experiment" | FIS stop condition | Gắn với CloudWatch alarm | [2.1 §5.3](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#53-aws-fis-cho-ứng-cứu-sự-cố) |
| "stop all experiments and block new ones" | FIS safety lever | Theo tài khoản và Region | [2.1 §5.3](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#53-aws-fis-cho-ứng-cứu-sự-cố) |
| "assess whether the application meets RTO and RPO" | Resilience Hub | Đánh giá theo chính sách | [2.1 §5.4](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#54-aws-resilience-hub) |
| "capture memory and disk automatically across accounts" | Automated Forensics Orchestrator | Có sẵn luồng thu, phân tích | [2.1 §7](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#7-automated-forensics-orchestrator-for-amazon-ec2) |
| "shift traffic away from an impaired AZ" | ARC zonal shift, autoshift | Trong một Region | [2.1 §8](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#8-application-recovery-controller) |

### Phản ứng

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "preserve evidence", "forensic analysis" trên EC2 | Cô lập + snapshot, **không terminate** | Terminate mất RAM, có thể mất đĩa | [2.2 §1.1](../D2-incident-response/2.2-phan-ung-su-co.md#11-thu-cái-dễ-mất-trước) |
| "capture memory" | Run Command, Session Manager khi máy đang chạy | EBS snapshot không có RAM | [2.2 §1.2](../D2-incident-response/2.2-phan-ung-su-co.md#12-ram-và-trạng-thái-đang-chạy) |
| "immediately terminate existing connections" | Network ACL | SG giữ kết nối đang theo dõi | [2.2 §4.2](../D2-incident-response/2.2-phan-ung-su-co.md#42-chọn-lớp-cô-lập) |
| "share encrypted snapshot with forensics account" | Customer managed key + key policy | AWS managed key không sửa được policy | [2.2 §1.4](../D2-incident-response/2.2-phan-ung-su-co.md#14-đưa-sang-tài-khoản-forensics) |
| "retain evidence for an unknown period", "litigation" | Object Lock **legal hold** | Không có ngày hết hạn | [2.2 §1.6](../D2-incident-response/2.2-phan-ung-su-co.md#16-chuỗi-giữ-bằng-chứng) |
| "access key exposed on GitHub", bước đầu | **Vô hiệu hoá** key | Chặn ngay, đảo ngược được | [2.2 §5.3](../D2-incident-response/2.2-phan-ung-su-co.md#53-access-key-dài-hạn-bị-lộ) |
| "revoke credentials of an assumed role immediately" | Revoke active sessions (`aws:TokenIssueTime`) | Credentials tạm không xoá được | [4.2 §8.2](../D4-iam/4.2-phan-quyen.md#82-thu-hồi-phiên-đang-sống) |
| "impossible travel", "investigate an IAM role" | Detective Investigation | Báo cáo IOC cho user, role | [2.2 §7.1](../D2-incident-response/2.2-phan-ung-su-co.md#71-amazon-detective) |
| "stop a compromised function without deleting it" | Reserved concurrency = 0 | Giữ được code | [2.2 §5.8](../D2-incident-response/2.2-phan-ung-su-co.md#58-lambda) |
| "prevent new pods on the node" | `kubectl cordon` | Drain đuổi cả pod cần điều tra | [2.2 §5.9](../D2-incident-response/2.2-phan-ung-su-co.md#59-container-ecs-và-eks) |
| "verify backup is free of malware" | Malware Protection cho AWS Backup | Quét trước khi restore | [2.2 §6](../D2-incident-response/2.2-phan-ung-su-co.md#6-phục-hồi-từ-bản-sao-lưu-sạch) |

## 4. Domain 3 — Infrastructure Security (18%)

### Biên

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "test rules without impacting users" | Count bằng `RuleActionOverrides` | Thấy rule khớp mà không chặn | [3.1 §2.7](../D3-infrastructure-security/3.1-bao-mat-edge.md#27-quy-trình-đưa-rule-vào-production) |
| "legitimate requests blocked by one managed rule" | Override riêng rule đó, kết hợp label | Giữ phần còn lại của nhóm | [3.1 §2.4](../D3-infrastructure-security/3.1-bao-mat-edge.md#24-label-tách-phát-hiện-khỏi-xử-lý) |
| "stolen credentials", "login page" | WAF **ATP** | Đối chiếu kho credential rò rỉ | [3.1 §2.3](../D3-infrastructure-security/3.1-bao-mat-edge.md#23-managed-rule-group) |
| "fraudulent sign-ups" | WAF **ACFP** | ATP chỉ xem đăng nhập | [3.1 §2.3](../D3-infrastructure-security/3.1-bao-mat-edge.md#23-managed-rule-group) |
| "attackers rotate IP addresses, same tool" | Rate-based theo JA3, JA4 | Dấu vân tay không đổi theo IP | [3.1 §3.3](../D3-infrastructure-security/3.1-bao-mat-edge.md#33-ja3-và-ja4) |
| "block a country for one path" | WAF geo match | Geographic restrictions áp cả distribution | [3.1 §3.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#31-chặn-theo-địa-lý-ba-công-cụ-khác-nhau) |
| "all requests appear to come from the same IPs" | Forwarded IP config | WAF đang thấy IP của proxy | [3.1 §3.4](../D3-infrastructure-security/3.1-bao-mat-edge.md#34-ip-thật-của-client-khi-có-proxy) |
| "users bypass CloudFront", origin ALB | VPC origin, hoặc prefix list + header | WAF ở CloudFront không bảo vệ ALB | [3.1 §4.2](../D3-infrastructure-security/3.1-bao-mat-edge.md#42-khoá-origin-lại) |
| "restrict S3 to one distribution", SSE-KMS | OAC + key policy | OAI không hợp với SSE-KMS | [3.1 §4.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#41-oac-cho-s3) |
| "many files, same URLs", nội dung trả phí | Signed cookie | Không đổi từng URL | [3.1 §4.3](../D3-infrastructure-security/3.1-bao-mat-edge.md#43-nội-dung-riêng-tư-signed-url-và-signed-cookie) |
| "add HSTS, CSP without changing the application" | Response headers policy | Làm ngay ở CloudFront | [3.1 §4.4](../D3-infrastructure-security/3.1-bao-mat-edge.md#44-security-headers-và-header-về-client) |
| "browser blocks requests to S3 from another domain" | S3 CORS | CORS không cấp quyền; policy vẫn áp dụng | [3.1 §5](../D3-infrastructure-security/3.1-bao-mat-edge.md#5-s3-cors) |
| "DDoS experts", "cost spikes during attack" | Shield Advanced | SRT và cost protection | [3.1 §6.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#61-shield-standard-và-shield-advanced) |
| "each device only its own topic" | IoT policy với biến thing name | Một policy cho mọi thiết bị | [3.1 §8](../D3-infrastructure-security/3.1-bao-mat-edge.md#8-aws-iot-core-policy) |
| "third-party managed rules" | AWS Marketplace rule group trong WAF | Không thêm thiết bị | [3.1 §9.3](../D3-infrastructure-security/3.1-bao-mat-edge.md#93-rule-waf-của-bên-thứ-ba) |

### Compute và pipeline

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "automate creation of hardened AMIs" | EC2 Image Builder | Build, test, phân phối | [3.2 §1.1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#11-ec2-image-builder) |
| "only launch approved AMIs" | Allowed AMIs, declarative policy | Không chặn AMI tài khoản tự sở hữu | [3.2 §1.3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#13-golden-ami-và-allowed-amis) |
| "SSRF", "stolen instance credentials" | Bắt buộc IMDSv2 | Token qua `PUT` | [3.2 §1.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#14-bắt-buộc-imdsv2) |
| "containers must not access the node role" | Hop limit 1, `ECS_AWSVPC_BLOCK_IMDS`, task role | Tách quyền host và container | [3.2 §3.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#34-chặn-container-lấy-credentials-của-host) |
| "administrators cannot access data in use" | Nitro Enclaves + KMS attestation | Bộ nhớ cô lập | [3.2 §1.5](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#15-nitro-enclaves-và-attestation) |
| "programming language packages in container images" | ECR **enhanced** scanning | Basic chỉ quét hệ điều hành | [3.2 §2.1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#21-ecr-quét-tag-và-vòng-đời) |
| "instances without an agent" | Inspector agentless, hybrid | Dùng snapshot EBS | [3.2 §4.2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#42-ec2-agent-based-và-agentless) |
| "patch across all accounts and Regions" | Quick Setup patch policy | Phạm vi tổ chức | [3.2 §6.2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#62-bốn-cách-chạy) |
| "no inbound ports, no bastion, session logs" | Session Manager | Kết nối đi ra, ghi S3 hoặc CloudWatch Logs | [3.2 §7.1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#71-chọn-cách-vào-máy) |
| "SSH to private instances without public IP or agent" | EC2 Instance Connect Endpoint | Tunnel tới IP private | [3.2 §7.5](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#75-ec2-instance-connect-endpoint-và-serial-console) |
| "instance unreachable, broken network config" | EC2 serial console | Không cần mạng | [3.2 §7.5](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#75-ec2-instance-connect-endpoint-và-serial-console) |
| "only signed Lambda code is deployed" | Lambda code signing, `Enforce` | `Warn` chỉ cảnh báo | [5.2 §5.5](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#55-aws-signer) |
| "verify container image signatures at deployment" | AWS Signer + admission controller | ECR ký, cluster xác minh | [3.2 §2.2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#22-ký-image) |
| "fail the build if critical vulnerabilities" | `InspectorScan` trong CodePipeline | Có ngưỡng chặn | [3.2 §8.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#84-chặn-build-khi-có-lỗ-hổng) |
| "SAST in the pipeline" | Inspector Code Security | Đề cũ: CodeGuru Security | [3.2 §8.3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#83-inspector-code-security) |

### GenAI

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "prevent jailbreak and prompt injection" | Guardrails, prompt attack filter | Bộ lọc riêng cho kiểu này | [3.2 §9.2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#92-bedrock-guardrails) |
| "require guardrail on every model invocation" | `bedrock:GuardrailIdentifier`, enforced guardrails | Cưỡng chế ngoài ứng dụng | [3.2 §9.3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#93-bắt-buộc-dùng-guardrail) |
| "deterministic control over agent tool calls" | AgentCore Policy | Cedar, ngoài code agent | [3.2 §9.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#94-agent-và-tool) |
| "record prompts and responses" | Model invocation logging | CloudTrail không ghi nội dung | [3.2 §9.6](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#96-ghi-log-và-phát-hiện) |

### Mạng

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "explicitly deny", "block a specific IP range" | Network ACL | SG không có Deny | [3.3 §1.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#11-so-sánh-ở-mức-cấu-hình) |
| "allow outbound only to approved domains" | Network Firewall, domain list | Lọc theo SNI và Host | [3.3 §2.5](../D3-infrastructure-security/3.3-bao-mat-mang.md#25-danh-sách-tên-miền) |
| "prevent DNS exfiltration", "DGA" | DNS Firewall Advanced | SG, NACL không lọc DNS của Resolver | [3.3 §3.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#31-resolver-dns-firewall) |
| "DNS must keep working if the firewall fails" | Bật `FirewallFailOpen` | Mặc định fail closed | [3.3 §3.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#31-resolver-dns-firewall) |
| "third-party firewall appliances, scale" | Gateway Load Balancer | GENEVE, health check | [3.3 §3.2](../D3-infrastructure-security/3.3-bao-mat-mang.md#32-gateway-load-balancer) |
| "inspect traffic between VPCs", chập chờn khác AZ | TGW appliance mode ở VPC kiểm tra | Giữ hai chiều cùng AZ | [3.3 §4.3](../D3-infrastructure-security/3.3-bao-mat-mang.md#43-transit-gateway-association-và-propagation) |
| "prevent all internet access across the organization" | VPC BPA qua declarative policy | Thắng route và SG | [3.3 §4.6](../D3-infrastructure-security/3.3-bao-mat-mang.md#46-vpc-block-public-access) |
| "encrypt Direct Connect at layer 2" | MACsec; ép thì `must_encrypt` | Dedicated connection | [3.3 §5.3](../D3-infrastructure-security/3.3-bao-mat-mang.md#53-direct-connect-và-macsec) |
| "IPsec over Direct Connect, private IPs" | Private IP VPN | Transit VIF và TGW | [3.3 §5.4](../D3-infrastructure-security/3.3-bao-mat-mang.md#54-vpn-chạy-trên-direct-connect) |
| "VPN authentication without pre-shared keys" | Chứng chỉ từ AWS Private CA | Không có khoá tĩnh | [3.3 §5.2](../D3-infrastructure-security/3.3-bao-mat-mang.md#52-site-to-site-vpn) |
| "remote access without VPN", zero trust | Verified Access | Danh tính và thiết bị theo từng request | [3.3 §6.2](../D3-infrastructure-security/3.3-bao-mat-mang.md#62-verified-access) |
| "verify that no path exists from X to Y" | Network Access Analyzer | Scope mô tả đường vi phạm | [3.3 §7.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#71-chọn-đúng-công-cụ) |
| "why can't instance A reach B" | Reachability Analyzer | Chỉ ra thành phần chặn | [3.3 §7.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#71-chọn-đúng-công-cụ) |
| "continuously report open ports on EC2" | Inspector | Đánh giá mỗi 12 giờ | [3.3 §7.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#71-chọn-đúng-công-cụ) |
| "service-to-service authorization with IAM" | VPC Lattice auth policy | Xét từng request ký SigV4 | [3.3 §4.5](../D3-infrastructure-security/3.3-bao-mat-mang.md#45-vpc-lattice-auth-policy) |

## 5. Domain 4 — Identity and Access Management (20%)

### Xác thực

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "workforce", "multiple accounts" | IAM Identity Center | Một nơi gán quyền | [4.1 §2](../D4-iam/4.1-xac-thuc.md#2-iam-identity-center) |
| "automatically provision, deprovision users from IdP" | SCIM | SAML chỉ lo đăng nhập | [4.1 §2.3](../D4-iam/4.1-xac-thuc.md#23-external-idp-saml-và-scim) |
| "same customer managed policy in every account" cho permission set | StackSets tạo policy trước | Identity Center không tạo hộ | [4.1 §2.2](../D4-iam/4.1-xac-thuc.md#22-permission-set) |
| "millions of users", "social login" | Cognito user pool | Danh tính khách hàng | [4.1 §4](../D4-iam/4.1-xac-thuc.md#4-amazon-cognito) |
| "mobile app uploads directly to S3" | Cognito identity pool | Cần credentials AWS tạm | [4.1 §4.4](../D4-iam/4.1-xac-thuc.md#44-identity-pool-và-chọn-role) |
| "compromised credentials", "risk-based MFA" ở ứng dụng | Cognito threat protection, gói Plus | Gói khác không có | [4.1 §4.3](../D4-iam/4.1-xac-thuc.md#43-mfa-và-threat-protection) |
| "GitHub Actions without long-term keys" | IAM OIDC + điều kiện `sub` | Khoá đúng repo, nhánh | [4.1 §3.2](../D4-iam/4.1-xac-thuc.md#32-oidc-và-github-actions) |
| "phishing-resistant MFA" | Passkey, security key FIDO2 | Gắn với tên miền thật | [4.1 §5.1](../D4-iam/4.1-xac-thuc.md#51-thiết-bị-và-root) |
| "require MFA for sensitive API via CLI" | `GetSessionToken` hoặc `AssumeRole` kèm mã | Access key không mang ngữ cảnh MFA | [4.1 §5.3](../D4-iam/4.1-xac-thuc.md#53-mfa-qua-cli) |
| "credentials fail in newly enabled Region" | Regional STS endpoint, token v2 | Token v1 chỉ chạy ở Region bật sẵn | [4.1 §6.2](../D4-iam/4.1-xac-thuc.md#62-endpoint-và-phiên-bản-token) |
| "presigned URL expires earlier than configured" | Credentials ký là loại tạm | URL chết theo phiên | [4.1 §8.1](../D4-iam/4.1-xac-thuc.md#81-thời-hạn-thật) |
| "limit presigned URL lifetime" | `s3:signatureAge` (mili giây) | Người ký không vượt được bucket policy | [4.1 §8.2](../D4-iam/4.1-xac-thuc.md#82-giới-hạn-bằng-bucket-policy) |
| "existing on-premises AD, no replication to AWS" | AD Connector | Proxy, không lưu dữ liệu | [4.1 §9.2](../D4-iam/4.1-xac-thuc.md#92-ad-connector) |
| "EKS, reuse one role across clusters" | EKS Pod Identity | Trust policy không gắn cluster | [4.1 §7.3](../D4-iam/4.1-xac-thuc.md#73-eks-pod-identity-và-irsa) |
| "who really ran the Athena query" | Trusted identity propagation | Danh tính đi theo request | [4.1 §2.5](../D4-iam/4.1-xac-thuc.md#25-trusted-identity-propagation) |

### Phân quyền

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "third-party vendor", "confused deputy" | `sts:ExternalId` | Biết vendor đang làm cho khách nào | [4.2 §2.2](../D4-iam/4.2-phan-quyen.md#22-bên-thứ-ba-stsexternalid) |
| "only trails from our organization can write" | `aws:SourceOrgID` | Người gọi là service principal | [4.2 §2.3](../D4-iam/4.2-phan-quyen.md#23-dịch-vụ-aws-gọi-vào-resource-awssourcearn-và-các-key-cùng-nhóm) |
| "developers create roles but must not escalate" | Permissions boundary + `iam:PermissionsBoundary` | Trần đi theo role được tạo | [4.2 §5.1](../D4-iam/4.2-phan-quyen.md#51-permissions-boundary-cho-đội-khác-tự-tạo-role-mà-không-leo-thang) |
| "scale permissions as new projects are added" | ABAC với `aws:PrincipalTag` | Không phải sửa policy | [4.2 §4.1](../D4-iam/4.2-phan-quyen.md#41-chọn-cách-nào) |
| "grant access to a group of roles without listing each" | IAM path trong ARN, ví dụ `role/workload/*` | Path chỉ có tác dụng khi policy nhắc tới | [4.2 §2.6](../D4-iam/4.2-phan-quyen.md#26-iam-path) |
| "not authorized to perform: iam:PassRole" | Cho `iam:PassRole` trên đúng ARN role, kèm `iam:PassedToService` | Đang giao role cho dịch vụ | [4.2 §2.5](../D4-iam/4.2-phan-quyen.md#25-iampassrole) |
| "on-premises servers", "existing PKI" | IAM Roles Anywhere | Đổi X.509 lấy credentials tạm | [4.2 §3.1](../D4-iam/4.2-phan-quyen.md#31-iam-roles-anywhere) |
| "fine-grained authorization in a custom application" | Verified Permissions | IAM chỉ quản API của AWS | [4.2 §3.2](../D4-iam/4.2-phan-quyen.md#32-amazon-verified-permissions-và-cedar) |
| "encoded authorization failure message" | `sts:DecodeAuthorizationMessage` | EC2 trả lỗi mã hoá | [4.2 §7.2](../D4-iam/4.2-phan-quyen.md#72-thông-báo-mã-hoá-stsdecodeauthorizationmessage) |
| "resources shared with external entities" | Access Analyzer external access, **mỗi Region** | Phân tích theo Region | [4.2 §8.1](../D4-iam/4.2-phan-quyen.md#81-iam-access-analyzer) |
| "which internal principals can access the bucket" | Access Analyzer internal access | External không xét người nội bộ | [4.2 §8.1](../D4-iam/4.2-phan-quyen.md#81-iam-access-analyzer) |
| "generate least privilege policy based on activity" | Access Analyzer policy generation | Đọc CloudTrail | [4.2 §8.1](../D4-iam/4.2-phan-quyen.md#81-iam-access-analyzer) |
| "block deployment if the policy grants new permissions" | `CheckNoNewAccess` trong CI/CD | Không đợi finding | [4.2 §8.1](../D4-iam/4.2-phan-quyen.md#81-iam-access-analyzer) |
| "test policy without making actual requests" | IAM Policy Simulator | Không gọi dịch vụ thật | [4.2 §7.4](../D4-iam/4.2-phan-quyen.md#74-iam-policy-simulator) |
| "allow S3 access only through Athena" | `aws:CalledVia` | Nêu đích danh dịch vụ gọi thay | [4.2 §6.4](../D4-iam/4.2-phan-quyen.md#64-awssourceip-vpc-endpoint-và-dịch-vụ-gọi-thay) |

## 6. Domain 5 — Data Protection (18%)

### Đường truyền

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "perfect forward secrecy" | Policy ELB chỉ ECDHE, hoặc TLS 1.3 | Trao đổi khoá RSA không có | [5.1 §1.2](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#12-đọc-tên-security-policy) |
| "load balancer must not decrypt traffic" | NLB listener TCP | ALB phải kết thúc TLS | [5.1 §1.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#11-chọn-chỗ-kết-thúc-tls) |
| "redirect HTTP to HTTPS with least effort" | ALB redirect, viewer protocol policy | Không sửa ứng dụng | [5.1 §1.3](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#13-chuyển-http-sang-https) |
| "deny unencrypted requests to S3" | Deny khi `aws:SecureTransport` là `false` | Allow có điều kiện không đủ | [5.1 §3.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#31-bucket-policy-từ-chối-http) |
| "minimum TLS version for S3" | `s3:TlsVersion` | `SecureTransport` chỉ biết có TLS hay không | [5.1 §3.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#31-bucket-policy-từ-chối-http) |
| "certificate not available when configuring CloudFront" | Chứng chỉ ACM ở `us-east-1` | CloudFront chỉ đọc ở Region này | [5.3 §8.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#83-chứng-chỉ-ở-nhiều-region) |
| "sensitive form fields, only one service can decrypt" | CloudFront field-level encryption | HTTPS bị giải mã ở từng chặng | [5.1 §2.2](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#22-cloudfront-bảo-vệ-origin-và-dữ-liệu-nhạy-cảm) |
| "partners authenticate with X.509 certificates" | mTLS trên ALB, NLB, CloudFront, API Gateway | Chọn theo nơi nhận request | [5.1 §1.5](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#15-mtls-kiểm-cả-chứng-chỉ-của-client) |
| "force SSL connections to PostgreSQL" | `rds.force_ssl` | SG không ép được TLS | [5.1 §4.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#41-tham-số-theo-engine) |
| "on-premises to S3 without the internet" | Interface endpoint | Gateway endpoint chỉ dùng trong VPC | [5.1 §5.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#51-chọn-loại-endpoint) |
| "expose a service, overlapping CIDRs" | PrivateLink endpoint service | Không cần định tuyến giữa hai VPC | [5.1 §5.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#51-chọn-loại-endpoint) |
| "prevent data exfiltration through the endpoint" | Endpoint policy với `aws:ResourceOrgID` | Bucket policy của mình không quản bucket người khác | [5.1 §5.3](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#53-endpoint-policy) |
| "encrypt traffic between training instances" | `EnableInterContainerTrafficEncryption` | Mặc định tắt | [5.1 §7.4](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#74-sagemaker-ai) |
| "encrypt data between EMR nodes" | EMR security configuration | Gắn lúc tạo cluster | [5.1 §7.3](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#73-amazon-emr) |
| "between instances, no performance impact" | Nitro encryption | Làm bằng phần cứng | [5.1 §7.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#71-nitro-encryption) |
| "encrypt over a hosted Direct Connect connection" | Site-to-Site VPN trên Direct Connect | Hosted không có MACsec | [5.1 §7.6](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#76-direct-connect-và-vpn) |

### Lưu trữ, bất biến, backup

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "encrypt before sending to AWS" | Client-side encryption | SSE mã hoá sau khi dịch vụ nhận | [5.2 §1.3](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#13-server-side-hay-client-side) |
| "two independent layers of encryption" | DSSE-KMS | SSE-KMS một lớp | [5.2 §2.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#21-bốn-kiểu-server-side-encryption) |
| "reduce KMS request costs", S3 | S3 Bucket Key | Bớt lệnh gọi KMS | [5.2 §2.3](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#23-s3-bucket-key) |
| "all new volumes must be encrypted" | EBS encryption by default, từng Region | Không sửa template; không đổi volume cũ | [5.2 §3.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#32-ebs-encryption-by-default) |
| "encrypt an existing unencrypted RDS" | Blue/green, hoặc snapshot rồi restore | Không mã hoá tại chỗ | [5.2 §3.3](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#33-rds-và-aurora) |
| "no one, including root, can delete" | Object Lock compliance | Governance bypass được | [5.2 §5.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#51-s3-object-lock) |
| "replicate objects that already exist" | S3 Batch Replication | Rule thường chỉ xét object mới | [5.2 §7.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#71-s3-replication-với-sse-kms) |
| "archive after 90 days, delete after 7 years" | S3 Lifecycle | Chuyển lớp và tự xoá; cần chống xoá sớm thì thêm Object Lock | [5.2 §6.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#61-s3-lifecycle) |
| "transfer on-premises file shares, verify integrity" | AWS DataSync | Mã hoá đường truyền, kiểm tra toàn vẹn | [5.2 §7.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#72-efs-replication-và-datasync) |
| "centrally manage backups across accounts" | AWS Backup + backup policy | DLM chỉ lo EBS và AMI | [5.2 §8.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#81-dlm-hay-aws-backup) |
| "restore when the source account is compromised" | Logically air-gapped vault, multi-party approval | Không phụ thuộc admin tài khoản nguồn | [5.2 §8.5](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#85-logically-air-gapped-vault-và-multi-party-approval) |

### Khoá, secret, chứng chỉ, che dữ liệu

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "single-tenant HSM", "PKCS #11", "manage HSM users" | CloudHSM | HSM riêng, user ngoài IAM | [5.3 §5.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#53-cloudhsm-dùng-trực-tiếp) |
| "keys must be stored outside of AWS" | External key store (XKS) | CloudHSM vẫn nằm trong AWS | [5.3 §5.4](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#54-external-key-store-xks) |
| "generate keys on premises", "retain a copy" | Imported key material | Giữ bản gốc | [5.3 §4](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#4-key-material-tự-nhập) |
| "key must automatically expire" | Imported key material có `ValidTo` | Khoá AWS sinh không đặt hạn được | [5.3 §4.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#42-hết-hạn-và-xoá-key-material) |
| "immediately unusable, but recoverable" | Disable, hoặc xoá key material đã nhập | Không phải chờ 7 ngày | [5.3 §3.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#32-vô-hiệu-hoá-và-xoá) |
| "restrict key use to Amazon S3 only" | `kms:ViaService` | Chặn gọi KMS trực tiếp | [5.3 §2.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#22-condition-key-hay-gặp) |
| "newly created grant returns AccessDenied" | Grant token | Grant chưa lan hết | [5.3 §2.4](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#24-grant) |
| "decrypt in another Region without cross-Region calls" | Multi-Region key | Cùng key material | [5.3 §3.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#33-multi-region-key) |
| "detect use of a key pending deletion" | CloudTrail → metric filter → alarm | Khớp `is pending deletion` | [5.3 §3.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#32-vô-hiệu-hoá-và-xoá) |
| "rotate database credentials", "least overhead" | Secrets Manager managed rotation | Không giữ Lambda | [5.3 §1.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#13-ba-cách-xoay) |
| "no downtime during rotation" | Alternating users | Luôn có một bộ còn hiệu lực | [5.3 §1.5](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#15-single-user-hay-alternating-users) |
| "share a secret with another account" | Resource policy + customer managed key | `aws/secretsmanager` không chia sẻ được | [5.3 §1.6](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#16-chia-sẻ-secret-khác-tài-khoản) |
| "rotation Lambda times out in a private subnet" | Interface endpoint cho Secrets Manager | Không có đường ra | [5.3 §1.4](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#14-bốn-bước-của-lambda-rotation) |
| "mask PII in application logs" | CloudWatch Logs data protection policy | Che ở mọi đường ra, chỉ log mới | [5.3 §7.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#71-cloudwatch-logs-data-protection-policy) |
| "only one team sees unmasked logs" | `logs:Unmask` | Tách quyền đọc log và xem gốc | [5.3 §7.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#71-cloudwatch-logs-data-protection-policy) |
| "block messages containing credit card numbers" | SNS data protection, `Deny` inbound | Chặn khi publish; nay chỉ khách cũ | [5.3 §7.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#72-sns-message-data-protection) |
| "certificates valid for a few days", "no revocation" | Private CA short-lived mode | Tối đa 7 ngày | [5.3 §8.4](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#84-aws-private-ca) |

## 7. Domain 6 — Security Foundations and Governance (14%)

### Tổ chức và tài khoản

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "prevent member accounts from leaving" | SCP chặn `organizations:LeaveOrganization` | Chặn cả root của thành viên | [6.1 §4.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#42-mẫu-chặn-rời-tổ-chức-và-tự-đóng-tài-khoản) |
| "restrict to specific Regions", "data residency" | SCP `aws:RequestedRegion` + `NotAction`, hoặc Region deny control | Phải miễn trừ dịch vụ toàn cầu | [6.1 §4.3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#43-mẫu-chỉ-cho-dùng-một-số-region) |
| "external principals must not access S3, KMS" | RCP với `aws:PrincipalOrgID` | SCP không giới hạn người ngoài | [6.1 §5.3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#53-mẫu-chỉ-danh-tính-của-tổ-chức-được-chạm-vào-dữ-liệu) |
| "enforce configuration even when new APIs are added" | Declarative policy | Thi hành ở control plane | [6.1 §6.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#61-vì-sao-khác-scp) |
| "prevent AWS from using our content to improve AI" | AI services opt-out policy | Không phải SCP | [6.1 §6.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#64-ai-services-opt-out-policy) |
| "custom error message" khi bị chặn | Declarative policy cho EC2 | `exception_message` | [6.1 §6.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#62-policy-cho-ec2) |
| "enable GuardDuty for all existing and new accounts" | Delegated admin, auto-enable `ALL`, mọi Region | `NEW` bỏ sót tài khoản cũ | [6.1 §7.3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#73-ví-dụ-bật-guardduty-cho-cả-tổ-chức) |
| "manage X without using the management account" | Delegated administrator | Giảm người vào management account | [6.1 §1.5](../D6-governance/6.1-quan-ly-da-tai-khoan.md#15-trusted-access-và-hai-kiểu-uỷ-quyền) |
| "delegate management of SCPs" | Delegation policy của Organizations | Khác delegated admin của dịch vụ | [6.1 §1.5](../D6-governance/6.1-quan-ly-da-tai-khoan.md#15-trusted-access-và-hai-kiểu-uỷ-quyền) |
| "multi-account environment quickly, best practices" | Control Tower | Landing zone dựng sẵn | [6.1 §2.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#21-control-tower-làm-gì) |
| "block noncompliant CloudFormation deployments" | Proactive control, CloudFormation Hook | Kiểm trước khi tạo | [6.1 §2.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#24-ba-kiểu-control) |
| "provision accounts with Terraform" | AFT | CfCT không tạo tài khoản | [6.1 §2.5](../D6-governance/6.1-quan-ly-da-tai-khoan.md#25-control-tuỳ-chỉnh) |
| "remove root credentials from member accounts" | Quản lý root tập trung | Không cần đăng nhập từng nơi | [6.1 §8.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#81-quản-lý-root-tập-trung) |
| "bucket policy denies everyone, including admins" | `sts:AssumeRoot` + `S3UnlockBucketPolicy` | Không cần mật khẩu root | [6.1 §8.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#82-stsassumeroot-và-task-policy) |

### Triển khai

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "automatically deploy to new accounts in the OU" | StackSets service-managed | Self-managed không theo OU | [6.2 §4.1](../D6-governance/6.2-trien-khai-an-toan.md#41-hai-mô-hình-quyền) |
| "validate templates against security policies" | CloudFormation Guard trong CI | Policy as code | [6.2 §3.1](../D6-governance/6.2-trien-khai-an-toan.md#31-công-cụ-nào-kiểm-gì) |
| "check template syntax and property values" | cfn-lint | Guard không kiểm cú pháp | [6.2 §3.1](../D6-governance/6.2-trien-khai-an-toan.md#31-công-cụ-nào-kiểm-gì) |
| "prevent noncompliant stacks regardless of who deploys" | CloudFormation Hooks, `FAIL` | Chạy phía AWS | [6.2 §3.5](../D6-governance/6.2-trien-khai-an-toan.md#35-cloudformation-hooks-chốt-phía-aws) |
| "prevent accidental deletion of the stack" | Termination protection | Stack policy chỉ xét lúc update | [6.2 §2.1](../D6-governance/6.2-trien-khai-an-toan.md#21-bốn-cơ-chế-bảo-vệ-mỗi-cái-chặn-một-việc) |
| "prevent replacement of the database during updates" | Stack policy Deny `Update:Replace` | Chặn trong lúc update | [6.2 §2.1](../D6-governance/6.2-trien-khai-an-toan.md#21-bốn-cơ-chế-bảo-vệ-mỗi-cái-chặn-một-việc) |
| "resources were changed outside CloudFormation" | Drift detection | So thực tế với template | [6.2 §2.2](../D6-governance/6.2-trien-khai-an-toan.md#22-change-set-và-drift) |
| "avoid plaintext passwords in templates" | Dynamic reference tới Secrets Manager | `NoEcho` chỉ che hiển thị | [6.2 §2.3](../D6-governance/6.2-trien-khai-an-toan.md#23-secret-noecho-không-phải-mã-hoá) |
| "standardize tag values and capitalization" | Tag policy | `enforced_for` chặn giá trị sai, không chặn tạo tài nguyên không có tag | [6.2 §5.2](../D6-governance/6.2-trien-khai-an-toan.md#52-tag-policy) |
| "deny launching without a CostCenter tag" | SCP `Null` trên `aws:RequestTag` | Tag policy chỉ bắt thiếu tag trong IaC, không chặn gọi API trực tiếp | [6.2 §5.3](../D6-governance/6.2-trien-khai-an-toan.md#53-buộc-có-tag-bằng-scp) |
| "centrally manage WAF rules across accounts" | Firewall Manager | Tự phủ tài nguyên mới | [6.2 §6.1](../D6-governance/6.2-trien-khai-an-toan.md#61-firewall-manager-làm-gì) |
| "overly permissive security groups across the organization" | FMS, SG **content audit** | Xét nội dung rule | [6.2 §6.3](../D6-governance/6.2-trien-khai-an-toan.md#63-các-loại-policy) |
| "clean up unused security groups" | FMS, SG **usage audit** | Tìm SG thừa, trùng | [6.2 §6.3](../D6-governance/6.2-trien-khai-an-toan.md#63-các-loại-policy) |
| "share a transit gateway, subnets" | AWS RAM | Dùng chung, không nhân bản | [6.2 §7.4](../D6-governance/6.2-trien-khai-an-toan.md#74-tài-nguyên-hay-gặp-trong-đề) |
| "launch approved products without underlying permissions" | Service Catalog, launch constraint | Launch role làm thay | [6.2 §8.2](../D6-governance/6.2-trien-khai-an-toan.md#82-launch-constraint-và-launch-role) |

### Tuân thủ

| Cụm từ trong đề | Đáp án | Vì sao | Task |
|---|---|---|---|
| "detect and automatically remediate noncompliant" | Config rule + SSM Automation | Config phát hiện, SSM sửa | [6.3 §2.1](../D6-governance/6.3-danh-gia-tuan-thu.md#21-cơ-chế) |
| "custom check", "least operational overhead" | Config Custom Policy (Guard) | Không vận hành Lambda | [6.3 §1.3](../D6-governance/6.3-danh-gia-tuan-thu.md#13-các-loại-rule) |
| "view compliance across all accounts and Regions" | Config aggregator | Chỉ đọc | [6.3 §4](../D6-governance/6.3-danh-gia-tuan-thu.md#4-config-cho-nhiều-tài-khoản) |
| "deploy the same rules and remediation to all accounts" | Organization conformance pack | Pack chứa được remediation | [6.3 §1.5](../D6-governance/6.3-danh-gia-tuan-thu.md#15-conformance-pack) |
| "configuration at a point in time" | Config | CloudTrail cho biết ai gọi API | [6.3 §6.1](../D6-governance/6.3-danh-gia-tuan-thu.md#61-bằng-chứng-về-ai) |
| "continuously collect evidence for an audit" | Audit Manager | Gom theo control của framework | [6.3 §6.2](../D6-governance/6.3-danh-gia-tuan-thu.md#62-aws-audit-manager) |
| "download SOC 2 report", "ISO certificate of AWS" | Artifact | Báo cáo về phía AWS | [6.3 §6.3](../D6-governance/6.3-danh-gia-tuan-thu.md#63-aws-artifact) |
| "accept BAA for all accounts" | Artifact organization agreement | Management account chấp nhận | [6.3 §6.3](../D6-governance/6.3-danh-gia-tuan-thu.md#63-aws-artifact) |
| "review the architecture against best practices" | Well-Architected Tool | Đánh giá thiết kế | [6.3 §7.1](../D6-governance/6.3-danh-gia-tuan-thu.md#71-well-architected-tool) |
| "company-specific questions in review" | Custom lens | Bộ câu hỏi riêng | [6.3 §7.1](../D6-governance/6.3-danh-gia-tuan-thu.md#71-well-architected-tool) |
| "track improvement over time" (kiến trúc) | Milestone | Ảnh chụp bất biến | [6.3 §7.1](../D6-governance/6.3-danh-gia-tuan-thu.md#71-well-architected-tool) |
| "notify only when a specific rule fails" | EventBridge → SNS | Topic của Config gửi mọi thứ | [6.3 §3](../D6-governance/6.3-danh-gia-tuan-thu.md#3-gửi-thông-báo) |
| "security team approves before fix" | Manual remediation, custom action | Có người trong vòng | [6.3 §2.1](../D6-governance/6.3-danh-gia-tuan-thu.md#21-cơ-chế) |

## 8. Đáp án cũ nay đã đổi

Cách làm bài: phương án nêu dịch vụ cũ **vẫn có thể là đáp án** nếu exam guide còn nhắc tên và không có lựa chọn mới hơn. Khi thiết kế thật thì dùng cột "Nay". Tình trạng tính tới 23/12/2026.

### Không nhận khách mới, khách cũ vẫn dùng

| Trong đề, tài liệu cũ | Từ khi nào | Nay dùng | Task |
|---|---|---|---|
| CloudTrail **Lake** | 31/5/2026 | CloudWatch, S3 + Athena, Security Lake. Trail không bị ảnh hưởng | [1.2 §2.8](../D1-detection/1.2-logging.md#28-cloudtrail-lake-đã-đóng-với-khách-mới) |
| Systems Manager **Incident Manager** | 7/11/2025 | OpsCenter; công cụ trực ca bên ngoài | [2.1 §2.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#21-chọn-công-cụ) |
| Systems Manager **Change Manager** | 7/11/2025 | Bước duyệt trong Automation | [6.2 §6.5](../D6-governance/6.2-trien-khai-an-toan.md#65-nguồn-trung-tâm-khác) |
| **Audit Manager** (exam guide còn nêu) | 30/4/2026 | Conformance pack, lịch sử Config, CloudTrail | [6.3 §6.2](../D6-governance/6.3-danh-gia-tuan-thu.md#62-aws-audit-manager) |
| **SNS message data protection** (exam guide còn nêu) | 30/4/2026 | Lambda + Bedrock Guardrails giữa hai topic | [5.3 §7.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#72-sns-message-data-protection) |
| **S3 Object Lambda** | 7/11/2025 | Che ở nơi khác theo loại dữ liệu | [5.3 §7.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#73-chọn-công-cụ-theo-nơi-chứa-dữ-liệu) |
| **Glacier vault** và Glacier Vault Lock (exam guide còn nêu) | *(docs không ghi ngày ở trang đã mở)* | S3 Object Lock cho object S3 | [5.2 §5.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#52-glacier-vault-lock) |
| ARC **readiness check** | *(như trên)* | ARC Region switch | [2.1 §8](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#8-application-recovery-controller) |
| **Simple AD** | *(như trên)* | AWS Managed Microsoft AD, AD Connector | [4.1 §9](../D4-iam/4.1-xac-thuc.md#9-aws-directory-service) |
| **Bedrock Agents** (nay là Agents Classic) | 30/7/2026 | Bedrock AgentCore | [3.2 §9.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#94-agent-và-tool) |
| **IoT Device Defender Detect** | [31/8/2026](https://docs.aws.amazon.com/iot-device-defender/latest/devguide/dd-detect-availability-change.html) | Giải pháp tự dựng; phần Audit vẫn mở | [3.1 §8](../D3-infrastructure-security/3.1-bao-mat-edge.md#8-aws-iot-core-policy) |

### Đã ngừng hẳn hoặc sắp ngừng

| Trong đề, tài liệu cũ | Tình trạng | Nay dùng | Task |
|---|---|---|---|
| **CodeGuru Security** (exam guide còn nêu) | Kết thúc 20/11/2025 | Inspector Code Security | [3.2 §8.1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#81-exam-guide-và-thực-tế) |
| **Amazon Q Developer** plugin IDE (exam guide còn nêu) | Hết hỗ trợ 30/4/2027; bản cho GitHub 30/1/2027 | Kiro; Inspector Code Security | [3.2 §8.1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#81-exam-guide-và-thực-tế) |
| **Inspector Classic**, "assessment template" | Ngừng 20/5/2026 | Inspector | [3.2 §4.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#44-quản-lý-finding) |
| **AWS WAF Classic** | Hết hỗ trợ 30/9/2025 | AWS WAF (WAFv2) | [3.1 §2.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#21-web-acl-gắn-vào-đâu) |
| **App Mesh** cho mTLS | Ngừng 30/9/2026 | ECS Service Connect, VPC Lattice, hoặc service mesh khác trên EKS | [5.1 §7.5](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#75-amazon-eks-và-ecs) |
| CloudHSM `hsm1.medium` | Hết hỗ trợ 31/3/2026 | `hsm2m.medium`, FIPS 140-3 level 3 | [5.3 §5.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#53-cloudhsm-dùng-trực-tiếp) |
| **Shield network security director** | Kết thúc public preview | Network Access Analyzer, Firewall Manager tuỳ nhu cầu | [3.3 §7.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#71-chọn-đúng-công-cụ) |
| Gói Support Developer, Business, Enterprise On-Ramp | Ngừng 1/1/2027 | Business Support+, Enterprise, Unified Operations | [6.3 §7.2](../D6-governance/6.3-danh-gia-tuan-thu.md#72-trusted-advisor) |

### Đổi tên

| Tên cũ | Tên nay | Ghi nhớ | Task |
|---|---|---|---|
| Security Hub (chấm chuẩn, ASFF) | **Security Hub CSPM** | "Security Hub" nay là sản phẩm tương quan rủi ro, OCSF | [1.1 §3.1](../D1-detection/1.1-giam-sat-canh-bao.md#31-hai-dịch-vụ-cùng-tên-security-hub) |
| CloudWatch Logs Infrequent Access | **Essentials** | Vẫn không có metric filter, subscription filter | [1.2 §3.5](../D1-detection/1.2-logging.md#35-lớp-log-group-và-thời-gian-giữ) |
| AWS Chatbot | **Amazon Q Developer in chat applications** | Vẫn là đường ra Slack, Teams | [1.1 §3.8](../D1-detection/1.1-giam-sat-canh-bao.md#38-aws-user-notifications) |
| Cognito advanced security features | **Threat protection** | Cần gói Plus | [4.1 §4.3](../D4-iam/4.1-xac-thuc.md#43-mfa-và-threat-protection) |
| Control Tower guardrail | **Control** | Đề dùng cả hai | [6.1 §2.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#24-ba-kiểu-control) |
| Secrets Manager Agent | **AWS Workload Credentials Provider** | Cache mặc định 300 giây | [5.3 §1.5](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#15-single-user-hay-alternating-users) |
| DynamoDB Encryption Client | **AWS Database Encryption SDK** | Mã hoá phía client | [5.2 §1.3](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#13-server-side-hay-client-side) |
| Web ACL trên console | **Protection pack (web ACL)** | API vẫn là `WebACL` | [3.1 §2.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#21-web-acl-gắn-vào-đâu) |

### Cách làm mặc định đã đổi

| Đáp án cũ | Nay | Task |
|---|---|---|
| CSPM **central configuration** | Security Hub CSPM policy của Organizations. Gắn một policy là central configuration ngừng cho cả tổ chức | [6.1 §7.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#74-security-hub-cspm-ba-cách-cấu-hình) |
| Shield Advanced **automatic application layer mitigation** | Anti-DDoS managed rule group của WAF, từ 26/3/2026; không bắt buộc Shield Advanced | [3.1 §6.3](../D3-infrastructure-security/3.1-bao-mat-edge.md#63-chống-http-flood-cơ-chế-cũ-và-mới) |
| **Firewall Manager** | Docs nói Network Security Manager đang thay dần, nhưng chưa có đường di chuyển và chưa phủ hết loại policy; hai bên chạy song song. Đi thi vẫn trả lời Firewall Manager | [6.2 §6.1](../D6-governance/6.2-trien-khai-an-toan.md#61-firewall-manager-làm-gì) |
| **OAI** cho CloudFront và S3 | OAC, hỗ trợ SSE-KMS | [3.1 §4.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#41-oac-cho-s3) |
| CloudFront standard log cần ACL | Bản v2 dùng bucket policy | [1.3 §4.1](../D1-detection/1.3-xu-ly-loi-giam-sat.md#41-cloudfront-xác-định-đang-dùng-loại-log-nào) |
| Phải tự thêm SCP chặn rời tổ chức | Tổ chức tạo bằng **console** sau 10/7/2026 có sẵn; tạo bằng CLI, SDK thì vẫn phải thêm | [6.1 §1.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#11-những-việc-làm-ngay-sau-khi-tạo-tổ-chức) |
| Chia sẻ KMS key chỉ bằng key policy và grant | Từ 11/2026 chia được qua RAM. Đề cũ vẫn chọn key policy | [6.2 §7.4](../D6-governance/6.2-trien-khai-an-toan.md#74-tài-nguyên-hay-gặp-trong-đề) |
| `sub` của GitHub OIDC theo tên repo | Repo tạo, đổi tên, chuyển chủ sau 15/7/2026 dùng `sub` có ID bất biến | [4.1 §3.2](../D4-iam/4.1-xac-thuc.md#32-oidc-và-github-actions) |
| Control Tower 3.x | Landing zone 4.0 từ 17/11/2025 thay đổi một số thành phần | [6.1 §2.6](../D6-governance/6.1-quan-ly-da-tai-khoan.md#26-landing-zone-40-thay-đổi-gì) |

### Giới hạn và mặc định đã đổi

| Số hoặc mặc định cũ | Nay | Task |
|---|---|---|
| SCP 5.120 ký tự, 5 policy mỗi cấp | **10.240** ký tự, **10** policy. RCP vẫn 5.120 và 5 | [6.1 §3.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#32-kích-thước-và-số-lượng) |
| SCP với Allow không có `Condition`, `Resource` cụ thể | Hỗ trợ từ 9/2025. `Principal` vẫn không dùng được | [6.1 §4.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#41-trước-khi-gắn) |
| RCP chỉ có S3, STS, KMS, SQS, Secrets Manager | Danh sách dài hơn nhiều; lúc kiểm vẫn không có EC2, Lambda, IAM, RDS | [6.1 §5.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#52-dịch-vụ-hỗ-trợ) |
| Imported key không xoay được nếu giữ key ID | Khoá đối xứng xoay **on-demand** được, vẫn không có lịch tự động | [5.3 §4.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#43-xoay-key-material-tự-nhập) |
| Chứng chỉ public của ACM 13 tháng (395 ngày) | **198 ngày** | [5.3 §8.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#81-các-loại-chứng-chỉ-trong-acm) |
| Lambda tối đa 15 phút | Docs ghi **30 phút**. Đề cũ vẫn theo 15 phút | [2.1 §2.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#21-chọn-công-cụ) |
| SSE-C luôn dùng được | Tắt mặc định từ 4/2026 cho bucket mới và bucket cũ của tài khoản chưa dùng SSE-C, trừ Bahrain và UAE | [5.2 §2.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#21-bốn-kiểu-server-side-encryption) |
| Aurora mới có thể không mã hoá | Cluster tạo từ 18/2/2026 luôn mã hoá | [5.2 §3.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#31-bảng-tổng-hợp) |
| EFS mới có thể không mã hoá | Từ 12/2026 mọi file system mới được mã hoá | [5.2 §3.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#31-bảng-tổng-hợp) |
| RDS for PostgreSQL không ép TLS | Từ bản 15, `rds.force_ssl` mặc định là 1 | [5.1 §4.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#41-tham-số-theo-engine) |
| Redshift không ép TLS | `require_ssl` bật mặc định từ 10/1/2025 với parameter group mặc định mới | [5.1 §4.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#41-tham-số-theo-engine) |
| Inspector quét lại image ECR trong 14 ngày | Kích hoạt từ 15/10/2026 thì mặc định **7 ngày** | [3.2 §4.3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#43-ecr-và-lambda-khi-nào-inspector-ngừng-quét) |

---

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
