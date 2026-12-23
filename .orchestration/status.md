# Nhật ký

- **2026-12-23 · Đợt 1 (khung): xong.** Exam guide SCS-C03, 6 domain, 16 task, 70 skill (7 skill mới); STYLE, audit, bảng dùng lại từ SAP.
- **2026-12-23 · Đợt 2 (file mẫu Task 4.2): xong, chủ repo đã duyệt.** Agent khác soát độc lập với docs AWS: 17 góp ý, áp 15 (2 lỗi sai: câu Deny ABAC bỏ lọt `DeleteTags` không nêu tag, lệnh CI không tự dừng khi FAIL).
  - Chưa chạy thử policy, CLI, truy vấn nào trên tài khoản AWS thật.
  - Docs không nói rõ: `aws:SourceIp` khi FAS bắt đầu từ request qua VPC endpoint; Policy Simulator với resource policy của IAM role (hai trang docs lệch nhau); `aws:TagKeys` khi `DeleteTags` không nêu tag (suy ra).
  - Bảng leo thang đặc quyền (mục 8.3) phần lớn suy ra từ ý nghĩa API, không có một trang docs riêng.
- **Đợt 3 (15 file task còn lại): đang làm.** Mỗi file: một agent viết, một agent khác soát với docs AWS.
