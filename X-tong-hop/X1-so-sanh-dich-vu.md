# ⚖️ X1 — So sánh các dịch vụ hay bị lẫn

> Bảng tra nhanh cho những nhóm mà đề SCS-C03 hay đặt cạnh nhau làm phương án. Mỗi nhóm có một câu **Phân biệt bằng gì** để chốt đáp án. Dữ kiện rút từ 16 file task đã soát với docs AWS; cần cấu hình, policy mẫu hay cách sửa lỗi thì mở link cuối mỗi nhóm.
> Từ khoá đề: [X2](X2-tu-khoa-de.md) · Các chỗ đáp án cũ đã đổi: [X2, mục đáp án cũ](X2-tu-khoa-de.md#8-đáp-án-cũ-nay-đã-đổi)

## 📋 Mục lục

| Phần | Các nhóm |
|---|---|
| **Phát hiện, log và điều tra** | [1. Nhóm dịch vụ phát hiện và đánh giá](#1-nhóm-dịch-vụ-phát-hiện-và-đánh-giá)<br>[2. Security Hub và Security Hub CSPM](#2-security-hub-và-security-hub-cspm)<br>[3. Trusted list, threat list và suppression rule của GuardDuty](#3-trusted-list-threat-list-và-suppression-rule-của-guardduty)<br>[4. Metric filter, EventBridge và CloudTrail Insights](#4-metric-filter-eventbridge-và-cloudtrail-insights)<br>[5. CloudWatch Logs, S3 với Athena, Security Lake, OpenSearch](#5-cloudwatch-logs-s3-với-athena-security-lake-opensearch)<br>[6. Bốn cách gom CloudWatch Logs nhiều tài khoản](#6-bốn-cách-gom-cloudwatch-logs-nhiều-tài-khoản)<br>[7. CloudTrail data events và S3 server access log](#7-cloudtrail-data-events-và-s3-server-access-log)<br>[8. Reachability Analyzer, Network Access Analyzer, Flow Logs, Inspector](#8-reachability-analyzer-network-access-analyzer-flow-logs-inspector) |
| **Ứng phó sự cố** | [9. Bộ máy tự động khắc phục](#9-bộ-máy-tự-động-khắc-phục)<br>[10. Ai giúp được gì khi có sự cố](#10-ai-giúp-được-gì-khi-có-sự-cố)<br>[11. Chọn lớp cô lập](#11-chọn-lớp-cô-lập) |
| **Mạng và biên** | [12. SG, NACL, Network Firewall, DNS Firewall, WAF, Shield](#12-sg-nacl-network-firewall-dns-firewall-waf-shield)<br>[13. Ba công cụ địa lý và ba kiểu ký URL](#13-ba-công-cụ-địa-lý-và-ba-kiểu-ký-url)<br>[14. Session Manager, EIC, EIC Endpoint, Verified Access, Client VPN](#14-session-manager-eic-eic-endpoint-verified-access-client-vpn)<br>[15. Gateway endpoint và interface endpoint](#15-gateway-endpoint-và-interface-endpoint)<br>[16. Mã hoá đường truyền: MACsec, VPN, TLS, Nitro](#16-mã-hoá-đường-truyền-macsec-vpn-tls-nitro) |
| **Danh tính và quyền** | [17. Các loại policy](#17-các-loại-policy)<br>[18. Ba condition chống confused deputy](#18-ba-condition-chống-confused-deputy)<br>[19. Identity Center, IAM federation, Cognito, Roles Anywhere](#19-identity-center-iam-federation-cognito-roles-anywhere)<br>[20. Ba loại Directory Service](#20-ba-loại-directory-service)<br>[21. Role cho container](#21-role-cho-container)<br>[22. Ba analyzer của IAM Access Analyzer và Policy Simulator](#22-ba-analyzer-của-iam-access-analyzer-và-policy-simulator) |
| **Bảo vệ dữ liệu** | [23. Nguồn khoá KMS và CloudHSM](#23-nguồn-khoá-kms-và-cloudhsm)<br>[24. Tắt, xoá, xoay khoá](#24-tắt-xoá-xoay-khoá)<br>[25. Các kiểu mã hoá S3](#25-các-kiểu-mã-hoá-s3)<br>[26. Secrets Manager và Parameter Store](#26-secrets-manager-và-parameter-store)<br>[27. ACM và AWS Private CA](#27-acm-và-aws-private-ca)<br>[28. Các cơ chế khoá chống xoá](#28-các-cơ-chế-khoá-chống-xoá)<br>[29. DLM, AWS Backup và replication](#29-dlm-aws-backup-và-replication)<br>[30. Tìm và che dữ liệu nhạy cảm](#30-tìm-và-che-dữ-liệu-nhạy-cảm) |
| **Quản trị và tuân thủ** | [31. Config, Audit Manager, Artifact, Trusted Advisor, Well-Architected](#31-config-audit-manager-artifact-trusted-advisor-well-architected)<br>[32. Organization rule, conformance pack, aggregator](#32-organization-rule-conformance-pack-aggregator)<br>[33. Firewall Manager, StackSets, RAM, Service Catalog](#33-firewall-manager-stacksets-ram-service-catalog)<br>[34. Kiểm template và bảo vệ stack](#34-kiểm-template-và-bảo-vệ-stack)<br>[35. Preventive, detective, proactive và chuyện tag](#35-preventive-detective-proactive-và-chuyện-tag)<br>[36. Trusted access, delegated administrator, delegation policy](#36-trusted-access-delegated-administrator-delegation-policy) |
| **GenAI** | [37. Kiểm soát cho ứng dụng Bedrock](#37-kiểm-soát-cho-ứng-dụng-bedrock) |

# Phát hiện, log và điều tra

## 1. Nhóm dịch vụ phát hiện và đánh giá

| Dịch vụ | Trả lời câu hỏi | Nhìn vào | Không làm |
|---|---|---|---|
| **GuardDuty** | Có hành vi xấu **đang xảy ra** không? | CloudTrail, flow log, DNS (luồng riêng), agent nếu bật Runtime Monitoring | Quét CVE, chấm chuẩn, tự chặn |
| **Inspector** | Có **lỗ hổng** hay cổng hở không? | Package của EC2, image ECR, Lambda; code; đường mạng (chỉ EC2) | Biết lỗ hổng đã bị khai thác chưa |
| **Macie** | S3 có **dữ liệu nhạy cảm** hay bucket hở không? | Object và cấu hình bucket | Quét RDS, EBS; che dữ liệu; bắt hành vi đọc lạ |
| **Detective** | Chuyện **bắt đầu từ đâu**, lan tới đâu? | Tới 1 năm log và finding | Sinh cảnh báo đầu tiên, chặn |
| **Security Hub CSPM** | Cấu hình có **đúng chuẩn** CIS, FSBP, PCI không? | Chủ yếu Config rule | Phân tích hành vi |
| **Security Hub** (mới) | Rủi ro nào **gộp lại** thành nguy hiểm nhất? | Finding của dịch vụ khác | Thay cảm biến |
| **Security Lake** | Lưu log bảo mật **một định dạng** ở đâu? | Log AWS và custom source, OCSF | Phát hiện, cảnh báo |
| **IAM Access Analyzer** | Ai **có thể** vào, quyền nào thừa? | Policy | Cho biết ai **đã** vào |
| **Config** | Tài nguyên **đã đổi thế nào**, có hợp rule không? | Bản ghi cấu hình | Cho biết ai gọi API, chặn việc tạo |
| **CloudTrail** | **Ai** gọi API nào, lúc nào? | API call | Đánh giá đúng sai |

**Phân biệt bằng gì:** đang bị tấn công là GuardDuty; **có thể** bị tấn công là Inspector; dữ liệu nhạy cảm là Macie; nguyên nhân gốc là Detective; điểm theo chuẩn là Security Hub CSPM; kho log là Security Lake.

Xem thêm: [1.1 §1.3](../D1-detection/1.1-giam-sat-canh-bao.md#13-dịch-vụ-nào-phát-hiện-cái-gì) · [1.1 §5](../D1-detection/1.1-giam-sat-canh-bao.md#5-macie-inspector-detective-và-access-analyzer) · [2.2 §7.1](../D2-incident-response/2.2-phan-ung-su-co.md#71-amazon-detective) · [3.2 §4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#4-inspector-tìm-lỗ-hổng)

## 2. Security Hub và Security Hub CSPM

| | Security Hub CSPM | Security Hub (mới) |
|---|---|---|
| Việc chính | Chạy control theo chuẩn, chấm điểm, gom finding | Tương quan finding thành exposure |
| Định dạng | ASFF | OCSF |
| Từ khoá | standard, control, security score, custom action | exposure finding, attack path, prioritize |
| Automation rule | Có hiệu lực ở Region tạo rule | Tạo ở home Region, áp cho Region liên kết |
| Phần trả phí | Security check và finding nạp vào | Gói **Essentials** (exposure, attack path) |

- Exam guide chỉ ghi "AWS Security Hub". Đọc xem đề tả **chấm chuẩn** hay **tương quan rủi ro**.
- CSPM cần Config recorder ghi đúng loại tài nguyên ở từng Region. Thiếu thì finding là `WARNING`.
- Cross-Region aggregation chỉ gom finding, không bật dịch vụ ở Region khác.

**Phân biệt bằng gì:** thấy "standard", "score", "control" là CSPM; thấy "attack path", "exposure" là Security Hub mới.

Xem thêm: [1.1 §3.1](../D1-detection/1.1-giam-sat-canh-bao.md#31-hai-dịch-vụ-cùng-tên-security-hub) · [6.3 §5](../D6-governance/6.3-danh-gia-tuan-thu.md#5-security-hub-cspm) · [6.1 §7.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#74-security-hub-cspm-ba-cách-cấu-hình)

## 3. Trusted list, threat list và suppression rule của GuardDuty

| | Trusted list | Threat list | Suppression rule |
|---|---|---|---|
| Finding | **Không sinh** | Sinh, đuôi `.Custom` | **Vẫn sinh**, tự lưu kho |
| Lọc theo | IP công khai, tên miền | IP công khai, tên miền, hash | Mọi trường: type, tag, AMI |
| Ra EventBridge, Security Hub CSPM | Không | Có | **Không** |

**Phân biệt bằng gì:** đề còn muốn **giữ dấu vết** thì chọn suppression rule; muốn **không sinh finding** cho IP đó thì trusted list.

- Trusted list không áp dụng cho Runtime Monitoring; IP list kiểu cũ còn không áp dụng cho finding từ DNS log. Loại nên dùng là entity list.
- Finding bị suppression rule lưu kho **không** được Extended Threat Detection dùng để ghép chuỗi, nên rule phải hẹp.

Xem thêm: [1.1 §4.6](../D1-detection/1.1-giam-sat-canh-bao.md#46-danh-sách-tin-cậy-danh-sách-đe-doạ-và-suppression-rule)

## 4. Metric filter, EventBridge và CloudTrail Insights

| | Metric filter + alarm | EventBridge rule | CloudTrail Insights |
|---|---|---|---|
| Hợp với | **Đếm** theo ngưỡng | **Một** sự kiện là đủ phản ứng | Tốc độ gọi API hoặc tỉ lệ lỗi lệch khỏi nền |
| Cần có | Trail gửi vào CloudWatch Logs | Trail đang ghi, rule đúng Region | Bật Insights trên trail |
| Nội dung báo | Con số | Cả sự kiện: ai, IP nào | Loại API và khoảng lệch |

**Phân biệt bằng gì:** "more than N in M minutes" là metric filter; "as soon as X is called" là EventBridge; "unusual volume" là Insights.

Xem thêm: [1.1 §6.1](../D1-detection/1.1-giam-sat-canh-bao.md#61-ba-đường-biến-một-api-call-thành-cảnh-báo) · [1.3 §10](../D1-detection/1.3-xu-ly-loi-giam-sat.md#10-eventbridge-rule-không-chạy)

## 5. CloudWatch Logs, S3 với Athena, Security Lake, OpenSearch

| | CloudWatch Logs | S3 + Athena | Security Lake | OpenSearch Service |
|---|---|---|---|---|
| Mạnh ở | Alarm, metric filter, điều tra nhanh | Giữ nhiều năm, SQL, JOIN | Nhiều nguồn, một schema OCSF, nhiều subscriber | Tìm toàn văn, dashboard, luật phát hiện |
| Vận hành | Không hạ tầng | Không hạ tầng | AWS lo chuẩn hoá nguồn AWS | Quản index, dung lượng |
| Trả theo | Nạp, lưu, quét | Lưu, dung lượng quét | [Nạp và chuyển đổi](https://docs.aws.amazon.com/security-lake/latest/userguide/estimating-costs.html), cộng phí S3 | Hạ tầng hoặc OCU |
| Bất biến (WORM) | Không | **Object Lock** | **Không hỗ trợ** Object Lock | Không |

- Logs Insights không đọc log nằm ở S3. Athena không hợp để cảnh báo.
- Lớp log **Essentials** (tên cũ Infrequent Access) rẻ hơn nhưng không có metric filter và subscription filter.

**Phân biệt bằng gì:** hỏi **log đang nằm ở đâu** và **cần gì**: báo động là CloudWatch Logs, SQL trên S3 là Athena, OCSF là Security Lake, full-text là OpenSearch.

Xem thêm: [1.2 §1.3](../D1-detection/1.2-logging.md#13-chọn-nơi-lưu) · [1.2 §6.3](../D1-detection/1.2-logging.md#63-security-lake) · [1.2 §7.1](../D1-detection/1.2-logging.md#71-chọn-công-cụ) · [2.2 §2.1](../D2-incident-response/2.2-phan-ung-su-co.md#21-chọn-công-cụ-theo-câu-hỏi)

## 6. Bốn cách gom CloudWatch Logs nhiều tài khoản

| | Centralization rule | Subscription filter | OAM | Export task |
|---|---|---|---|---|
| Có bản sao | Có | Có | **Không**, chỉ xem | Có, theo lô |
| Đích | Log group ở tài khoản trung tâm | Kinesis, Firehose, Lambda… | Tài khoản giám sát, cùng Region | S3 |
| Chọn khi | Gom cả tổ chức, ít vận hành | Gần thời gian thực tới SIEM | Xem chung, không nhân bản | Xuất một lần, không gấp |

**Phân biệt bằng gì:** cần **bản sao độc lập** thì loại OAM; cần **near real time** thì loại export task.

Xem thêm: [1.2 §3.1](../D1-detection/1.2-logging.md#31-vì-sao-cần-tài-khoản-log-riêng) · [1.2 §3.2](../D1-detection/1.2-logging.md#32-centralization-rule) · [1.3 §8](../D1-detection/1.3-xu-ly-loi-giam-sat.md#8-subscription-filter-khác-tài-khoản)

## 7. CloudTrail data events và S3 server access log

| | CloudTrail data events | S3 server access log (kiểu cũ) |
|---|---|---|
| Độ trễ | Khoảng 5 phút | Vài giờ, best effort |
| Kiểm toàn vẹn | Có | Không |
| Request sai xác thực | Không ghi | **Có ghi** |
| Hành động của lifecycle | Không ghi | Có ghi |
| Phí ghi | Theo sự kiện | Chỉ phí lưu |

**Phân biệt bằng gì:** cần bằng chứng tin cậy và phản ứng sớm thì data events; cần request hỏng xác thực hoặc rẻ thì server access log. Cả hai đều **không ghi ngược quá khứ**.

Xem thêm: [1.2 §5.1](../D1-detection/1.2-logging.md#51-cloudtrail-data-events-hay-s3-server-access-log) · [2.2 §1.5](../D2-incident-response/2.2-phan-ung-su-co.md#15-log-nào-chứng-minh-được-gì)

## 8. Reachability Analyzer, Network Access Analyzer, Flow Logs, Inspector

| | Reachability Analyzer | Network Access Analyzer | VPC Flow Logs | Inspector network reachability |
|---|---|---|---|---|
| Câu hỏi | A tới B **tắc ở đâu**? | Có đường nào **vi phạm** yêu cầu không? | Lưu lượng **thật** đã đi thế nào? | Cổng nào của EC2 mở ra rìa VPC? |
| Đọc | Cấu hình | Cấu hình | Metadata của gói | Cấu hình |
| Chạy khi | Bạn gọi | Bạn gọi | Liên tục sau khi bật | Mỗi 12 giờ |
| Điểm mù | Chỉ IPv4 | Chỉ IPv4, không đọc rule Network Firewall | Nội dung gói, DNS tới Amazon resolver, IMDS | Chỉ EC2 |

**Phân biệt bằng gì:** "why can't" là Reachability Analyzer; "verify no path exists" là Network Access Analyzer; "what traffic occurred" là Flow Logs; "continuously" là Inspector. Cần payload thì Traffic Mirroring.

Xem thêm: [3.3 §7.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#71-chọn-đúng-công-cụ) · [3.3 §8.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#81-vpc-flow-logs-sg-hay-nacl) · [1.2 §4.1](../D1-detection/1.2-logging.md#41-chọn-theo-vị-trí-trong-mạng)

# Ứng phó sự cố

## 9. Bộ máy tự động khắc phục

| | Lambda | SSM Automation | Step Functions | Config remediation |
|---|---|---|---|---|
| Hợp với | Một, hai lời gọi API | Các bước vận hành có version | Rẽ nhánh, song song, chờ lâu | Sửa cấu hình sai theo rule |
| Duyệt tay | Tự viết | `aws:approve` (không dùng khi chạy nhiều tài khoản) | `.waitForTaskToken`, chỉ Standard | Chế độ manual |

**Phân biệt bằng gì:** đề nói "noncompliant" thì Config; "retries, parallel, approval" thì Step Functions; "runbook" thì SSM Automation. OpsCenter là nơi **theo dõi việc**, không phải bộ máy chạy.

Xem thêm: [2.1 §6.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#61-chọn-bộ-máy-chạy) · [2.1 §2.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#21-chọn-công-cụ) · [6.3 §2](../D6-governance/6.3-danh-gia-tuan-thu.md#2-sửa-tự-động-remediation)

## 10. Ai giúp được gì khi có sự cố

| Đầu mối | Việc | Điều kiện |
|---|---|---|
| **AWS Security Incident Response** | Phân loại finding, mở case, kỹ sư 24/7 | Đăng ký dịch vụ; khoanh vùng hộ mặc định tắt |
| **Shield Response Team (SRT)** | **Chỉ DDoS** | Shield Advanced kèm gói Support phù hợp |
| **AWS CIRT** | Hỗ trợ phân tích, khôi phục | Qua support case |
| **AWS Trust & Safety** | Tài nguyên AWS của **người khác** đang hại bạn, hoặc ngược lại | Biểu mẫu báo lạm dụng |

**Phân biệt bằng gì:** DDoS là SRT; triage finding GuardDuty là Security Incident Response; báo lạm dụng là Trust & Safety.

Xem thêm: [2.1 §4.3](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#43-ai-giúp-được-gì) · [2.1 §4.4](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#44-dịch-vụ-aws-security-incident-response)

## 11. Chọn lớp cô lập

| Lớp | Cắt được | Không cắt được |
|---|---|---|
| Security group cách ly | Kết nối **mới** của đúng máy đó | Kết nối đang được theo dõi, DNS tới Amazon resolver |
| Network ACL | Cả kết nối đang mở, theo IP | Traffic trong cùng subnet, DNS tới Amazon resolver, IMDS |
| DNS Firewall | Tên miền C2, rò qua DNS | Máy nối thẳng IP |
| Deny, thu hồi phiên, vô hiệu khoá | Lời gọi API của danh tính | Backdoor trong hệ điều hành |
| SCP, OU cách ly | Principal của tài khoản thành viên, kể cả root | Management account, service-linked role, principal bên ngoài |

**Phân biệt bằng gì:** "immediately terminate existing connections" là NACL. Máy bị chiếm luôn cần ít nhất hai lớp: **mạng** và **danh tính**.

Xem thêm: [2.2 §4.2](../D2-incident-response/2.2-phan-ung-su-co.md#42-chọn-lớp-cô-lập) · [2.2 §5.1](../D2-incident-response/2.2-phan-ung-su-co.md#51-ec2-bị-chiếm) · [4.2 §8.2](../D4-iam/4.2-phan-quyen.md#82-thu-hồi-phiên-đang-sống)

# Mạng và biên

## 12. SG, NACL, Network Firewall, DNS Firewall, WAF, Shield

| | Tầng, vị trí | Mạnh ở | Không làm được |
|---|---|---|---|
| **Security group** | ENI, stateful | Allow theo CIDR, prefix list, SG khác | Deny; lọc DNS tới VPC Resolver |
| **Network ACL** | Subnet, stateless | Deny dải IP, cắt kết nối đang mở | Lọc trong cùng subnet; tham chiếu SG; lọc DNS tới VPC Resolver, IMDS |
| **Network Firewall** | VPC, qua route table | Danh sách tên miền (SNI, Host), IPS, TLS inspection | Kiểm DNS tới Amazon resolver; gắn vào ALB |
| **DNS Firewall** | Route 53 VPC Resolver | Chặn tên miền, DGA, DNS tunneling | Máy nối thẳng IP, DoH |
| **WAF** | HTTP ở CloudFront, ALB, API Gateway REST… | SQLi, XSS, bot, rate limit, geo theo đường dẫn | Gắn vào NLB, EC2, Global Accelerator |
| **Shield Standard** | Biên AWS, miễn phí | DDoS L3/L4 phổ biến | SRT, bù chi phí |
| **Shield Advanced** | Tài nguyên **đã thêm protection** | SRT, cost protection, health-based detection | Tự bảo vệ tài nguyên chưa thêm |

- NACL stateless: quên mở cổng tạm thời ở chiều về là hỏng.
- DNS Firewall mặc định **fail closed**. Network Firewall chỉ có tác dụng khi route table đã trỏ vào endpoint.
- Appliance của hãng thứ ba thì dùng Gateway Load Balancer.

**Phân biệt bằng gì:** đọc **thứ cần lọc**: IP và cổng là SG, NACL; tên miền đi ra là Network Firewall; truy vấn DNS là DNS Firewall; nội dung HTTP là WAF; lưu lượng DDoS là Shield.

Xem thêm: [3.3 §1.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#11-so-sánh-ở-mức-cấu-hình) · [3.3 §2.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#21-khi-nào-cần) · [3.3 §3.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#31-resolver-dns-firewall) · [3.1 §2.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#21-web-acl-gắn-vào-đâu) · [3.1 §6.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#61-shield-standard-và-shield-advanced)

## 13. Ba công cụ địa lý và ba kiểu ký URL

| Địa lý | CloudFront geographic restrictions | WAF geo match | Route 53 geolocation |
|---|---|---|---|
| Tác dụng | Chặn cả distribution | Chặn, đếm, kết hợp đường dẫn | Chỉ trả DNS khác nhau |

| Ký | CloudFront signed URL | CloudFront signed cookie | S3 presigned URL |
|---|---|---|---|
| Hợp với | Từng file | Nhiều file, không đổi URL | Tải lên, tải xuống thẳng S3 |
| Quyền theo | Key group của distribution | Key group của distribution | **Principal đã ký**; hỏng khi credentials tạm hết hạn |

**Phân biệt bằng gì:** chặn **một đường dẫn** theo nước là WAF; "many files, same URLs" là signed cookie; "upload directly to S3" là presigned URL.

Xem thêm: [3.1 §3.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#31-chặn-theo-địa-lý-ba-công-cụ-khác-nhau) · [3.1 §4.3](../D3-infrastructure-security/3.1-bao-mat-edge.md#43-nội-dung-riêng-tư-signed-url-và-signed-cookie) · [4.1 §8.1](../D4-iam/4.1-xac-thuc.md#81-thời-hạn-thật)

## 14. Session Manager, EIC, EIC Endpoint, Verified Access, Client VPN

| | Session Manager | EC2 Instance Connect | EIC Endpoint | Verified Access | Client VPN |
|---|---|---|---|---|---|
| Cho vào | Một máy | Một máy | Một máy private | **Từng ứng dụng** | **Mạng**, theo CIDR |
| Cổng inbound trên máy | Không | 22 | 22, 3389 từ SG của endpoint | Từ SG của endpoint | Theo SG |
| Cần trên máy, client | SSM Agent và quyền | Gói EIC | Key pair riêng, hoặc gói EIC nếu dùng khoá tạm | Trình duyệt; TCP cần client riêng | Client VPN |
| Ghi nội dung phiên | **Có** (trừ port forwarding, SSH) | Không | Không | Log từng request | Chỉ [log kết nối](https://docs.aws.amazon.com/vpn/latest/clientvpn-admin/connection-logging.html) |
| Từ khoá | no inbound ports, session logs | temporary SSH key | private, no agent | without VPN, device posture | access to the entire VPC |

- Client VPN nay cũng kiểm được trạng thái thiết bị, nên riêng cụm "device posture" chưa đủ loại nó.
- Máy hỏng cấu hình mạng thì EC2 serial console.

**Phân biệt bằng gì:** quản trị **máy** hay vào **ứng dụng** hay vào **mạng**. Cần log nội dung lệnh thì chỉ Session Manager.

Xem thêm: [3.2 §7.1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#71-chọn-cách-vào-máy) · [3.3 §6.3](../D3-infrastructure-security/3.3-bao-mat-mang.md#63-thay-bastion-host) · [5.1 §6.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#61-so-sánh)

## 15. Gateway endpoint và interface endpoint

| | Gateway endpoint | Interface endpoint (PrivateLink) |
|---|---|---|
| Dịch vụ | S3, DynamoDB | Phần lớn dịch vụ AWS, SaaS, dịch vụ của bạn |
| Cơ chế | Route trong route table | ENI có IP riêng, gắn được SG |
| Từ on-premises, peering, TGW | **Không** | Có |
| Phí | Không | Theo giờ và GB |

**Phân biệt bằng gì:** người gọi ở **ngoài VPC** thì interface endpoint; S3 trong VPC và cần miễn phí thì gateway endpoint. PrivateLink riêng tư nhưng **không thay TLS**.

Xem thêm: [5.1 §5.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#51-chọn-loại-endpoint) · [3.3 §4.4](../D3-infrastructure-security/3.3-bao-mat-mang.md#44-chọn-cách-nối-vpc)

## 16. Mã hoá đường truyền: MACsec, VPN, TLS, Nitro

| | Mã hoá chặng nào | Ghi nhớ |
|---|---|---|
| **MACsec** | Router của bạn tới điểm Direct Connect (lớp 2) | Chỉ dedicated connection; muốn ép phải `must_encrypt` |
| **Site-to-Site VPN** | Thiết bị của bạn tới AWS (IPsec) | Chạy được trên Direct Connect, cả hosted |
| **Nitro** | Giữa hai EC2 được hỗ trợ, cùng VPC hoặc VPC peering | Không áp dụng khi đi qua LB, TGW |
| **TLS, mTLS** | Tới tận ứng dụng | mTLS xác thực thêm client |

**Phân biệt bằng gì:** "end-to-end" luôn cần TLS; "layer 2" là MACsec; "hosted connection" là VPN; "no performance impact between instances" là Nitro. Direct Connect tự nó **không mã hoá**.

Xem thêm: [3.3 §5.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#51-chọn-theo-yêu-cầu-mã-hoá) · [5.1 §7.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#71-nitro-encryption) · [5.1 §7.6](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#76-direct-connect-và-vpn) · [5.1 §1.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#11-chọn-chỗ-kết-thúc-tls)

# Danh tính và quyền

## 17. Các loại policy

| Policy | Gắn vào | Cấp quyền? | Tác dụng |
|---|---|---|---|
| **Identity-based** | User, group, role | **Có** | Principal này làm được gì |
| **Resource-based** | Bucket, key, queue, trust policy… | **Có** | Ai vào được tài nguyên này |
| **Permissions boundary** | User, role | Không | Trần cho một entity |
| **Session policy** | Phiên lúc tạo | Không | Thu hẹp một phiên |
| **SCP** | Root, OU, tài khoản | Không | Trần cho **principal** của tổ chức |
| **RCP** | Root, OU, tài khoản | Không | Trần cho **tài nguyên**, kể cả với người gọi bên ngoài |
| **Declarative policy** | Root, OU, tài khoản | Không | Khoá **cấu hình** của dịch vụ |
| **VPC endpoint policy** | Endpoint | Không | Request đi qua endpoint đó |

| | SCP | RCP | Declarative policy (EC2, S3) |
|---|---|---|---|
| Chặn người ngoài tổ chức | Không | **Có** | Tuỳ thuộc tính |
| Áp lên management account | Không | Không | **Có** |
| Service-linked role | Không giới hạn | Không giới hạn | Bị ràng buộc |
| Phạm vi dịch vụ | Mọi action IAM của dịch vụ | Theo [danh sách hỗ trợ](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_rcps.html) | Theo thuộc tính có hỗ trợ |

- Explicit Deny ở bất kỳ lớp nào cũng thắng.
- Khác tài khoản: identity policy bên gọi **và** resource policy bên nhận đều phải Allow.
- Boundary có thể bị resource policy cùng tài khoản vượt qua khi cấp thẳng cho user ARN hoặc role session ARN. Điều tuyệt đối cấm thì viết Deny.

**Phân biệt bằng gì:** "ai trong công ty được làm gì" là SCP; "ai chạm được vào dữ liệu công ty" là RCP; "thuộc tính luôn ở giá trị này" là declarative; "dev tự tạo role mà không leo thang" là boundary.

Xem thêm: [4.2 §1.1](../D4-iam/4.2-phan-quyen.md#11-các-loại-policy) · [4.2 §1.3](../D4-iam/4.2-phan-quyen.md#13-resource-policy-có-thể-vượt-qua-boundary-và-session-policy) · [4.2 §1.4](../D4-iam/4.2-phan-quyen.md#14-khác-tài-khoản-cả-hai-bên-phải-cho-phép) · [6.1 §3.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#31-hai-nhóm) · [4.2 §5.1](../D4-iam/4.2-phan-quyen.md#51-permissions-boundary-cho-đội-khác-tự-tạo-role-mà-không-leo-thang)

## 18. Ba condition chống confused deputy

| | `sts:ExternalId` | `aws:SourceArn`, `aws:SourceAccount` | `aws:SourceOrgID` |
|---|---|---|---|
| Người gọi | Nhà cung cấp bên thứ ba assume role | Dịch vụ AWS làm thay **một** tài nguyên, tài khoản | Dịch vụ AWS làm thay **cả tổ chức** |
| Đặt ở | Trust policy | Resource policy | Resource policy, RCP |

**Phân biệt bằng gì:** bên gọi là **vendor** thì external ID; là **service principal** thì nhóm `aws:Source…`. Người dùng trong tổ chức thì `aws:PrincipalOrgID`.

Xem thêm: [4.2 §2.2](../D4-iam/4.2-phan-quyen.md#22-bên-thứ-ba-stsexternalid) · [4.2 §2.3](../D4-iam/4.2-phan-quyen.md#23-dịch-vụ-aws-gọi-vào-resource-awssourcearn-và-các-key-cùng-nhóm)

## 19. Identity Center, IAM federation, Cognito, Roles Anywhere

| Ai cần vào | Dùng | Nhận được |
|---|---|---|
| Nhân viên, nhiều tài khoản | **IAM Identity Center** | Phiên role theo permission set |
| Nhân viên, một tài khoản hoặc trust riêng từng role | **SAML, OIDC thẳng vào IAM** | Phiên role |
| Khách của ứng dụng | **Cognito user pool** | JWT |
| Khách gọi thẳng S3, DynamoDB | **Cognito identity pool** | Credentials AWS tạm |
| CI/CD có OIDC (GitHub Actions) | **IAM OIDC provider**, khoá claim `sub` | Credentials tạm |
| Máy chủ ngoài AWS có X.509 | **IAM Roles Anywhere** | Credentials tạm |
| Người dùng cuối trong ứng dụng, cần phân quyền mịn | **Verified Permissions** (Cedar) | Allow, Deny; ứng dụng tự thi hành |

- SAML lo đăng nhập, **SCIM** lo tạo và gỡ user. Thiếu SCIM thì phải tạo user tay.
- Vô hiệu user ở Identity Center không cắt phiên role đang mở (tối đa 12 giờ).

**Phân biệt bằng gì:** hỏi **ai** (nhân viên, khách, máy) rồi hỏi **cần JWT hay credentials AWS**.

Xem thêm: [4.1 §1](../D4-iam/4.1-xac-thuc.md#1-chọn-cách-xác-thực) · [4.1 §4](../D4-iam/4.1-xac-thuc.md#4-amazon-cognito) · [4.2 §3.1](../D4-iam/4.2-phan-quyen.md#31-iam-roles-anywhere) · [4.2 §3.2](../D4-iam/4.2-phan-quyen.md#32-amazon-verified-permissions-và-cedar) · [4.1 §2.7](../D4-iam/4.1-xac-thuc.md#27-thu-hồi-truy-cập-khi-một-người-nghỉ-việc)

## 20. Ba loại Directory Service

| | AWS Managed Microsoft AD | AD Connector | Simple AD |
|---|---|---|---|
| Bản chất | AD thật trong AWS | Proxy về AD có sẵn | Samba 4 |
| Trust | Có | Không | Không |
| Mất đường về on-premises | User trong AD của AWS vẫn vào | **Xác thực dừng** | Không phụ thuộc |
| Tình trạng | Dùng bình thường | Dùng bình thường | Không nhận khách mới |

**Phân biệt bằng gì:** "no data replicated to AWS" là AD Connector; "trust", hoặc RDS for SQL Server cần thư mục do AWS quản lý là Managed AD (RDS for SQL Server cũng nối thẳng được self-managed AD). Identity Center cần trust **hai chiều**.

Xem thêm: [4.1 §9](../D4-iam/4.1-xac-thuc.md#9-aws-directory-service)

## 21. Role cho container

| | Ai dùng | Triệu chứng khi thiếu quyền |
|---|---|---|
| **ECS task execution role** | ECS agent, Fargate: kéo image, ghi log, nạp secret | Task **không khởi động** |
| **ECS task role** | Code trong container | `AccessDenied` trong log ứng dụng |

| | EKS Pod Identity | IRSA |
|---|---|---|
| Chuẩn bị | Agent và association | OIDC provider cho từng cluster |
| Trust policy | Một principal, dùng lại nhiều cluster | Ghi OIDC provider và service account |
| Session tag cho ABAC | Có sẵn | Không |
| Chạy trên Fargate | Không | Có |

**Phân biệt bằng gì:** lỗi trước hay sau khi container chạy; "reuse one role across clusters" là Pod Identity.

Xem thêm: [4.1 §7.2](../D4-iam/4.1-xac-thuc.md#72-ecs-task-role-và-task-execution-role) · [4.1 §7.3](../D4-iam/4.1-xac-thuc.md#73-eks-pod-identity-và-irsa) · [3.2 §3.1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#31-chọn-đúng-role)

## 22. Ba analyzer của IAM Access Analyzer và Policy Simulator

| | External access | Internal access | Unused access | Policy Simulator |
|---|---|---|---|---|
| Tìm | Chia sẻ ra ngoài vùng tin cậy | Principal nội bộ nào vào được tài nguyên đã chọn | Role, key, quyền không dùng | Policy này có cho action X không |
| Phạm vi | **Từng Region** | Tài nguyên được chọn | Tạo một nơi | Một lần thử |
| Phí | Không | Có | Có | Không |

Trong CI/CD thì dùng `CheckNoNewAccess`, `CheckAccessNotGranted`, `CheckNoPublicAccess`.

**Phân biệt bằng gì:** ngoài, trong hay thừa. Analyzer nói **có thể**, CloudTrail nói **đã**.

Xem thêm: [4.2 §8.1](../D4-iam/4.2-phan-quyen.md#81-iam-access-analyzer) · [4.2 §7.5](../D4-iam/4.2-phan-quyen.md#75-chọn-công-cụ-nào)

# Bảo vệ dữ liệu

## 23. Nguồn khoá KMS và CloudHSM

| | AWS managed key | Customer managed key | Imported (`EXTERNAL`) | CloudHSM key store | XKS (key store ngoài AWS) |
|---|---|---|---|---|---|
| Ai sinh khoá | AWS | KMS | **Bạn** | Sinh trong cluster của bạn | **Bạn**, ngoài AWS |
| Khoá nằm ở | KMS | KMS | KMS, bạn giữ bản gốc | HSM của cluster | Ngoài AWS |
| Sửa key policy | **Không** | Có | Có | Có | Có |
| Chia sẻ khác tài khoản | **Không** | Có | Có | Có | Có |
| Xoay tự động | Mỗi năm, bắt buộc | Tuỳ chọn, 90–2.560 ngày | Không; có on-demand | Không | Không |
| Đặt hạn dùng | Không | Không | **Có**, tối đa 365 ngày | Không | Không |
| Bạn lo độ sẵn sàng | Không | Không | Giữ bản gốc | Cluster ít nhất 2 HSM, 2 AZ | Proxy và key manager |

- **AWS owned key** không nằm trong tài khoản của bạn, không thấy trong CloudTrail.
- **CloudHSM dùng trực tiếp** khi cần PKCS #11, JCE, tự quản user của HSM. Dịch vụ như S3 không gọi thẳng CloudHSM; muốn SSE-KMS thì đi qua key store.
- "FIPS 140-3 level 3" không tự dẫn tới CloudHSM, vì HSM của KMS cũng đạt.

**Phân biệt bằng gì:** "share", "key policy" là customer managed; "retain a copy", "expire" là imported; "single-tenant HSM" cùng SSE-KMS là CloudHSM key store; "outside of AWS" là XKS.

Xem thêm: [5.2 §1.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#11-ba-loại-kms-key) · [5.2 §1.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#12-kms-cloudhsm-hay-cả-hai) · [5.3 §6](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#6-chọn-nguồn-key-material) · [5.3 §5.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#51-giới-hạn-chung)

## 24. Tắt, xoá, xoay khoá

| Thao tác | Hiệu lực | Quay lại | Dữ liệu cũ |
|---|---|---|---|
| Disable | Gần như ngay | Bất cứ lúc nào | Đọc lại được khi bật |
| Schedule deletion | Gần như ngay | Trong 7–30 ngày | Mất vĩnh viễn sau hạn |
| Xoá key material (imported) | Ngay | Nhập lại đúng bản gốc | Đọc lại được khi nhập lại |
| Xoay | Dùng bản mới cho lần mã hoá sau | Không cần | Vẫn đọc được, **không** mã hoá lại |

**Phân biệt bằng gì:** "immediately unusable but recoverable" là disable hoặc xoá key material, không phải schedule deletion. Dịch vụ đang giữ data key trong bộ nhớ vẫn chạy tiếp.

Xem thêm: [5.3 §3.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#31-xoay-khoá) · [5.3 §3.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#32-vô-hiệu-hoá-và-xoá) · [5.3 §4.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#42-hết-hạn-và-xoá-key-material)

## 25. Các kiểu mã hoá S3

| | SSE-S3 | SSE-KMS | DSSE-KMS | SSE-C | Client-side |
|---|---|---|---|---|---|
| Khoá | S3 giữ | KMS key | KMS và lớp thứ hai do S3 giữ | Bạn gửi theo request | Ứng dụng giữ |
| Quyền và dấu vết riêng ở KMS | Không | **Có** | Có | Không | Tuỳ nơi giữ khoá |
| Bucket Key | Không cần | Có | **Không** | Không | Không |
| S3 thấy dữ liệu rõ | Có | Có | Có | Có, lúc xử lý | **Không** |
| Từ khoá | default, no extra cost | audit, control key access | two independent layers | customer-provided keys | encrypt before sending |

- SSE-S3 là mặc định cho object mới. SSE-C bị tắt mặc định từ 4/2026 ở phần lớn bucket; phạm vi cụ thể ở [X2 mục 8](X2-tu-khoa-de.md#8-đáp-án-cũ-nay-đã-đổi).
- Default encryption không phải bắt buộc: header trong request thắng, nên cần bucket policy.
- Bucket Key đổi encryption context từ object ARN sang bucket ARN.

**Phân biệt bằng gì:** ai giữ khoá và **mã hoá trước hay sau khi tới S3**.

Xem thêm: [5.2 §2.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#21-bốn-kiểu-server-side-encryption) · [5.2 §2.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#22-mã-hoá-mặc-định-không-phải-là-bắt-buộc) · [5.2 §2.3](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#23-s3-bucket-key) · [5.2 §1.3](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#13-server-side-hay-client-side)

## 26. Secrets Manager và Parameter Store

| | Secrets Manager | Parameter Store `SecureString` |
|---|---|---|
| Tự động xoay | **Có** | Không |
| Khác tài khoản | Resource policy | Tier advanced, qua RAM |
| Nhân bản Region | **Có** | Không có sẵn |
| Dung lượng | 65.536 byte | 4 KB, advanced 8 KB |
| Chi phí | Theo secret và lời gọi | Standard miễn phí |

Cả hai cần customer managed key khi chia sẻ khác tài khoản.

**Phân biệt bằng gì:** có chữ "rotate" hoặc "replicate" là Secrets Manager; cấu hình thường và "lowest cost" là Parameter Store.

Xem thêm: [5.3 §1.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#11-secrets-manager-hay-parameter-store) · [5.3 §1.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#13-ba-cách-xoay)

## 27. ACM và AWS Private CA

| | ACM public | ACM import | Private CA |
|---|---|---|---|
| Ai tin | Trình duyệt, mọi client | Tuỳ CA đã ký | Chỉ client đã cài root CA của bạn |
| Gia hạn | Tự động (cần xác minh và đang dùng hoặc đã xuất) | **Tự import lại** | ACM tự gia hạn nếu xin qua ACM; `IssueCertificate` thì tự lo |
| Dùng cho | ELB, CloudFront, API Gateway; bản exportable dùng được ngoài | Dịch vụ tích hợp | Tên nội bộ, mTLS, thiết bị, Roles Anywhere |

- CloudFront chỉ đọc chứng chỉ ACM ở `us-east-1`. ALB cần chứng chỉ ở Region của ALB.
- Private CA chế độ short-lived: tối đa 7 ngày, có thể bỏ hạ tầng thu hồi, ACM **không** tự gia hạn.

**Phân biệt bằng gì:** client là **công chúng** hay **nội bộ**. "Trust anchor", "mutual TLS", "internal names" là Private CA.

Xem thêm: [5.3 §8.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#81-các-loại-chứng-chỉ-trong-acm) · [5.3 §8.4](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#84-aws-private-ca) · [5.1 §1.5](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#15-mtls-kiểm-cả-chứng-chỉ-của-client)

## 28. Các cơ chế khoá chống xoá

| | S3 Object Lock | Glacier Vault Lock | AWS Backup Vault Lock | Logically air-gapped vault | EBS snapshot lock |
|---|---|---|---|---|---|
| Khoá cái gì | Từng **version** object | Policy của vault Glacier kiểu cũ | Recovery point trong vault | Recovery point, luôn compliance | Một snapshot |
| Thời gian thử | Dùng governance | 24 giờ để `CompleteVaultLock` | Grace time, tối thiểu 3 ngày | Không | Cooling-off 1–72 giờ, tuỳ chọn |
| Điểm riêng | Governance, compliance, **legal hold** | Không áp cho object S3 | Thiếu `--changeable-for-days` là chỉ governance | Chia sẻ qua RAM, restore thẳng | Docs khuyên không khoá snapshot do AWS Backup tạo; dùng Vault Lock |

- Compliance: không ai gỡ được, kể cả root. Governance: người có quyền bypass gỡ được.
- Không cơ chế nào ở trên bảo vệ **KMS key**. Xoá key thì dữ liệu vẫn mất.
- MFA Delete, versioning và Recycle Bin chống xoá nhầm, không phải WORM.

**Phân biệt bằng gì:** dữ liệu ở đâu (S3, vault Backup, snapshot) và **ai không được gỡ**. "Source account compromised" là air-gapped vault; "unknown retention" là legal hold.

Xem thêm: [5.2 §5.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#51-s3-object-lock) · [5.2 §5.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#52-glacier-vault-lock) · [5.2 §8.4](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#84-vault-lock) · [5.2 §8.5](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#85-logically-air-gapped-vault-và-multi-party-approval) · [2.2 §1.6](../D2-incident-response/2.2-phan-ung-su-co.md#16-chuỗi-giữ-bằng-chứng)

## 29. DLM, AWS Backup và replication

| | DLM | AWS Backup | Replication |
|---|---|---|---|
| Phạm vi | EBS snapshot, AMI | Nhiều dịch vụ, cả tổ chức | S3, EFS… |
| Bất biến | Không | Vault Lock | Tuỳ đích |
| Chống ghi đè, xoá nhầm | Có, theo snapshot | Có | **Không đủ**: ghi đè hỏng cũng được chép. S3 không chép thao tác xoá theo version ID, và mặc định không chép delete marker (cấu hình có `Filter`) |

**Phân biệt bằng gì:** chỉ EBS và rẻ là DLM; "centrally", "compliance", nhiều dịch vụ là AWS Backup; replication phục vụ sẵn sàng, không thay backup.

Xem thêm: [5.2 §8.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#81-dlm-hay-aws-backup) · [5.2 §7.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#71-s3-replication-với-sse-kms)

## 30. Tìm và che dữ liệu nhạy cảm

| Dữ liệu ở | Công cụ | Che được? |
|---|---|---|
| S3 | Macie | **Không**, chỉ tìm |
| CloudWatch Logs | Data protection policy; `logs:Unmask` để xem gốc | Có, chỉ log mới |
| SNS | Message data protection (chỉ khách cũ) | Có |
| Prompt và câu trả lời của LLM | Bedrock Guardrails | Có |
| Glue ETL, Redshift | Detect PII, dynamic data masking | Có |

**Phân biệt bằng gì:** "discover" là Macie; "mask" thì chọn theo **nơi chứa dữ liệu**.

Xem thêm: [5.3 §7.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#71-cloudwatch-logs-data-protection-policy) · [5.3 §7.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#73-chọn-công-cụ-theo-nơi-chứa-dữ-liệu) · [1.1 §5.1](../D1-detection/1.1-giam-sat-canh-bao.md#51-macie)

# Quản trị và tuân thủ

## 31. Config, Audit Manager, Artifact, Trusted Advisor, Well-Architected

| | Trả lời | Cách đánh giá | Rule riêng | Tự sửa |
|---|---|---|---|---|
| **Config** | Cấu hình lúc đó ra sao, có hợp rule không | Tự động | Có (Guard, Lambda) | Có, qua SSM |
| **Security Hub CSPM** | Điểm theo chuẩn | Tự động | Chỉnh tham số một số control | Qua EventBridge |
| **Audit Manager** | Bằng chứng **của bạn** theo framework | Gom bằng chứng | Custom framework | Không |
| **Artifact** | Báo cáo SOC, ISO **của AWS**; BAA | Tải về | Không | Không |
| **Trusted Advisor** | Kiểm tra theo danh sách có sẵn | Tự động | Không | Qua EventBridge |
| **Well-Architected Tool** | Thiết kế có theo best practice không | **Người trả lời** | Custom lens | Không |

Audit Manager không nhận khách mới từ 30/4/2026; thiết kế mới dùng conformance pack. Trong đề, "collect evidence" vẫn trỏ tới Audit Manager.

**Phân biệt bằng gì:** bằng chứng về **AWS** là Artifact, về **bạn** là Audit Manager; "configuration history" là Config; "review architecture" là Well-Architected Tool.

Xem thêm: [6.3 §6.1](../D6-governance/6.3-danh-gia-tuan-thu.md#61-bằng-chứng-về-ai) · [6.3 §7.3](../D6-governance/6.3-danh-gia-tuan-thu.md#73-chọn-công-cụ-nào) · [6.3 §6.2](../D6-governance/6.3-danh-gia-tuan-thu.md#62-aws-audit-manager)

## 32. Organization rule, conformance pack, aggregator

| | Organization Config rule | Conformance pack | Aggregator |
|---|---|---|---|
| Triển khai xuống tài khoản | Có, từng rule | Có, cả gói kèm remediation | **Không, chỉ đọc** |
| Cần recorder ở thành viên | Có | Có | Có, để có dữ liệu |

**Phân biệt bằng gì:** "deploy" là rule hoặc pack; "view" là aggregator.

Xem thêm: [6.3 §4](../D6-governance/6.3-danh-gia-tuan-thu.md#4-config-cho-nhiều-tài-khoản) · [6.3 §1.5](../D6-governance/6.3-danh-gia-tuan-thu.md#15-conformance-pack) · [1.1 §7.2](../D1-detection/1.1-giam-sat-canh-bao.md#72-conformance-pack-hay-security-hub-cspm)

## 33. Firewall Manager, StackSets, RAM, Service Catalog

| | Firewall Manager | StackSets | RAM | Service Catalog |
|---|---|---|---|---|
| Chia sẻ gì | **Luật bảo vệ**: WAF, SG, Shield, Network Firewall | **Template**, triển khai hộ | **Tài nguyên đang chạy** | **Template đã duyệt**, người dùng tự bấm |
| Tài khoản mới | Tự phủ | Tự phủ nếu service-managed và bật auto deployment | Tự có nếu chia sẻ cho OU, tổ chức | Theo chia sẻ portfolio |
| Điều kiện hay quên | Config bật ở mọi tài khoản | Service-managed không triển khai vào management account; self-managed thì được nếu có role | Bên nhận vẫn cần identity policy | Launch role có ở tài khoản nhận |

- S3 bucket thường và secret không chia sẻ bằng RAM; dùng resource policy.
- Docs nói Network Security Manager đang thay Firewall Manager, nhưng chưa có đường di chuyển và chưa phủ hết loại policy ([6.2 §6.1](../D6-governance/6.2-trien-khai-an-toan.md#61-firewall-manager-làm-gì)). Exam guide vẫn ghi Firewall Manager.

**Phân biệt bằng gì:** "centrally manage WAF, security groups" là Firewall Manager; "share a subnet, transit gateway" là RAM; "without permissions to underlying services" là Service Catalog; "deploy a baseline" là StackSets.

Xem thêm: [6.2 §6.1](../D6-governance/6.2-trien-khai-an-toan.md#61-firewall-manager-làm-gì) · [6.2 §4.1](../D6-governance/6.2-trien-khai-an-toan.md#41-hai-mô-hình-quyền) · [6.2 §7.1](../D6-governance/6.2-trien-khai-an-toan.md#71-cơ-chế) · [6.2 §8.1](../D6-governance/6.2-trien-khai-an-toan.md#81-ram-hay-service-catalog)

## 34. Kiểm template và bảo vệ stack

| Công cụ | Kiểm gì | Chặn ở đâu |
|---|---|---|
| **cfn-lint** | Cú pháp, giá trị thuộc tính | Pipeline |
| **CloudFormation Guard** | Luật của công ty | Pipeline |
| **CloudFormation Hooks** | Luật, bất kể ai chạy stack; cả Cloud Control API. Không thấy thao tác console, SDK gọi thẳng dịch vụ | **Phía AWS**, chế độ `FAIL` |
| **Config** | Tài nguyên đã tạo | Không chặn |

| Cơ chế | Chặn |
|---|---|
| Termination protection | Xoá stack |
| Stack policy | Sửa, thay, xoá tài nguyên **trong lúc update** |
| `DeletionPolicy` | Mất tài nguyên khi xoá stack |
| `UpdateReplacePolicy` | Mất bản cũ khi update buộc thay thế |

**Phân biệt bằng gì:** "regardless of who deploys" là Hooks; "during updates" là stack policy; "accidental deletion of the stack" là termination protection.

Xem thêm: [6.2 §2.1](../D6-governance/6.2-trien-khai-an-toan.md#21-bốn-cơ-chế-bảo-vệ-mỗi-cái-chặn-một-việc) · [6.2 §3.1](../D6-governance/6.2-trien-khai-an-toan.md#31-công-cụ-nào-kiểm-gì)

## 35. Preventive, detective, proactive và chuyện tag

| Control Tower | Cơ chế | Tác dụng |
|---|---|---|
| **Preventive** | SCP, RCP, declarative policy | Chặn hành động |
| **Detective** | Config rule | Báo, không chặn |
| **Proactive** | CloudFormation Hook | Chặn trước khi tạo, chỉ khi đi qua CloudFormation |

| Yêu cầu về tag | Công cụ |
|---|---|
| Đúng giá trị, đúng chữ hoa thường | Tag policy |
| **Không cho tạo** khi thiếu tag | SCP với `Null` trên `aws:RequestTag` |
| Chặn thiếu tag **chỉ trong IaC** | Tag policy "Required tag key" (`report_required_tag_for`) với Hook, Terraform, Pulumi |
| Tìm cái đang thiếu tag | Config `required-tags` |

**Phân biệt bằng gì:** tạo tay bằng console thì proactive không thấy; tag policy **chuẩn hoá** (và chặn thiếu tag trong IaC), còn bắt buộc có tag với **mọi đường tạo** thì cần SCP.

Xem thêm: [6.1 §2.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#24-ba-kiểu-control) · [6.2 §5.1](../D6-governance/6.2-trien-khai-an-toan.md#51-chọn-đúng-công-cụ)

## 36. Trusted access, delegated administrator, delegation policy

| | Trusted access | Delegated administrator | Delegation policy |
|---|---|---|---|
| Trao cho | **Dịch vụ AWS** | Một tài khoản, quản trị **dịch vụ** | Tài khoản thành viên, quản lý **organization policy** |
| Ví dụ | GuardDuty đọc cấu trúc tổ chức | Security Tooling quản GuardDuty | Đội nền tảng sửa SCP |

**Phân biệt bằng gì:** quản **dịch vụ** hay quản **SCP**. Tài khoản delegated administrator vẫn bị SCP và RCP áp lên.

Xem thêm: [6.1 §1.5](../D6-governance/6.1-quan-ly-da-tai-khoan.md#15-trusted-access-và-hai-kiểu-uỷ-quyền) · [6.1 §7.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#72-bảng-tra-dịch-vụ)

# GenAI

## 37. Kiểm soát cho ứng dụng Bedrock

| Công cụ | Làm gì | Không làm |
|---|---|---|
| **Bedrock Guardrails** | Lọc prompt attack, chủ đề cấm, PII, grounding | Kiểm kết quả tool khi gọi `Converse` |
| **AgentCore Policy** | Quyết định agent được gọi tool nào, bằng Cedar | Lọc nội dung |
| **Model invocation logging** | Ghi prompt và câu trả lời, mặc định tắt | Chặn |
| **CloudTrail** | Ai gọi model nào | Ghi nội dung prompt |
| **GuardDuty AI Protection** | Phát hiện gọi model bất thường | Chặn |

Bắt buộc guardrail có ba tầng: IAM condition `bedrock:GuardrailIdentifier`, cấu hình ở mức tài khoản, và Bedrock policy của Organizations.

**Phân biệt bằng gì:** lọc **nội dung** là Guardrails; kiểm **hành động** của agent là AgentCore Policy; cần **nội dung đã trao đổi** là invocation logging.

Xem thêm: [3.2 §9.2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#92-bedrock-guardrails) · [3.2 §9.3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#93-bắt-buộc-dùng-guardrail) · [3.2 §9.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#94-agent-và-tool) · [3.2 §9.6](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#96-ghi-log-và-phát-hiện)

---

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
