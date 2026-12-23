# Nhật ký

- **2026-12-23 · Đợt 1 (khung): xong.** Exam guide SCS-C03, 6 domain, 16 task, 70 skill (7 skill mới); STYLE, audit, bảng dùng lại từ SAP.
- **2026-12-23 · Đợt 2 (file mẫu Task 4.2): xong, chủ repo đã duyệt.** Agent khác soát độc lập với docs AWS: 17 góp ý, áp 15 (2 lỗi sai: câu Deny ABAC bỏ lọt `DeleteTags` không nêu tag, lệnh CI không tự dừng khi FAIL).
  - Chưa chạy thử policy, CLI, truy vấn nào trên tài khoản AWS thật.
  - Docs không nói rõ: `aws:SourceIp` khi FAS bắt đầu từ request qua VPC endpoint; Policy Simulator với resource policy của IAM role (hai trang docs lệch nhau); `aws:TagKeys` khi `DeleteTags` không nêu tag (suy ra).
  - Bảng leo thang đặc quyền (mục 8.3) phần lớn suy ra từ ý nghĩa API, không có một trang docs riêng.
- **2026-12-23 · Đợt 3 và 4 (15 file task còn lại, soát độc lập): xong.** 16/16 file, 70/70 skill, audit 0 lỗi. Mỗi file: một agent viết, một agent khác soát với docs AWS, áp góp ý rồi mới push.
  - Chưa chạy thử policy, CLI, truy vấn nào trên AWS thật; Mermaid chưa render thử.
  - Docs AWS tự mâu thuẫn hoặc không nói rõ: tên detail-type đăng nhập console (`Signin` / `Sign In`, mẫu lọc theo tiền tố); mandatory control ở landing zone 4.0; số security group gốc của Firewall Manager (1 hay 3); cửa sổ quét lại image ECR của Inspector (7 hay 14 ngày); xoay on-demand cho multi-Region key EXTERNAL; thứ tự lấy RAM và cô lập EC2; đổi security group có chắc chắn cắt tracked connection không; `AWS-DisableIncomingSSHOnPort22` có xoá rule dải cổng không.
- **2026-12-23 · Đợt 5 (phần X, lab, tổng quan): xong.** 5 file tổng hợp, 10 lab, 7 file tổng quan, README. Tất cả đã được một agent khác soát. **Giai đoạn 1 (tài liệu học) hoàn tất.**
  - 57 sơ đồ Mermaid đã qua bộ phân tích cú pháp của mermaid; chưa xem bằng mắt.
  - Lab **chưa chạy trên AWS thật**. Mọi khối lệnh qua `bash -n` và `zsh -n`; lab 1–5 chạy thử với máy chủ giả trên máy; luật Guard ở lab 10 chạy bằng `cfn-guard` 3.4.0. Thời gian chờ và nguyên văn thông báo lỗi chưa kiểm được.
  - Docs không nói rõ: câu multiple response chọn thiếu có được điểm một phần không; `put-bucket-encryption` không khai `BlockedEncryptionTypes` có giữ chặn SSE-C không; metric `FailedInvocations` khi event vào DLQ.
  - Amazon Q Business có trong danh sách dịch vụ của exam guide nhưng không skill nào nêu tên, nên chưa có file nào nhắc tới.

## Việc tiếp theo (chưa giao)

- Giai đoạn 2: câu hỏi tự luyện, đề thi thử, trainer. Cần plan riêng được duyệt.
- Sửa các lỗi của bộ SAP-C03 dưới đây.

## Lỗi tìm thấy trong bộ SAP-C03 (chưa sửa, chờ chủ repo quyết)

- 1.3: private IP VPN và Accelerated VPN. 1.4: nơi gắn WAF (dòng 346, 551), DRT nay là SRT (349), CloudFront Anycast static IP (705), GWLB lớp 3, tham chiếu SG qua TGW.
- 2.1: S3 ABAC phải bật theo bucket; trust hai chiều với AD on-premises (90, 134, 440); GitHub OIDC thiếu `sub` bị IAM chặn; re-provision permission set; Simple AD ngừng nhận khách mới.
- 2.2: Aurora snapshot khác RDS (164); EBS associated KMS key (121, 163); `hsm1.medium` hết hỗ trợ; Private CA và ACM short-lived; giới hạn 25 lần xoay on-demand, chu kỳ 90–2.560 ngày.
- 2.3: Inspector Code Security (466); mandatory control "luôn bật" (132); hạn mức đóng tài khoản theo quy mô (67); KMS key chia sẻ được qua RAM; Backup vault phải là loại air-gapped (4.2–4.3).
- 2.4: nên thêm CloudWatch là hướng thay CloudTrail Lake. 5.1: account gate là Lambda (372), cú pháp cdk-nag v2, execution role mặc định của StackSets. 5.3: subscription filter tới OpenSearch.
