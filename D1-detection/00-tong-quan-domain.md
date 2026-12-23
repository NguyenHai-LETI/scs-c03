# 🛰️ Tổng quan Domain 1 — Detection (16%)

> 3 task, 13 skill · khoảng 8 trên 50 câu tính điểm (suy từ trọng số, AWS không công bố số câu) · [Tổng quan kỳ thi](../00-tong-quan-scs-c03.md)

Đọc file này để biết học gì, theo thứ tự nào. Cơ chế, policy và lệnh nằm ở ba file task.

## 1. Domain này kiểm gì

Ba câu hỏi nối tiếp nhau:

1. **Phát hiện bằng gì?** Từ mối đe doạ chọn đúng cảm biến và đúng đường báo tin ([1.1](../D1-detection/1.1-giam-sat-canh-bao.md)).
2. **Bằng chứng nằm ở đâu?** Chọn nguồn log, đưa về tài khoản log riêng, chống xoá, truy vấn được ([1.2](../D1-detection/1.2-logging.md)).
3. **Vì sao im lặng?** Log thiếu, alarm câm, rule không chạy: tìm chặng bị đứt và sửa đúng một quyền ([1.3](../D1-detection/1.3-xu-ly-loi-giam-sat.md)).

So với SAP: SAP hỏi chọn kiến trúc giám sát nào. SCS đưa thêm bucket policy, event pattern, tên metric và hỏi chỗ sai.

## 2. Bản đồ task → skill → file

| Task | Skill | Nội dung | Đọc ở |
|---|---|---|---|
| 1.1 | 1.1.1 | Từ workload ra yêu cầu giám sát | [1.1 §1](../D1-detection/1.1-giam-sat-canh-bao.md#1-từ-workload-và-mối-đe-doạ-ra-yêu-cầu-giám-sát) |
| 1.1 | 1.1.2 | Health check, canary, AWS Health | [1.1 §2](../D1-detection/1.1-giam-sat-canh-bao.md#2-kiểm-tra-sức-khoẻ-tài-nguyên) |
| 1.1 | 1.1.3 | Gom sự kiện nhiều tài khoản, nhiều Region | [1.1 §3](../D1-detection/1.1-giam-sat-canh-bao.md#3-gom-sự-kiện-bảo-mật-về-một-nơi) |
| 1.1 | 1.1.4 | GuardDuty, Macie, metric, alarm, dashboard | [1.1 §4](../D1-detection/1.1-giam-sat-canh-bao.md#4-guardduty), [1.1 §5](../D1-detection/1.1-giam-sat-canh-bao.md#5-macie-inspector-detective-và-access-analyzer), [1.1 §6](../D1-detection/1.1-giam-sat-canh-bao.md#6-metric-alarm-và-dashboard) |
| 1.1 | 1.1.5 | Conformance pack, automation rule, State Manager | [1.1 §7](../D1-detection/1.1-giam-sat-canh-bao.md#7-tự-động-đánh-giá-và-điều-tra) |
| 1.2 | 1.2.1 | Chọn nguồn log và nơi lưu | [1.2 §1](../D1-detection/1.2-logging.md#1-chọn-nguồn-log-và-nơi-lưu), [1.2 §5](../D1-detection/1.2-logging.md#5-log-của-dịch-vụ-biên-ứng-dụng-và-dữ-liệu) |
| 1.2 | 1.2.2 | Organization trail, tài khoản log, CloudWatch agent | [1.2 §2](../D1-detection/1.2-logging.md#2-cloudtrail), [1.2 §3](../D1-detection/1.2-logging.md#3-cloudwatch-logs-và-tài-khoản-log-riêng) |
| 1.2 | 1.2.3 | Kho log bất biến, Security Lake, SIEM | [1.2 §6](../D1-detection/1.2-logging.md#6-kho-log-bất-biến-security-lake-và-siem) |
| 1.2 | 1.2.4 | Logs Insights, Athena, Security Hub findings | [1.2 §7](../D1-detection/1.2-logging.md#7-phân-tích-log) |
| 1.2 | 1.2.5 | Chuẩn hoá và tương quan: OpenSearch, Lambda, Grafana | [1.2 §8](../D1-detection/1.2-logging.md#8-chuẩn-hoá-tách-trường-và-tương-quan) |
| 1.2 | 1.2.6 | Log mạng: VPC, Transit Gateway, Resolver | [1.2 §4](../D1-detection/1.2-logging.md#4-log-mạng) |
| 1.3 | 1.3.1 | Kiểm chức năng, quyền, cấu hình của nguồn log | [1.3 §1](../D1-detection/1.3-xu-ly-loi-giam-sat.md#1-quy-trình-lần-lỗi), [1.3 §2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#2-quyền-tối-thiểu-theo-cặp-nguồn-và-đích), [1.3 §3](../D1-detection/1.3-xu-ly-loi-giam-sat.md#3-lambda-và-api-gateway), [1.3 §4](../D1-detection/1.3-xu-ly-loi-giam-sat.md#4-cloudfront-elb-s3-waf-và-resolver), [1.3 §12](../D1-detection/1.3-xu-ly-loi-giam-sat.md#12-health-check-báo-sai) |
| 1.3 | 1.3.2 | Sửa cấu hình sai: trail, flow log, agent, alarm, rule | [1.3 §5](../D1-detection/1.3-xu-ly-loi-giam-sat.md#5-cloudtrail-không-giao-log) tới [1.3 §11](../D1-detection/1.3-xu-ly-loi-giam-sat.md#11-dịch-vụ-phát-hiện-không-có-finding) |

Domain này không có skill nào mới ở C03.

## 3. Dịch vụ nối với nhau thế nào

```mermaid
flowchart LR
  subgraph EV["Bằng chứng thô"]
    CT["CloudTrail"]
    NL["Flow Logs, Resolver query logs"]
    AL["Log ứng dụng, OS"]
  end
  subgraph DET["Kết luận có sẵn"]
    GD["GuardDuty"]
    MI["Macie, Inspector"]
    CF["Config"]
  end
  CT --> S3["S3 ở tài khoản log, Object Lock"]
  NL --> S3
  AL --> CW["CloudWatch Logs"]
  CT --> CW
  CW -->|"metric filter"| ALM["Alarm"]
  CT -->|"một API call"| EB["EventBridge"]
  GD --> EB
  GD --> SH["Security Hub CSPM"]
  MI --> SH
  CF -->|"control cần recorder"| SH
  SH --> EB
  ALM --> SNS["SNS"]
  EB --> SNS
  EB --> FIX["Lambda, SSM Automation"]
  S3 --> ATH["Athena"]
  GD -.->|"điều tra"| DET2["Detective"]
```

GuardDuty không lấy dữ liệu từ các log bạn tự bật ở khối bên trái, nên sơ đồ không nối hai khối đó.

## 4. Ý cốt lõi phải nhớ

1. **Hỏi "phát hiện cái gì" trước.** Hành vi: GuardDuty. Điểm yếu: Inspector. Nội dung S3: Macie. Lệch chuẩn: Security Hub CSPM. ([1.1 §1.3](../D1-detection/1.1-giam-sat-canh-bao.md#13-dịch-vụ-nào-phát-hiện-cái-gì))
2. **GuardDuty không cần bạn bật Flow Logs hay DNS log.** Chiều ngược lại cũng đúng: bật GuardDuty không cho bạn log để tra. ([1.1 §4.1](../D1-detection/1.1-giam-sat-canh-bao.md#41-nguồn-nền-tảng-không-cần-bật-log))
3. **Severity không phải mức ưu tiên.** Dùng root và tắt CloudTrail mặc định là Low, nên lọc thêm theo `type`. ([1.1 §4.4](../D1-detection/1.1-giam-sat-canh-bao.md#44-severity))
4. **Trusted list và suppression rule khác nhau.** Trusted list: finding không sinh ra. Suppression: vẫn sinh, tự archive, không gửi tới EventBridge, Security Hub CSPM, S3 hay Detective. Trusted list không áp dụng cho Runtime Monitoring. ([1.1 §4.6](../D1-detection/1.1-giam-sat-canh-bao.md#46-danh-sách-tin-cậy-danh-sách-đe-doạ-và-suppression-rule))
5. **Gom theo tài khoản và gom theo Region là hai việc.** Với GuardDuty, auto-enable `NEW` bỏ sót tài khoản có sẵn; muốn phủ hết thì chọn `ALL`. ([1.1 §3.3](../D1-detection/1.1-giam-sat-canh-bao.md#33-gom-theo-tài-khoản-và-theo-region-là-hai-việc-khác-nhau), [1.1 §4.8](../D1-detection/1.1-giam-sat-canh-bao.md#48-guardduty-cho-tổ-chức))
6. **Ba đường biến API call thành cảnh báo:** một lần là báo thì EventBridge, đếm ngưỡng thì metric filter, tốc độ gọi hoặc tỉ lệ lỗi lệch khỏi nền thì CloudTrail Insights. ([1.1 §6.1](../D1-detection/1.1-giam-sat-canh-bao.md#61-ba-đường-biến-một-api-call-thành-cảnh-báo))
7. **Trail mặc định chỉ ghi management event.** Data, network activity và Insights event phải bật. Lệnh đặt selector ghi đè toàn bộ. ([1.2 §2.1](../D1-detection/1.2-logging.md#21-bốn-loại-sự-kiện), [1.2 §2.4](../D1-detection/1.2-logging.md#24-event-selector-ghi-đúng-thứ-cần))
8. **Ngăn xoá và phát hiện sửa là hai việc.** Object Lock compliance ngăn xoá; log file validation chỉ chứng minh. ([1.2 §6.1](../D1-detection/1.2-logging.md#61-bucket-log-chống-xoá), [1.2 §2.6](../D1-detection/1.2-logging.md#26-kiểm-tra-tính-toàn-vẹn-của-log))
9. **Flow log có IP và cổng, không có tên miền.** Tên miền ở Resolver query logs, nội dung gói ở Traffic Mirroring. ([1.2 §4.1](../D1-detection/1.2-logging.md#41-chọn-theo-vị-trí-trong-mạng))
10. **Lần lỗi theo bốn chặng:** nguồn, giao, đích, tiêu thụ. Sửa chặng đầu tiên bị đứt. ([1.3 §1.1](../D1-detection/1.3-xu-ly-loi-giam-sat.md#11-bốn-câu-hỏi-theo-thứ-tự))
11. **Biết quyền nằm ở đâu trước khi sửa.** Có nguồn ghi bằng IAM role, có nguồn ghi bằng service principal qua resource policy. ([1.3 §2.1](../D1-detection/1.3-xu-ly-loi-giam-sat.md#21-bảng-tra))
12. **Hai metric chia đôi lỗi EventBridge:** không có `TriggeredRules` là event chưa khớp rule (sai pattern, Region, bus, hoặc rule đang tắt); `FailedInvocations` lớn hơn 0 là lỗi quyền hoặc target. Cả hai đều ổn thì xem `RetryInvocationAttempts` rồi log của target. ([1.3 §10.1](../D1-detection/1.3-xu-ly-loi-giam-sat.md#101-hai-metric-chia-đôi-bài-toán))

## 5. Cặp dễ lẫn

| Cặp | Câu hỏi để tách | So sánh đầy đủ |
|---|---|---|
| GuardDuty, Inspector, Macie, Security Hub CSPM, Detective | Đang bị tấn công, có thể bị, chứa gì, lệch chuẩn, hay vì sao? | [X1 §1](../X-tong-hop/X1-so-sanh-dich-vu.md#1-nhóm-dịch-vụ-phát-hiện-và-đánh-giá) |
| Security Hub và Security Hub CSPM | Tương quan rủi ro hay chấm chuẩn? | [X1 §2](../X-tong-hop/X1-so-sanh-dich-vu.md#2-security-hub-và-security-hub-cspm) |
| Trusted list, threat list, suppression rule | Finding có được sinh ra không? | [X1 §3](../X-tong-hop/X1-so-sanh-dich-vu.md#3-trusted-list-threat-list-và-suppression-rule-của-guardduty) |
| Metric filter, EventBridge, CloudTrail Insights | Một lần, theo ngưỡng, hay theo nền? | [X1 §4](../X-tong-hop/X1-so-sanh-dich-vu.md#4-metric-filter-eventbridge-và-cloudtrail-insights) |
| Logs Insights, Athena, Security Lake, OpenSearch | Log đang nằm ở đâu? | [X1 §5](../X-tong-hop/X1-so-sanh-dich-vu.md#5-cloudwatch-logs-s3-với-athena-security-lake-opensearch) |
| Centralization rule, subscription filter, OAM, export | Chép log hay chỉ xem? | [X1 §6](../X-tong-hop/X1-so-sanh-dich-vu.md#6-bốn-cách-gom-cloudwatch-logs-nhiều-tài-khoản) |
| CloudTrail data events và S3 server access log | Cần chắc chắn hay cần rẻ? | [X1 §7](../X-tong-hop/X1-so-sanh-dich-vu.md#7-cloudtrail-data-events-và-s3-server-access-log) |

## 6. Liên hệ với domain khác

| Domain | Chỗ nối |
|---|---|
| [D2](../D2-incident-response/00-tong-quan-domain.md) | Finding của D1 là đầu vào của D2. Log không bật trước thì D2 không có bằng chứng ([2.1 §4.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#41-bật-trước-thì-mới-có-dữ-liệu)) |
| [D3](../D3-infrastructure-security/00-tong-quan-domain.md) | Log WAF, Network Firewall, Flow Logs; Runtime Monitoring cho compute ([3.2 §5](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#5-guardduty-phát-hiện-lúc-chạy), [3.3 §8](../D3-infrastructure-security/3.3-bao-mat-mang.md#8-đọc-log-để-tìm-chỗ-chặn)) |
| [D4](../D4-iam/00-tong-quan-domain.md) | CloudTrail để tìm lý do AccessDenied; Access Analyzer ([4.2 §7.3](../D4-iam/4.2-phan-quyen.md#73-tìm-trong-cloudtrail), [4.2 §8.1](../D4-iam/4.2-phan-quyen.md#81-iam-access-analyzer)) |
| [D5](../D5-data-protection/00-tong-quan-domain.md) | Key policy cho đích log mã hoá; che dữ liệu trong log ([5.3 §2.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#21-key-policy-tách-người-quản-trị-và-người-dùng), [5.3 §7.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#71-cloudwatch-logs-data-protection-policy)) |
| [D6](../D6-governance/00-tong-quan-domain.md) | Delegated administrator, Config recorder cho mọi tài khoản ([6.1 §7](../D6-governance/6.1-quan-ly-da-tai-khoan.md#7-quản-lý-tập-trung-dịch-vụ-bảo-mật), [6.3 §1.1](../D6-governance/6.3-danh-gia-tuan-thu.md#11-recorder-và-delivery-channel)) |

## 7. Lab liên quan

| Lab | Luyện được gì |
|---|---|
| [L04](../labs/L04-cloudtrail-canh-bao-truy-van.md) | Trail, metric filter, alarm, Logs Insights, Athena (1.1.4, 1.2.2, 1.2.4) |
| [L05](../labs/L05-guardduty-eventbridge.md) | Finding qua EventBridge tới SNS, đọc DLQ, chẩn đoán bằng metric (1.1.3, 1.3.1, 1.3.2) |
| [L08](../labs/L08-session-manager-imdsv2.md) | Đọc VPC Flow Logs và biết giới hạn của nó (hỗ trợ 1.2.6) |

## 8. Thứ tự đọc đề xuất

1. [1.1 Tổng quan](../D1-detection/1.1-giam-sat-canh-bao.md#️-bức-tranh-tổng-quan) và [1.1 §1.3](../D1-detection/1.1-giam-sat-canh-bao.md#13-dịch-vụ-nào-phát-hiện-cái-gì): định vị từng dịch vụ.
2. [1.2 §2](../D1-detection/1.2-logging.md#2-cloudtrail) rồi [1.2 §4](../D1-detection/1.2-logging.md#4-log-mạng): CloudTrail và log mạng là nền của cả D1 lẫn D2.
3. [1.1 §4](../D1-detection/1.1-giam-sat-canh-bao.md#4-guardduty) và [1.1 §3](../D1-detection/1.1-giam-sat-canh-bao.md#3-gom-sự-kiện-bảo-mật-về-một-nơi): GuardDuty, rồi cách gom.
4. [1.1 §6](../D1-detection/1.1-giam-sat-canh-bao.md#6-metric-alarm-và-dashboard), sau đó làm [L04](../labs/L04-cloudtrail-canh-bao-truy-van.md).
5. [1.2 §3](../D1-detection/1.2-logging.md#3-cloudwatch-logs-và-tài-khoản-log-riêng) và [1.2 §6](../D1-detection/1.2-logging.md#6-kho-log-bất-biến-security-lake-và-siem): tài khoản log, kho bất biến, Security Lake.
6. [1.3](../D1-detection/1.3-xu-ly-loi-giam-sat.md) đọc trọn, sau đó làm [L05](../labs/L05-guardduty-eventbridge.md).
7. Chốt bằng [X2 Domain 1](../X-tong-hop/X2-tu-khoa-de.md#2-domain-1--detection-16), [X3 độ trễ log](../X-tong-hop/X3-so-lieu-gioi-han.md#6-log-độ-trễ-và-thời-gian-giữ) và phần Tình huống của ba file.

## 9. Tự kiểm nhanh

Trả lời thành lời, rồi mở link để đối chiếu.

- Một role bị lộ đã đọc object nào? Cần loại sự kiện nào, và nếu chưa bật thì còn cách nào? ([1.2 §5.1](../D1-detection/1.2-logging.md#51-cloudtrail-data-events-hay-s3-server-access-log), [2.2 TH6](../D2-incident-response/2.2-phan-ung-su-co.md#tình-huống-6-không-chứng-minh-được-file-nào-đã-bị-lấy))
- Vì sao rule bắt `CreateAccessKey` đặt ở Region của bạn không bao giờ chạy? ([1.3 TH3](../D1-detection/1.3-xu-ly-loi-giam-sat.md#tình-huống-3-rule-bắt-createaccesskey-không-bao-giờ-chạy))
- Bucket policy của organization trail cần mở đường dẫn nào, và `aws:SourceArn` là trail ở tài khoản nào? ([1.2 §2.2](../D1-detection/1.2-logging.md#22-organization-trail))
- Control của Security Hub CSPM báo `WARNING`: thiếu gì? ([1.3 §11.2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#112-security-hub-cspm))
- Agent gửi được metric nhưng không gửi được log: nghi IAM hay mạng, dựa vào dấu hiệu nào? ([1.3 TH2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#tình-huống-2-agent-gửi-được-metric-nhưng-không-gửi-được-log))
- `NODATA` và `SKIPDATA` khác nhau ra sao? ([1.3 §6.2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#62-nodata-và-skipdata))
- Khi nào subscription filter khác tài khoản cần role ở bên gửi? ([1.2 §3.3](../D1-detection/1.2-logging.md#33-subscription-filter-khác-tài-khoản))
- Alarm đã vào `ALARM` mà không có email: kiểm những gì, theo thứ tự nào? ([1.3 §9.3](../D1-detection/1.3-xu-ly-loi-giam-sat.md#93-alarm-vào-alarm-mà-không-ai-nhận-tin))
- Chọn cách xử lý dữ liệu thiếu thế nào cho metric lỗi và cho metric nhịp tim? ([1.1 §6.4](../D1-detection/1.1-giam-sat-canh-bao.md#64-chọn-cách-xử-lý-dữ-liệu-thiếu))

---

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
