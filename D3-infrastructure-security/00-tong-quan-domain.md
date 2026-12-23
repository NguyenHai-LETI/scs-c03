# 🧱 Tổng quan Domain 3 — Infrastructure Security (18%)

> 3 task, 16 skill · khoảng 9 trên 50 câu tính điểm (suy từ trọng số, AWS không công bố số câu) · [Tổng quan kỳ thi](../00-tong-quan-scs-c03.md)

Domain có nhiều skill nhất. Học theo đường đi của request: biên, mạng, máy, rồi model.

## 1. Domain này kiểm gì

1. **Biên:** chặn xa origin, không cho đi vòng, biết lớp nào trả lỗi ([3.1](../D3-infrastructure-security/3.1-bao-mat-edge.md)).
2. **Compute và GenAI:** image sạch, role đúng, quét và vá, vào máy không mở cổng, guardrail cho model ([3.2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md)).
3. **Mạng:** lọc, phân đoạn, kết nối hybrid, tìm đường mạng thừa ([3.3](../D3-infrastructure-security/3.3-bao-mat-mang.md)).

Cả ba task statement đều có chữ "troubleshoot". Hãy luyện đọc log WAF, flow log và trạng thái Systems Manager, đừng chỉ học tên dịch vụ.

## 2. Bản đồ task → skill → file

| Task | Skill | Nội dung | Mới ở C03? | Đọc ở |
|---|---|---|---|---|
| 3.1 | 3.1.1 | Chọn chiến lược theo mối đe doạ | | [3.1 §1](../D3-infrastructure-security/3.1-bao-mat-edge.md#1-chọn-chiến-lược-theo-mối-đe-doạ) |
| 3.1 | 3.1.2 | WAF, CloudFront, CORS, Shield, IoT policy | | [3.1 §2](../D3-infrastructure-security/3.1-bao-mat-edge.md#2-aws-waf), [3.1 §4](../D3-infrastructure-security/3.1-bao-mat-edge.md#4-cloudfront), [3.1 §5](../D3-infrastructure-security/3.1-bao-mat-edge.md#5-s3-cors), [3.1 §6](../D3-infrastructure-security/3.1-bao-mat-edge.md#6-ddos-shield-và-anti-ddos-rule-group), [3.1 §7](../D3-infrastructure-security/3.1-bao-mat-edge.md#7-api-gateway-global-accelerator-và-route-53), [3.1 §8](../D3-infrastructure-security/3.1-bao-mat-edge.md#8-aws-iot-core-policy) |
| 3.1 | 3.1.3 | Địa lý, rate limit, JA3/JA4 | | [3.1 §3](../D3-infrastructure-security/3.1-bao-mat-edge.md#3-địa-lý-tốc-độ-và-dấu-vân-tay-client) |
| 3.1 | 3.1.4 | OCSF, WAF bên thứ ba | **Mới** | [3.1 §9](../D3-infrastructure-security/3.1-bao-mat-edge.md#9-tích-hợp-ocsf-và-waf-của-bên-thứ-ba) |
| 3.2 | 3.2.1 | AMI và image cứng hoá | | [3.2 §1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#1-ami-cứng-hoá-và-imdsv2), [3.2 §2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#2-container-và-serverless-cứng-hoá) |
| 3.2 | 3.2.2 | Instance profile, task role, execution role | | [3.2 §3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#3-role-cho-workload) |
| 3.2 | 3.2.3 | Inspector, GuardDuty Runtime Monitoring | | [3.2 §4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#4-inspector-tìm-lỗ-hổng), [3.2 §5](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#5-guardduty-phát-hiện-lúc-chạy) |
| 3.2 | 3.2.4 | Vá tự động và kiểm chứng | | [3.2 §6](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#6-vá-lỗi-tự-động) |
| 3.2 | 3.2.5 | Session Manager, EC2 Instance Connect | | [3.2 §7](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#7-truy-cập-quản-trị-an-toàn) |
| 3.2 | 3.2.6 | Quét lỗ hổng trong pipeline | | [3.2 §8](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#8-bảo-mật-trong-pipeline) |
| 3.2 | 3.2.7 | Bảo vệ ứng dụng GenAI | **Mới** | [3.2 §9](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#9-bảo-vệ-ứng-dụng-genai) |
| 3.3 | 3.3.1 | Security group, NACL, Network Firewall, DNS Firewall | | [3.3 §1](../D3-infrastructure-security/3.3-bao-mat-mang.md#1-security-group-và-network-acl), [3.3 §2](../D3-infrastructure-security/3.3-bao-mat-mang.md#2-aws-network-firewall), [3.3 §3](../D3-infrastructure-security/3.3-bao-mat-mang.md#3-dns-firewall-và-gateway-load-balancer), [3.3 §8](../D3-infrastructure-security/3.3-bao-mat-mang.md#8-đọc-log-để-tìm-chỗ-chặn) |
| 3.3 | 3.3.2 | VPN, Direct Connect, MACsec | | [3.3 §5](../D3-infrastructure-security/3.3-bao-mat-mang.md#5-kết-nối-hybrid-và-đa-cloud) |
| 3.3 | 3.3.3 | Yêu cầu cho luồng hybrid, Verified Access | | [3.3 §6](../D3-infrastructure-security/3.3-bao-mat-mang.md#6-yêu-cầu-bảo-mật-cho-từng-luồng-hybrid) |
| 3.3 | 3.3.4 | Phân đoạn bắc–nam, đông–tây | | [3.3 §4](../D3-infrastructure-security/3.3-bao-mat-mang.md#4-phân-đoạn-mạng) |
| 3.3 | 3.3.5 | Tìm truy cập mạng thừa | | [3.3 §7](../D3-infrastructure-security/3.3-bao-mat-mang.md#7-tìm-truy-cập-mạng-thừa) |

## 3. Dịch vụ nối với nhau thế nào

```mermaid
flowchart LR
  U["Người dùng Internet"] --> CF["CloudFront + WAF + Shield"]
  CF -->|"OAC"| S3["S3 private"]
  CF -->|"VPC origin"| ALB["ALB"]
  ALB --> SG["Security group"]
  HY["On-premises"] -->|"VPN, Direct Connect"| TGW["Transit Gateway"]
  TGW -->|"VPC kiểm tra, appliance mode"| NFW["Network Firewall"]
  NFW --> SG
  SG --> C["EC2, ECS, EKS"]
  ADM["Quản trị viên"] -->|"Session Manager"| C
  IMG["Image Builder, ECR"] --> C
  INS["Inspector"] -.->|"tìm điểm yếu"| C
  GD["GuardDuty"] -.->|"tìm hành vi lạ"| C
  PM["Patch Manager"] -.->|"vá"| C
  C -->|"tên miền"| DNS["DNS Firewall"]
  C -->|"role hẹp"| BR["Bedrock + Guardrails"]
```

*Sơ đồ gộp nhiều kiến trúc vào một hình, không phải thiết kế bắt buộc.*

## 4. Ý cốt lõi phải nhớ

1. **Web ACL cho CloudFront tạo ở us-east-1**, scope `CLOUDFRONT`. Web ACL `REGIONAL` không chuyển sang được. ([3.1 §2.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#21-web-acl-gắn-vào-đâu))
2. **Allow kết thúc đánh giá.** Đặt Allow lên đầu cho đối tác là bỏ qua mọi rule sau. ([3.1 §2.2](../D3-infrastructure-security/3.1-bao-mat-edge.md#22-thứ-tự-rule-và-action))
3. **Đưa rule vào bằng Count trước.** Có false positive thì override đúng một rule và dùng label, đừng bỏ cả nhóm. ([3.1 §2.4](../D3-infrastructure-security/3.1-bao-mat-edge.md#24-label-tách-phát-hiện-khỏi-xử-lý), [3.1 §2.7](../D3-infrastructure-security/3.1-bao-mat-edge.md#27-quy-trình-đưa-rule-vào-production))
4. **WAF ở CloudFront vô nghĩa nếu origin còn mở.** S3 dùng OAC; ALB dùng VPC origin, hoặc prefix list kèm header bí mật. ([3.1 §4.1](../D3-infrastructure-security/3.1-bao-mat-edge.md#41-oac-cho-s3), [3.1 §4.2](../D3-infrastructure-security/3.1-bao-mat-edge.md#42-khoá-origin-lại))
5. **Inspector tìm điểm yếu, GuardDuty tìm dấu hiệu tấn công, Patch Manager sửa.** ([3.2 §4.1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#41-phạm-vi), [3.2 §5](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#5-guardduty-phát-hiện-lúc-chạy), [3.2 §6](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#6-vá-lỗi-tự-động))
6. **Mặc định không phải là bắt buộc.** Đặt IMDSv2 mặc định vẫn bị tham số lúc launch ghi đè. ([3.2 §1.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#14-bắt-buộc-imdsv2))
7. **Task execution role** kéo image, ghi log, nạp secret. **Task role** là quyền của ứng dụng. ([3.2 §3.1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#31-chọn-đúng-role))
8. **Session Manager là kết nối đi ra.** Không mở inbound trên máy; security group của VPC endpoint mới cần inbound 443. ([3.2 §7.2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#72-điều-kiện-để-instance-thành-managed-node))
9. **Security group stateful, NACL stateless.** NACL cần rule cho cổng tạm thời ở chiều về. ([3.3 §1.1](../D3-infrastructure-security/3.3-bao-mat-mang.md#11-so-sánh-ở-mức-cấu-hình), [3.3 §1.2](../D3-infrastructure-security/3.3-bao-mat-mang.md#12-cổng-tạm-thời-ephemeral-port))
10. **Network Firewall chỉ thấy gói mà route table đưa tới.** Chỉ cho danh sách tên miền ở strict order thì chọn *Drop established*; đi qua Transit Gateway thì bật appliance mode. ([3.3 §2.2](../D3-infrastructure-security/3.3-bao-mat-mang.md#22-đặt-endpoint-và-định-tuyến), [3.3 §2.4](../D3-infrastructure-security/3.3-bao-mat-mang.md#24-stateless-và-stateful), [3.3 §4.2](../D3-infrastructure-security/3.3-bao-mat-mang.md#42-bắcnam-và-đôngtây))
11. **Direct Connect không tự mã hoá.** MACsec cần `must_encrypt` mới là bắt buộc. ([3.3 §5.3](../D3-infrastructure-security/3.3-bao-mat-mang.md#53-direct-connect-và-macsec))
12. **Model không phải nơi thực thi phân quyền.** Guardrails không kiểm kết quả tool; quyền phải nằm ở IAM và tool. ([3.2 §9.1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#91-owasp-top-10-cho-llm-2025-và-biện-pháp-trên-aws), [3.2 §9.2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#92-bedrock-guardrails))

## 5. Cặp dễ lẫn

| Cặp | Câu hỏi để tách | So sánh đầy đủ |
|---|---|---|
| SG, NACL, Network Firewall, DNS Firewall, WAF, Shield | Lọc theo gì, ở tầng nào? | [X1 §12](../X-tong-hop/X1-so-sanh-dich-vu.md#12-sg-nacl-network-firewall-dns-firewall-waf-shield) |
| Geographic restriction, WAF geo match, Route 53 geolocation | Chặn hay chỉ định tuyến? | [X1 §13](../X-tong-hop/X1-so-sanh-dich-vu.md#13-ba-công-cụ-địa-lý-và-ba-kiểu-ký-url) |
| Session Manager, EIC, EIC Endpoint, Verified Access, Client VPN | Vào máy, vào ứng dụng hay vào cả mạng? | [X1 §14](../X-tong-hop/X1-so-sanh-dich-vu.md#14-session-manager-eic-eic-endpoint-verified-access-client-vpn) |
| Reachability Analyzer, Network Access Analyzer, Flow Logs, Inspector | Vì sao không tới, ai tới được, hay ai đã tới? | [X1 §8](../X-tong-hop/X1-so-sanh-dich-vu.md#8-reachability-analyzer-network-access-analyzer-flow-logs-inspector) |
| MACsec, VPN, TLS, Nitro | Mã hoá chặng nào? | [X1 §16](../X-tong-hop/X1-so-sanh-dich-vu.md#16-mã-hoá-đường-truyền-macsec-vpn-tls-nitro) |
| Role cho container | Ai dùng quyền: host, agent hay ứng dụng? | [X1 §21](../X-tong-hop/X1-so-sanh-dich-vu.md#21-role-cho-container) |
| Các kiểm soát cho Bedrock | Nội dung, quyền, hay ghi vết? | [X1 §37](../X-tong-hop/X1-so-sanh-dich-vu.md#37-kiểm-soát-cho-ứng-dụng-bedrock) |

## 6. Liên hệ với domain khác

| Domain | Chỗ nối |
|---|---|
| [D1](../D1-detection/00-tong-quan-domain.md) | Log WAF và flow log vào kho chung; Security Lake nhận OCSF ([1.2 §4](../D1-detection/1.2-logging.md#4-log-mạng), [1.2 §6.3](../D1-detection/1.2-logging.md#63-security-lake)) |
| [D2](../D2-incident-response/00-tong-quan-domain.md) | Cô lập máy bằng SG và NACL; Shield Advanced phải cấu hình trước ([2.2 §4.2](../D2-incident-response/2.2-phan-ung-su-co.md#42-chọn-lớp-cô-lập), [2.1 §4.5](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#45-shield-advanced-phải-cấu-hình-trước-khi-bị-ddos)) |
| [D4](../D4-iam/00-tong-quan-domain.md) | `iam:PassRole`, trust policy của role gắn vào compute ([4.2 §2.5](../D4-iam/4.2-phan-quyen.md#25-iampassrole), [4.1 §7](../D4-iam/4.1-xac-thuc.md#7-credentials-cho-workload)) |
| [D5](../D5-data-protection/00-tong-quan-domain.md) | TLS từng chặng, VPC endpoint, key policy cho OAC ([5.1 §1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#1-tls-trên-load-balancer), [5.1 §5](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#5-truy-cập-riêng-tư-bằng-vpc-endpoint-và-privatelink), [5.3 §2.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#21-key-policy-tách-người-quản-trị-và-người-dùng)) |
| [D6](../D6-governance/00-tong-quan-domain.md) | Firewall Manager, declarative policy cho IMDSv2 và VPC BPA ([6.2 §6](../D6-governance/6.2-trien-khai-an-toan.md#6-firewall-manager-và-cấu-hình-từ-một-nguồn), [6.1 §6.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#62-policy-cho-ec2)) |

## 7. Lab liên quan

| Lab | Luyện được gì |
|---|---|
| [L07](../labs/L07-cloudfront-waf-oac.md) | OAC, managed rule Count rồi Block, phân biệt 403 của S3 và của WAF (3.1.2, 3.1.3) |
| [L08](../labs/L08-session-manager-imdsv2.md) | Session Manager qua endpoint, IMDSv2, flow log (3.2.1, 3.2.5, 3.3.1, 3.3.4) |
| [L06](../labs/L06-co-lap-ec2-thu-bang-chung.md) | Cô lập mạng khi có sự cố (nối sang Domain 2) |

## 8. Thứ tự đọc đề xuất

1. [3.3 §1](../D3-infrastructure-security/3.3-bao-mat-mang.md#1-security-group-và-network-acl) và [3.3 §8](../D3-infrastructure-security/3.3-bao-mat-mang.md#8-đọc-log-để-tìm-chỗ-chặn): lọc gói và đọc flow log, nền cho phần còn lại.
2. [3.1 §2](../D3-infrastructure-security/3.1-bao-mat-edge.md#2-aws-waf) rồi [3.1 §3](../D3-infrastructure-security/3.1-bao-mat-edge.md#3-địa-lý-tốc-độ-và-dấu-vân-tay-client) và [3.1 §4](../D3-infrastructure-security/3.1-bao-mat-edge.md#4-cloudfront), sau đó làm [L07](../labs/L07-cloudfront-waf-oac.md).
3. [3.2 §3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#3-role-cho-workload) và [3.2 §7](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#7-truy-cập-quản-trị-an-toàn), sau đó làm [L08](../labs/L08-session-manager-imdsv2.md).
4. [3.2 §4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#4-inspector-tìm-lỗ-hổng), [3.2 §5](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#5-guardduty-phát-hiện-lúc-chạy), [3.2 §6](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#6-vá-lỗi-tự-động): đọc liền để thấy vòng tìm, vá, kiểm lại.
5. [3.3 §2](../D3-infrastructure-security/3.3-bao-mat-mang.md#2-aws-network-firewall), [3.3 §4](../D3-infrastructure-security/3.3-bao-mat-mang.md#4-phân-đoạn-mạng), [3.3 §5](../D3-infrastructure-security/3.3-bao-mat-mang.md#5-kết-nối-hybrid-và-đa-cloud): Network Firewall, phân đoạn, hybrid.
6. [3.2 §9](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#9-bảo-vệ-ứng-dụng-genai) và [3.1 §9](../D3-infrastructure-security/3.1-bao-mat-edge.md#9-tích-hợp-ocsf-và-waf-của-bên-thứ-ba): hai skill mới.
7. Phần còn lại đọc theo bảng ở mục 2. Chốt bằng [X2 Domain 3](../X-tong-hop/X2-tu-khoa-de.md#4-domain-3--infrastructure-security-18).

> Exam guide còn nêu CodeGuru Security và Amazon Q Developer cho skill 3.2.6. Thực tế đã khác, xem [3.2 §8.1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#81-exam-guide-và-thực-tế).

## 9. Tự kiểm nhanh

- Nhận 403: làm sao biết do WAF, CloudFront, S3 hay ứng dụng? ([3.1 §10](../D3-infrastructure-security/3.1-bao-mat-edge.md#10-lần-theo-một-lỗi-403))
- Rate-based rule gắn ở ALB sau CloudFront chặn gần hết người dùng: vì sao, sửa ở đâu? ([3.1 TH1](../D3-infrastructure-security/3.1-bao-mat-edge.md#tình-huống-1-rate-based-rule-chặn-gần-như-mọi-người-dùng))
- Đội vận hành chỉ mở TCP 443 vào và ra trên NACL: kết nối hỏng ở chiều nào? ([3.3 TH1](../D3-infrastructure-security/3.3-bao-mat-mang.md#tình-huống-1-ứng-dụng-timeout-sau-khi-siết-nacl))
- Hai VPC nói chuyện lúc được lúc không qua VPC kiểm tra: nghi gì đầu tiên? ([3.3 TH2](../D3-infrastructure-security/3.3-bao-mat-mang.md#tình-huống-2-kết-nối-giữa-hai-vpc-lúc-được-lúc-không))
- Máy trong subnet private không hiện ở Systems Manager: ba điều kiện cần kiểm? ([3.2 TH1](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#tình-huống-1-ec2-trong-subnet-private-không-hiện-trong-systems-manager))
- Inspector không có finding cho một máy: kết luận được gì? ([3.2 TH2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#tình-huống-2-inspector-không-quét-một-số-tài-nguyên))
- Ba tầng bắt buộc guardrail là gì, và quyền nào hay bị thiếu khi bật toàn tổ chức? ([3.2 §9.3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#93-bắt-buộc-dùng-guardrail), [3.2 TH5](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#tình-huống-5-bật-guardrail-toàn-tổ-chức-xong-ứng-dụng-bedrock-lỗi-hàng-loạt))
- VPN trên Direct Connect báo UP mà dữ liệu vẫn đi không mã hoá: vì sao? ([3.3 TH4](../D3-infrastructure-security/3.3-bao-mat-mang.md#tình-huống-4-vpn-trên-direct-connect-up-nhưng-kiểm-toán-thấy-dữ-liệu-không-mã-hoá))
- Log của WAF hãng khác muốn vào Security Lake: ai chuyển sang OCSF, dạng file nào? ([3.1 §9.2](../D3-infrastructure-security/3.1-bao-mat-edge.md#92-thêm-custom-source))

---

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
