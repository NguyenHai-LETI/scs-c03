# Nhật ký

- **2026-12-23 · Đợt 1 (khung): xong.** Exam guide SCS-C03, 6 domain, 16 task, 70 skill (7 skill mới); STYLE, audit, bảng dùng lại từ SAP.
- **2026-12-23 · Đợt 2 (file mẫu Task 4.2): xong, chủ repo đã duyệt.** Agent khác soát độc lập với docs AWS: 17 góp ý, áp 15 (2 lỗi sai: câu Deny ABAC bỏ lọt `DeleteTags` không nêu tag, lệnh CI không tự dừng khi FAIL).
  - Chưa chạy thử policy, CLI, truy vấn nào trên tài khoản AWS thật.
  - Docs không nói rõ: `aws:SourceIp` khi FAS bắt đầu từ request qua VPC endpoint; Policy Simulator với resource policy của IAM role (hai trang docs lệch nhau); `aws:TagKeys` khi `DeleteTags` không nêu tag (suy ra).
  - Bảng leo thang đặc quyền (mục 8.3) phần lớn suy ra từ ý nghĩa API, không có một trang docs riêng.
- **2026-12-23 · Đợt 3 và 4 (15 file task còn lại, soát độc lập): xong.** 16/16 file, 70/70 skill, audit 0 lỗi. Mỗi file: một agent viết, một agent khác soát với docs AWS, áp góp ý rồi mới push.
  - Chưa chạy thử policy, CLI, truy vấn nào trên AWS thật; Mermaid chưa render thử.
  - Docs AWS tự mâu thuẫn hoặc không nói rõ: tên detail-type đăng nhập console (`Signin` / `Sign In`, mẫu lọc theo tiền tố); mandatory control ở landing zone 4.0; số security group gốc của Firewall Manager (1 hay 3); cửa sổ quét lại image ECR của Inspector (7 hay 14 ngày); xoay on-demand cho multi-Region key EXTERNAL; thứ tự lấy RAM và cô lập EC2; đổi security group có chắc chắn cắt tracked connection không; `AWS-DisableIncomingSSHOnPort22` có xoá rule dải cổng không.
- **Đợt 5 (phần X, lab, tổng quan): đang làm, tạm dừng 2026-12-23 17:05.** Xem "Làm tiếp từ đây".

## Làm tiếp từ đây

Các file dưới đây **chỉ có trên máy, chưa commit, chưa soát**. Đừng chạy `git clean`.

| Việc | Trạng thái |
|---|---|
| `labs/L01`–`L10` | Viết xong. Hai lượt soát bị dừng giữa chừng, chưa có góp ý nào: soát lại từ đầu |
| `X-tong-hop/X1-so-sanh-dich-vu.md`, `X2-tu-khoa-de.md` | Viết xong. Lượt soát bị dừng: soát lại từ đầu |
| `X-tong-hop/X3-so-lieu-gioi-han.md`, `X5-runbook-thu-tu-buoc.md` | Viết xong, chưa soát. Ở X3, soi cột "trước đây" vì một phần chưa có nguồn |
| `X-tong-hop/X4-doc-policy.md` | Chưa có file. Nội dung: checklist thứ tự đánh giá, condition operator khi key vắng mặt, 10–14 policy ngắn (có bản cố ý sai kèm bản sửa), cách đọc AccessDenied, khác tài khoản, lệnh Access Analyzer. Không lặp policy của 4.2 |
| `D*/00-tong-quan-domain.md` (6 file), `00-tong-quan-scs-c03.md` | Chưa viết |
| README, link tới X/labs/tổng quan, audit cuối | Chưa làm |

- Quy trình: tối đa 4 agent song song (opus, effort medium). Người soát không sửa file, chỉ nộp danh sách {file, mức, đoạn cũ, đoạn mới, lý do, URL docs}; người điều phối đọc, áp, chạy audit rồi push.
- Soát lab: thử lệnh theo đúng thứ tự người học chạy, bước cố ý làm hỏng, dọn dẹp, chi phí. Luật Guard ở L10 chưa chạy thử bằng `cfn-guard`.
- Sau đợt 5: câu hỏi, đề thi, trainer là giai đoạn riêng, cần plan được duyệt.

## Lỗi tìm thấy trong bộ SAP-C03 (chưa sửa, chờ chủ repo quyết)

- 1.3: private IP VPN và Accelerated VPN. 1.4: nơi gắn WAF (dòng 346, 551), DRT nay là SRT (349), CloudFront Anycast static IP (705), GWLB lớp 3, tham chiếu SG qua TGW.
- 2.1: S3 ABAC phải bật theo bucket; trust hai chiều với AD on-premises (90, 134, 440); GitHub OIDC thiếu `sub` bị IAM chặn; re-provision permission set; Simple AD ngừng nhận khách mới.
- 2.2: Aurora snapshot khác RDS (164); EBS associated KMS key (121, 163); `hsm1.medium` hết hỗ trợ; Private CA và ACM short-lived; giới hạn 25 lần xoay on-demand, chu kỳ 90–2.560 ngày.
- 2.3: Inspector Code Security (466); mandatory control "luôn bật" (132); hạn mức đóng tài khoản theo quy mô (67); KMS key chia sẻ được qua RAM; Backup vault phải là loại air-gapped (4.2–4.3).
- 2.4: nên thêm CloudWatch là hướng thay CloudTrail Lake. 5.1: account gate là Lambda (372), cú pháp cdk-nag v2, execution role mặc định của StackSets. 5.3: subscription filter tới OpenSearch.
