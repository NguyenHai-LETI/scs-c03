# 🧭 X5 — Runbook: thứ tự bước

> Bảng ôn cho câu **ordering** (sắp bước) và **matching** (ghép cặp). Chỉ ghi khung và lý do; lệnh và policy nằm ở file task.
>
> Cách dùng: che danh sách bước, tự sắp lại, rồi đọc dòng "Bước hay bị đảo".

| Nhóm | Mục |
|---|---|
| Nguyên tắc chung để đoán đúng thứ tự | [1](#1-nguyên-tắc-xếp-thứ-tự) |
| Ứng cứu sự cố | [2](#2-ứng-cứu-sự-cố) |
| Bằng chứng, phục hồi, sao lưu | [3](#3-bằng-chứng-sao-lưu-phục-hồi) |
| Khoá, secret, chứng chỉ | [4](#4-khoá-secret-chứng-chỉ) |
| Bật dịch vụ cho cả tổ chức | [5](#5-bật-dịch-vụ-cho-cả-tổ-chức) |
| Danh tính và phân quyền | [6](#6-danh-tính-và-phân-quyền) |
| Mạng và biên | [7](#7-mạng-và-biên) |
| Lần lỗi theo thứ tự | [8](#8-lần-lỗi-theo-thứ-tự) |
| Bảng ghép cặp | [9](#9-bảng-ghép-cặp) |

---

## 1. Nguyên tắc xếp thứ tự

| Nguyên tắc | Áp vào |
|---|---|
| Chặn đường vào trước, dọn hậu quả sau | Key lộ, S3 công khai, ransomware, đào tiền ảo |
| Lấy cái dễ mất trước: RAM, rồi đĩa, rồi log đã lưu | EC2, EKS, ECS |
| Vô hiệu hoá trước, xoá sau cùng | Access key, KMS key, CA, function |
| Phía **nhận** sẵn sàng trước, phía **gửi** bật sau | Bucket policy rồi trail; trust store rồi chứng chỉ mới |
| Quyền và policy có trước, API dùng quyền gọi sau | Organization trail, chia sẻ snapshot, xoay secret |
| Quan sát trước, chặn sau | WAF Count, VPC Encryption Controls monitor, siết IAM |
| Bất biến là bước cuối, sau khi đã thử | Vault Lock |

**Khung giai đoạn ứng cứu.** AWS: Preparation → Detection → Analysis → Containment → Eradication → Recovery → Post-incident activity. NIST SP 800-61 Rev. 2 gộp Detection với Analysis, và Containment với Eradication, Recovery, thành bốn pha. Đề cho bốn ô thì theo NIST, cho nhiều ô hơn thì tách như AWS. Nguồn: [2.1 §1.1](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#11-các-giai-đoạn)

---

## 2. Ứng cứu sự cố

### 2.1 EC2 bị chiếm
1. Ghi metadata: security group, ENI, role, tag. Gắn tag mã vụ việc.
2. Bật termination protection, đặt `DeleteOnTermination=false`, tách khỏi Auto Scaling group.
3. Tách khỏi load balancer.
4. Cô lập mạng: thay security group; thêm NACL nếu còn kết nối đang mở.
5. Chặn credentials của instance role đã lộ, chừa action của SSM Agent nếu lấy RAM qua Systems Manager.
6. Lấy RAM, **rồi** snapshot mọi EBS volume. Chuyển sang tài khoản forensics.
7. Phân tích trên bản sao, tìm máy khác cùng AMI hoặc cùng role.
8. Terminate, dựng lại từ image đã vá.

- **Vì sao đúng thứ tự này:** tách khỏi ASG trước khi cô lập, vì ASG thấy máy unhealthy sẽ terminate và mất bằng chứng.
- **Bước hay bị đảo:** stop hoặc terminate ngay (mất RAM); snapshot trước RAM; quên rằng đổi security group không cắt kết nối đang được theo dõi. *Nguồn:* [2.2 §5.1](../D2-incident-response/2.2-phan-ung-su-co.md#51-ec2-bị-chiếm) · [2.2 §1.1](../D2-incident-response/2.2-phan-ung-su-co.md#11-thu-cái-dễ-mất-trước)

> **Tài liệu AWS không thống nhất** về việc cô lập trước hay lấy RAM trước.
>
> | Thứ tự | Nơi mô tả | Dấu hiệu chọn trong đề |
> |---|---|---|
> | Cô lập sớm, rồi tìm nguyên nhân | Hướng dẫn xử lý EC2 của GuardDuty | Dữ liệu đang chảy ra, đang lan sang máy khác, "immediately contain" |
> | Thu RAM (và snapshot) → cô lập | Automated Forensics Orchestrator, Security Blog | "Preserve volatile evidence", "memory analysis", không nói đang rò dữ liệu |
>
> Dù theo cách nào: lấy RAM và đĩa xong mới stop hoặc terminate. Nguồn: [2.2 §5.1](../D2-incident-response/2.2-phan-ung-su-co.md#51-ec2-bị-chiếm) · [2.1 §7](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#7-automated-forensics-orchestrator-for-amazon-ec2)

### 2.2 Credentials của instance role bị dùng ngoài máy
1. Deny trên role với credentials đã lộ.
2. Cô lập máy như mục 2.1.
3. Truy CloudTrail theo `ASIA…`, gồm cả các phiên đã chain sang role khác.
4. Vá SSRF, bắt buộc IMDSv2.
5. Thay máy.
6. Gỡ Deny.

- **Vì sao đúng thứ tự này:** credentials đang bị dùng từ ngoài nên cô lập máy không dừng được kẻ tấn công.
- **Bước hay bị đảo:** cô lập máy rồi coi là xong. Nếu bước 1 dùng *Revoke active sessions* thì phải thu hồi **lại** sau khi cô lập, vì SSRF vẫn lấy được credentials mới. *Nguồn:* [2.2 §5.2](../D2-incident-response/2.2-phan-ung-su-co.md#52-credentials-của-instance-role-bị-dùng-ngoài-máy)

### 2.3 Access key dài hạn bị lộ
1. Chuyển key sang `Inactive`.
2. Chặn các phiên tạm key đó đã sinh ra: Deny trên user và trên role đã assume.
3. Xem CloudTrail ở mọi Region, từ lúc key **bị lộ**.
4. Gỡ chỗ bám: user, key, role có trust lạ, policy version mới, Lambda, EC2.
5. Xoá key; đổi mọi secret key đó đọc được.
6. Sửa gốc: thay bằng role, xoá key khỏi repo và lịch sử Git.

- **Vì sao đúng thứ tự này:** vô hiệu hoá đảo ngược được và có tác dụng ngay; xoá thì không quay lại được.
- **Bước hay bị đảo:** xoá key trước; quên phiên tạm; coi `AWSCompromisedKeyQuarantine` là đã vô hiệu key (nó chỉ Deny một số action). *Nguồn:* [2.2 §5.3](../D2-incident-response/2.2-phan-ung-su-co.md#53-access-key-dài-hạn-bị-lộ)

### 2.4 Phiên của role bị lộ
1. Đóng đường lấy phiên mới: trust policy, IdP, máy bị chiếm.
2. Thu hồi phiên cũ: Deny khi `aws:TokenIssueTime` trước mốc hiện tại.
3. Truy các phiên đã chain, thu hồi riêng ở từng role đích.
4. Gỡ chỗ bám.
5. Sửa gốc rồi gỡ Deny.

- **Vì sao đúng thứ tự này:** thu hồi chỉ chặn phiên cấp **trước** mốc. Đường vào còn mở thì phiên mới vẫn dùng được.
- **Bước hay bị đảo:** thu hồi trước khi đóng đường vào; đi tìm nút xoá phiên trong STS (không có). *Nguồn:* [2.2 §5.4](../D2-incident-response/2.2-phan-ung-su-co.md#54-phiên-của-role-hoặc-người-dùng-sso-bị-lộ) · [4.2 §8.2](../D4-iam/4.2-phan-quyen.md#82-thu-hồi-phiên-đang-sống)

### 2.5 Người dùng Identity Center nghỉ việc hoặc bị chiếm
1. Lấy user ID, thêm vào SCP Deny theo `identitystore:userId` để cắt phiên role đang mở.
2. Gỡ phép gán tài khoản, gỡ user khỏi group.
3. Vô hiệu user ở IdP hoặc AD, nếu có.
4. Kết thúc phiên portal.
5. Vô hiệu user trong Identity Center.
6. Giữ SCP ít nhất 12 giờ rồi mới gỡ.

- **Vì sao đúng thứ tự này:** SCP cắt phiên role đang mở, nên làm trước. Khi user đã bị vô hiệu trong Identity Center, console không kết thúc phiên portal được nữa.
- **Bước hay bị đảo:** vô hiệu trong Identity Center trước khi kết thúc phiên; sửa trust policy của `AWSReservedSSO_*`. SCP không tác động lên management account: ở đó đặt cùng Deny vào inline policy của permission set. *Nguồn:* [4.1 §2.7](../D4-iam/4.1-xac-thuc.md#27-thu-hồi-truy-cập-khi-một-người-nghỉ-việc)

### 2.6 S3 bị công khai
1. Lưu bucket policy và ACL hiện tại.
2. Bật Block Public Access ở bucket; cả tài khoản nếu không ai cần công khai.
3. Tìm ai đổi cấu hình trong CloudTrail, xử lý danh tính đó.
4. Xem data event hoặc access log để biết object nào bị đọc.
5. Chạy Macie để biết object đó có dữ liệu nhạy cảm không.
6. Sửa policy, thêm SCP hoặc policy tổ chức để không tái diễn.

- **Vì sao đúng thứ tự này:** Block Public Access chặn truy cập công khai ngay cả khi policy sai còn đó, nên có thời gian điều tra. Policy chỉ cấp đích danh cho một tài khoản lạ không bị coi là công khai, vẫn phải sửa tay.
- **Bước hay bị đảo:** xoá bucket policy trước khi lưu; chạy Macie trước khi đóng truy cập; bật BPA cấp tài khoản mà chưa biết bucket nào phục vụ website. *Nguồn:* [2.2 §5.5](../D2-incident-response/2.2-phan-ung-su-co.md#55-s3-bị-công-khai-hoặc-bị-đọc-trộm)

### 2.7 Ransomware trên S3 (SSE-C)
1. Chặn danh tính đang ghi.
2. Tắt lifecycle rule kẻ tấn công thêm vào.
3. Chặn SSE-C cho ghi mới.
4. Tìm object bị hại qua data event.
5. Phục hồi version trước, hoặc restore từ backup ở tài khoản khác.

- **Vì sao đúng thứ tự này:** lifecycle có thể đang xoá version cũ, tức xoá chính đường phục hồi.
- **Bước hay bị đảo:** restore khi credentials lộ còn sống; xoá hàng loạt version hiện tại khi chưa kiểm version cũ. *Nguồn:* [2.2 §5.6](../D2-incident-response/2.2-phan-ung-su-co.md#56-ransomware-trên-s3-và-sse-c)

### 2.8 Root hoặc cả tài khoản bị chiếm
1. Đổi mật khẩu root, kiểm hộp thư email của root. Mở support case song song.
2. Vô hiệu access key của root; gỡ MFA lạ, đăng ký MFA mới.
3. Kiểm email, số điện thoại, alternate contact có bị đổi không.
4. Vô hiệu key và mật khẩu IAM user đáng ngờ; kiểm user, role, IdP mới.
5. Kiểm và bật lại CloudTrail, GuardDuty.
6. Rà tài nguyên lạ ở mọi Region.

- **Vì sao đúng thứ tự này:** ai giữ root thì hoàn tác được mọi việc bạn làm sau đó.
- **Bước hay bị đảo:** dọn EC2 lạ trước; gắn Deny policy cho root (không gắn được); dùng SCP cho management account. Tài khoản **thành viên**: dùng `AssumeRoot` hoặc chuyển vào OU cách ly. *Nguồn:* [2.2 §5.10](../D2-incident-response/2.2-phan-ung-su-co.md#510-root-hoặc-cả-tài-khoản-bị-chiếm) · [6.1 §8.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#82-stsassumeroot-và-task-policy)

### 2.9 Pod hoặc node EKS bị chiếm
1. Xác định pod, node, và workload dùng chung image hay service account.
2. NetworkPolicy chặn mọi ingress và egress của pod.
3. Thu hồi credentials của pod (IRSA, Pod Identity) hoặc của node.
4. **Cordon** node.
5. Bật termination protection và scale-in protection, gắn nhãn điều tra.
6. Thu RAM, tiến trình, trạng thái container; rồi snapshot EBS.
7. Triển khai bản đã vá, rồi mới xoá workload lỗi.

- **Vì sao đúng thứ tự này:** cordon giữ nguyên pod để điều tra mà không nhận pod mới.
- **Bước hay bị đảo:** **drain** thay vì cordon; xoá pod trước (Deployment tạo lại đúng pod lỗi). Với ECS: lấy log và trạng thái qua ECS Exec trước khi dừng task. *Nguồn:* [2.2 §5.9](../D2-incident-response/2.2-phan-ung-su-co.md#59-container-ecs-và-eks)

### 2.10 RDS bị truy cập trái phép

1. Xác định database, user, IP từ finding.
2. Chặn mạng: security group, tắt `PubliclyAccessible`.
3. Đổi mật khẩu **và** ngắt phiên đang mở trong database.
4. Snapshot làm bằng chứng.
5. Đọc audit log hoặc Database Activity Streams.
6. Dữ liệu bị sửa: point-in-time restore ra **instance mới**, mốc trước lúc bị phá.

- **Vì sao đúng thứ tự này:** chặn trước để dữ liệu ngừng bị sửa, rồi mới chốt bằng chứng.
- **Bước hay bị đảo:** chỉ đổi mật khẩu (phiên đã đăng nhập vẫn chạy); chờ restore đè lên instance cũ. *Nguồn:* [2.2 §5.7](../D2-incident-response/2.2-phan-ung-su-co.md#57-rds-và-aurora)

### 2.11 Lambda bị chiếm

1. Lấy tên, version, revision ID từ finding.
2. Đặt reserved concurrency về 0.
3. Lưu code, layer, cấu hình, resource policy, log.
4. Thu hồi phiên của execution role.
5. Tìm ai gọi `UpdateFunctionCode`.
6. Đổi secret trong biến môi trường.
7. Deploy lại từ nguồn đã kiểm, gỡ giới hạn.

- **Vì sao đúng thứ tự này:** concurrency 0 dừng lần chạy mới mà giữ nguyên hiện trường.
- **Bước hay bị đảo:** xoá function trước; gỡ giới hạn trước khi đổi secret. *Nguồn:* [2.2 §5.8](../D2-incident-response/2.2-phan-ung-su-co.md#58-lambda)

### 2.12 Đào tiền ảo trên nhiều máy

1. Tìm danh tính đã tạo máy.
2. Chặn danh tính đó.
3. Tách một máy mẫu khỏi ASG làm bằng chứng.
4. Xoá nguồn tái tạo: ASG, launch template, Spot request, ECS service.
5. Terminate phần còn lại ở mọi Region.
6. Xem chi phí, làm việc với AWS Support.

- **Vì sao đúng thứ tự này:** danh tính và ASG còn sống thì máy sẽ mọc lại.
- **Bước hay bị đảo:** terminate từng máy trước; giữ máy mẫu sau khi đã xoá hết. *Nguồn:* [2.2 §5.11](../D2-incident-response/2.2-phan-ung-su-co.md#511-đào-tiền-ảo)

---

## 3. Bằng chứng, sao lưu, phục hồi

### 3.1 Chuỗi giữ bằng chứng
1. Tính SHA-256 ngay khi thu, lưu hash tách khỏi file.
2. Chép sang tài khoản khác, bucket bật Object Lock, mã hoá bằng key riêng.
3. Khoá xoá: Object Lock cho file, snapshot lock cho EBS snapshot.
4. Chặn xoá và disable KMS key của bằng chứng.
5. Ghi nhật ký: người thu, giờ UTC, lệnh, hash. Phân tích trên bản sao.

- **Vì sao đúng thứ tự này:** hash tính sau khi chép không chứng minh được bản gốc.
- **Bước hay bị đảo:** tính hash muộn; khoá snapshot mà quên KMS key. *Nguồn:* [2.2 §1.6](../D2-incident-response/2.2-phan-ung-su-co.md#16-chuỗi-giữ-bằng-chứng)

### 3.2 Chia sẻ snapshot mã hoá sang tài khoản forensics
1. Snapshot dùng `aws/ebs`: copy sang customer managed key trước.
2. Tài khoản nguồn: key policy cho tài khoản forensics dùng key.
3. Tài khoản nguồn: `modify-snapshot-attribute` chia sẻ snapshot.
4. Tài khoản forensics: IAM policy cho role điều tra dùng key đó.
5. Tài khoản forensics: **copy** snapshot, mã hoá lại bằng key của mình.
6. Tạo volume từ bản copy, gắn read-only.

- **Vì sao đúng thứ tự này:** không sửa được key policy của AWS managed key, nên phải đổi key trước. Có bản copy thì bằng chứng không còn phụ thuộc tài khoản bị chiếm.
- **Bước hay bị đảo:** chia sẻ snapshot mà quên key; dùng thẳng snapshot được chia sẻ, không copy. *Nguồn:* [5.2 §4.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#41-quy-trình-chuẩn) · [2.2 §1.4](../D2-incident-response/2.2-phan-ung-su-co.md#14-đưa-sang-tài-khoản-forensics)

### 3.3 Phục hồi từ backup sạch
1. Xác nhận đường vào đã đóng, danh tính đã xử lý.
2. Chọn recovery point trước mốc **xâm nhập đầu tiên**.
3. Quét mã độc recovery point, dùng quét full.
4. Restore vào môi trường cách ly, tốt nhất là tài khoản sạch.
5. Vá lỗ hổng, đổi mọi secret, rồi mới nối mạng.
6. Kiểm ứng dụng và dữ liệu, chuyển traffic dần.
7. Theo dõi sát dấu hiệu cũ.

- **Vì sao đúng thứ tự này:** bản backup cũ chứa nguyên lỗ hổng đã bị khai thác.
- **Bước hay bị đảo:** chọn bản mới nhất trước lúc **phát hiện**; nối mạng trước khi vá. *Nguồn:* [2.2 §6](../D2-incident-response/2.2-phan-ung-su-co.md#6-phục-hồi-từ-bản-sao-lưu-sạch) · [5.2 §9.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#92-thứ-tự-khôi-phục)

### 3.4 AWS Backup Vault Lock
1. Tạo vault với customer managed key.
2. `put-backup-vault-lock-configuration` với retention min/max; compliance thì thêm `--changeable-for-days` (≥3).
3. Thử backup, copy và restore trong grace time.
4. Sai thì gỡ hoặc sửa trước hạn.
5. Hết grace time: khoá bất biến.

- **Vì sao đúng thứ tự này:** sau grace time không ai gỡ được, kể cả root và AWS.
- **Bước hay bị đảo:** khoá compliance xong mới thử; thiếu `--changeable-for-days` thì chỉ là governance. *Nguồn:* [5.2 §8.4](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#84-vault-lock)

---

## 4. Khoá, secret, chứng chỉ

### 4.1 Nhập key material vào KMS
1. `CreateKey` với `Origin=EXTERNAL`; key ở trạng thái `PendingImport`.
2. `GetParametersForImport`: tải wrapping public key và import token.
3. Sinh key material ở hệ thống của mình, bọc bằng public key.
4. `ImportKeyMaterial` kèm token, đặt hạn nếu cần. Key chuyển sang `Enabled`.
5. Cất bản gốc; đặt alarm trước ngày hết hạn.

- **Vì sao đúng thứ tự này:** public key và token đi theo cặp, hết hạn sau 24 giờ, nên chuẩn bị HSM trước khi tải.
- **Bước hay bị đảo:** bọc key trước khi có public key; dùng lại token cũ cho lần nhập sau. *Nguồn:* [5.3 §4.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#41-quy-trình-nhập) · [5.3 §4.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#42-hết-hạn-và-xoá-key-material)

### 4.2 Xoá KMS key an toàn
1. Xem lần dùng cuối: `get-key-last-usage`.
2. Disable key, theo dõi `DisabledException` trong CloudTrail.
3. Lên lịch xoá 7–30 ngày, đặt alarm cho mọi lần dùng key đang chờ xoá.
4. Alarm kêu: `CancelKeyDeletion`, rồi `EnableKey`.

- **Vì sao đúng thứ tự này:** disable giúp phát hiện ai còn cần key mà vẫn quay lại được ngay. Không ai báo lỗi chưa chứng minh key hết dùng: EBS volume đang gắn vẫn chạy tới lần gắn sau.
- **Bước hay bị đảo:** lên lịch xoá trước khi thử disable; quên rằng huỷ lịch xong key vẫn ở trạng thái Disabled. *Nguồn:* [5.3 §3.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#32-vô-hiệu-hoá-và-xoá)

### 4.3 Bốn bước của Lambda rotation
1. `createSecret`: sinh giá trị mới, gắn nhãn `AWSPENDING`.
2. `setSecret`: đặt giá trị mới ở database.
3. `testSecret`: đăng nhập thử bằng `AWSPENDING`.
4. `finishSecret`: chuyển nhãn `AWSCURRENT` sang version mới.

- **Vì sao đúng thứ tự này:** ứng dụng đọc `AWSCURRENT`, nên nhãn chỉ chuyển khi đã thử xong.
- **Bước hay bị đảo:** test trước set; chuyển nhãn trước test. *Nguồn:* [5.3 §1.4](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#14-bốn-bước-của-lambda-rotation) · [5.3 §1.2](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#12-version-và-staging-label)

### 4.4 Secret nằm trong code
1. Xoay secret ngay tại hệ thống dùng nó.
2. Xem log để biết secret đã bị dùng chưa.
3. Đưa giá trị mới vào Secrets Manager, cấp quyền đọc cho role.
4. Đổi code sang đọc lúc chạy, deploy.
5. Bật tự xoay; thêm quét secret vào pipeline.

- **Vì sao đúng thứ tự này:** giá trị đã lộ thì chuyển chỗ lưu không làm nó an toàn lại.
- **Bước hay bị đảo:** chuyển vào Secrets Manager mà giữ nguyên giá trị; bật tự xoay khi ứng dụng chưa đọc từ Secrets Manager. *Nguồn:* [5.3 §1.8](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#18-giám-sát-và-khi-secret-bị-lộ) · [5.3 §1.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#13-ba-cách-xoay)

### 4.5 Đổi CA của RDS
1. Cập nhật trust store của **client** bằng bundle mới.
2. Kiểm engine có cần khởi động lại không.
3. Đổi CA của instance: chờ maintenance window hoặc `--apply-immediately`.
4. Kiểm kết nối TLS.

- **Vì sao đúng thứ tự này:** bundle chứa cả CA cũ lẫn mới, nên đổi client trước không gây gián đoạn.
- **Bước hay bị đảo:** đổi CA ở server trước: client kiểm chứng chỉ sẽ mất kết nối. *Nguồn:* [5.1 §4.2](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#42-đổi-ca-của-rds)

---

## 5. Bật dịch vụ cho cả tổ chức

**Khung chung:** all features → trusted access → chỉ định delegated administrator (từ management account) → bật cho tài khoản thành viên (từ delegated administrator) → kiểm. Bảng từng dịch vụ: [6.1 §7.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#72-bảng-tra-dịch-vụ)

### 5.1 Organization trail
1. Bật all features và trusted access cho CloudTrail.
2. Tài khoản log: bucket policy có đường dẫn organization ID, `aws:SourceArn` là trail ở management account; key policy cho CloudTrail.
3. Tạo trail với `--is-organization-trail`, multi-Region, log file validation.
4. `start-logging` (khi tạo bằng CLI).
5. Kiểm `get-trail-status` và object trong bucket.
6. SCP chặn tắt hoặc sửa trail.

- **Vì sao đúng thứ tự này:** CloudTrail kiểm quyền ghi vào bucket, nên bucket phải sẵn sàng trước.
- **Bước hay bị đảo:** tạo trail trước bucket policy; quên `start-logging` khi dùng CLI; dùng `aws:PrincipalOrgID` thay cho `aws:SourceArn`. *Nguồn:* [1.2 §2.2](../D1-detection/1.2-logging.md#22-organization-trail) · [1.3 §5.2](../D1-detection/1.3-xu-ly-loi-giam-sat.md#52-bucket-policy-cho-trail-của-tổ-chức)

### 5.2 GuardDuty toàn tổ chức
1. Management account chỉ định delegated administrator, ở **từng Region**, cùng một tài khoản.
2. Delegated administrator đặt auto-enable `ALL` ở từng Region.
3. Bật protection plan cần dùng.
4. Gom finding về một nơi, tạo rule cảnh báo.
5. Kiểm danh sách tài khoản thành viên, chờ tới 24 giờ.

- **Vì sao đúng thứ tự này:** chỉ management account chỉ định được; sau đó mọi cấu hình nằm ở delegated administrator.
- **Bước hay bị đảo:** chỉ làm ở một Region; dùng `NEW` rồi chờ tài khoản **cũ** tự bật. *Nguồn:* [6.1 §7.3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#73-ví-dụ-bật-guardduty-cho-cả-tổ-chức) · [1.1 §4.8](../D1-detection/1.1-giam-sat-canh-bao.md#48-guardduty-cho-tổ-chức)

### 5.3 Security Hub CSPM toàn tổ chức
1. Bật AWS Config, ghi đủ loại tài nguyên, ở mọi tài khoản và Region.
2. Management account chỉ định delegated administrator, từ Region định làm home Region.
3. Chọn home Region và các linked Region.
4. Chọn **một** cách cấu hình: Security Hub CSPM policy (nên dùng) hoặc central configuration (cách cũ).
5. Gắn cấu hình cho root, OU hoặc tài khoản.
6. Tạo rule EventBridge ở home Region.

- **Vì sao đúng thứ tự này:** control chạy trên Config; thiếu Config thì control không có kết quả.
- **Bước hay bị đảo:** bật standard trước Config; dùng hai cách cấu hình cùng lúc; chuyển từ cách cũ mà không nhập cấu hình cũ trước. *Nguồn:* [1.1 §3.2](../D1-detection/1.1-giam-sat-canh-bao.md#32-security-hub-cspm-điều-kiện-để-có-finding) · [1.1 §3.4](../D1-detection/1.1-giam-sat-canh-bao.md#34-bật-cho-cả-tổ-chức-central-configuration-đã-thành-cách-cũ) · [6.1 §7.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#74-security-hub-cspm-ba-cách-cấu-hình)

### 5.4 Security Lake
1. Có organization trail multi-Region ghi management event đọc và ghi.
2. Management account chỉ định delegated administrator **qua Security Lake**; nên là tài khoản Log Archive.
3. Delegated administrator bật Security Lake: chọn nguồn, Region, tài khoản.
4. Đặt rollup Region và lifecycle.
5. Thêm custom source nếu cần.
6. Tạo subscriber: data access hoặc query access.
7. Kiểm nguồn bị lỗi bằng `list-data-lake-exceptions`.

- **Vì sao đúng thứ tự này:** thiếu trail thì Security Lake không có management event của CloudTrail để thu.
- **Bước hay bị đảo:** tạo subscriber trước khi có nguồn; chọn management account làm delegated administrator (không được). *Nguồn:* [1.2 §6.3](../D1-detection/1.2-logging.md#63-security-lake) · [1.3 §11.4](../D1-detection/1.3-xu-ly-loi-giam-sat.md#114-security-lake)

### 5.5 Enroll tài khoản có sẵn vào Control Tower
1. Kiểm tổ chức bật all features, tài khoản không bị SCP chặn.
2. Xử lý configuration recorder và delivery channel có sẵn.
3. Enroll từng tài khoản: tạo trước role `AWSControlTowerExecution` trong tài khoản đó, tin management account. Register OU hoặc auto-enroll thì bỏ qua bước này.
4. Thử với một OU nhỏ: register OU hoặc enroll từng tài khoản.
5. Kiểm trạng thái control và drift.
6. Mở rộng ra các OU còn lại.

- **Vì sao đúng thứ tự này:** Control Tower cần role để vào tài khoản, và tự dựng recorder nên vướng recorder cũ.
- **Bước hay bị đảo:** enroll trước khi xử lý Config; tạo role ở management account thay vì ở tài khoản đích. *Nguồn:* [6.1 §2.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#22-dựng-mới-và-dựng-trên-tổ-chức-có-sẵn) · [6.1 §2.3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#23-vướng-config-khi-enroll)

### 5.6 Firewall Manager
1. Organizations bật all features.
2. Management account chỉ định default administrator.
3. Bật AWS Config, ghi Continuous, ở từng tài khoản và Region cần bảo vệ.
4. Bật chia sẻ RAM với Organizations nếu dùng Network Firewall hoặc DNS Firewall.
5. Tạo policy, để auto remediation **tắt**, xem tài nguyên vi phạm.
6. Bật auto remediation.

- **Vì sao đúng thứ tự này:** Firewall Manager tìm tài nguyên qua Config; bật sửa tự động ngay dễ chặn nhầm.
- **Bước hay bị đảo:** tạo policy trước khi bật Config; bật remediation ngay lần đầu. *Nguồn:* [6.2 §6.2](../D6-governance/6.2-trien-khai-an-toan.md#62-điều-kiện-bắt-buộc) · [6.2 §6.4](../D6-governance/6.2-trien-khai-an-toan.md#64-remediation-phạm-vi-và-chi-phí)

### 5.7 Quản lý root tập trung
1. Bật trusted access cho IAM trong Organizations.
2. Bật hai phần: quản lý credentials của root và phiên root đặc quyền.
3. Chỉ định delegated administrator cho IAM.
4. Xoá credentials root của tài khoản thành viên.
5. Khi cần: `AssumeRoot` với đúng một task policy.

- **Vì sao đúng thứ tự này:** xoá credentials root chỉ an toàn khi đã có đường `AssumeRoot` thay thế.
- **Bước hay bị đảo:** xoá credentials trước khi bật phiên đặc quyền; áp cho management account (vẫn phải giữ MFA). *Nguồn:* [6.1 §8.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#81-quản-lý-root-tập-trung) · [6.1 §8.2](../D6-governance/6.1-quan-ly-da-tai-khoan.md#82-stsassumeroot-và-task-policy)

---

## 6. Danh tính và phân quyền

### 6.1 Đánh giá policy trong cùng tài khoản
1. **Deny tường minh** ở bất kỳ policy nào: từ chối, dừng.
2. **RCP** có Allow không.
3. **SCP** có Allow không.
4. **Resource-based policy**: Allow ở đây có thể đủ để cho phép.
5. **Identity-based policy** có Allow không.
6. **Permissions boundary** có Allow không.
7. **Session policy** có Allow không.

- **Vì sao đúng thứ tự này:** đây là trình tự docs AWS mô tả. Deny xét trước mọi Allow; hai trần của tổ chức xét trước policy trong tài khoản.
- **Bước hay bị đảo:** xét Allow trước Deny. RCP ra mắt 11/2024, nên sơ đồ trước đó không có bước 2; các bước còn lại giữ nguyên thứ tự.
- **Khác tài khoản:** cả hai bên phải Allow. KMS key policy và role trust policy phải Allow tường minh, kể cả cùng tài khoản. Nguồn: [4.2 §1.2](../D4-iam/4.2-phan-quyen.md#12-cùng-tài-khoản-hợp-hai-nguồn-cấp-rồi-giao-với-các-trần) · [4.2 §1.4](../D4-iam/4.2-phan-quyen.md#14-khác-tài-khoản-cả-hai-bên-phải-cho-phép) · [4.2 §1.5](../D4-iam/4.2-phan-quyen.md#15-hai-ngoại-lệ-kms-key-policy-và-role-trust-policy) · [docs](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html)

### 6.2 Thiết lập SAML 2.0 vào IAM
1. Đăng ký AWS làm service provider ở IdP.
2. Xuất metadata XML của IdP.
3. Tạo IAM SAML provider từ metadata đó.
4. Tạo role có trust `sts:AssumeRoleWithSAML` với provider.
5. Ở IdP: ghép nhóm với role, khai thuộc tính `Role` và `RoleSessionName`.
6. Đăng nhập thử, xem `AssumeRoleWithSAML` trong CloudTrail.

- **Vì sao đúng thứ tự này:** trust policy cần ARN của provider, còn assertion cần ARN của cả provider lẫn role.
- **Bước hay bị đảo:** tạo role trước provider; nhầm với **luồng chạy**: IdP xác thực → assertion → `AssumeRoleWithSAML` → credentials tạm. *Nguồn:* [4.1 §3.1](../D4-iam/4.1-xac-thuc.md#31-saml-20)

### 6.3 OIDC cho CI/CD
1. Lấy issuer URL và audience của IdP.
2. Tạo IAM OIDC provider.
3. Tạo role có trust `sts:AssumeRoleWithWebIdentity`, điều kiện cả `aud` lẫn `sub`.
4. Gắn permission policy tối thiểu.
5. Pipeline xin JWT, gọi `AssumeRoleWithWebIdentity`, dùng credentials tạm.
6. Xoá access key cũ trong pipeline.

- **Vì sao đúng thứ tự này:** chỉ xoá key cũ khi đường mới đã chạy.
- **Bước hay bị đảo:** chỉ kiểm `aud` (repo khác cũng qua được); viết `sub` trước khi xem giá trị repo thật sự phát ra. *Nguồn:* [4.1 §3.2](../D4-iam/4.1-xac-thuc.md#32-oidc-và-github-actions)

### 6.4 Cognito: từ đăng nhập tới gọi dịch vụ AWS
1. Người dùng đăng nhập user pool (có thể qua IdP ngoài).
2. User pool trả JWT.
3. Ứng dụng đưa ID token cho identity pool.
4. Identity pool đổi lấy credentials tạm của một role.
5. Ứng dụng gọi S3 hoặc DynamoDB bằng credentials đó.

- **Vì sao đúng thứ tự này:** user pool lo xác thực, identity pool lo credentials AWS.
- **Bước hay bị đảo:** identity pool trước user pool; dùng JWT gọi thẳng S3. *Nguồn:* [4.1 §4.4](../D4-iam/4.1-xac-thuc.md#44-identity-pool-và-chọn-role) · [4.1 §4.1](../D4-iam/4.1-xac-thuc.md#41-token)

### 6.5 Truy cập khác tài khoản bằng role
1. Tài khoản đích tạo role: trust policy tin tài khoản nguồn, thêm `sts:ExternalId` nếu là bên thứ ba.
2. Tài khoản đích gắn permission policy cho role.
3. Tài khoản nguồn cho principal quyền `sts:AssumeRole` trên ARN role đó.
4. Principal gọi `AssumeRole`, dùng credentials tạm.

- **Vì sao đúng thứ tự này:** ARN của role phải có trước thì bên nguồn mới viết được policy hẹp.
- **Bước hay bị đảo:** tạo role ở tài khoản nguồn; quên phía nguồn cũng phải cho phép. *Nguồn:* [4.2 §2.1](../D4-iam/4.2-phan-quyen.md#21-đọc-một-trust-policy) · [4.2 §2.2](../D4-iam/4.2-phan-quyen.md#22-bên-thứ-ba-stsexternalid) · [4.2 §1.4](../D4-iam/4.2-phan-quyen.md#14-khác-tài-khoản-cả-hai-bên-phải-cho-phép)

### 6.6 Siết quyền mà không làm hỏng ứng dụng
1. Đo: CloudTrail đủ một chu kỳ nghiệp vụ, last accessed, unused access.
2. Soạn: policy generation, tự thêm data event, `iam:PassRole`, resource, condition.
3. Kiểm: policy validation, custom policy check, simulator.
4. Thử ở môi trường không phải production.
5. Áp policy mới, giữ bản cũ để quay lại.
6. Theo dõi `AccessDenied` qua một chu kỳ.
7. Giữ: custom policy check trong CI, boundary hoặc SCP.

- **Vì sao đúng thứ tự này:** policy sinh từ log thiếu những gì log không ghi, nên phải bổ sung và thử.
- **Bước hay bị đảo:** gắn thẳng policy sinh tự động vào production. *Nguồn:* [4.2 §8.4](../D4-iam/4.2-phan-quyen.md#84-siết-quyền-từng-bước-mà-không-làm-hỏng-ứng-dụng)

### 6.7 Chuyển cả đội máy sang IMDSv2
1. Theo dõi metric `MetadataNoToken`, tìm phần mềm còn dùng IMDSv1.
2. Nâng SDK, agent; chỉnh hop limit nếu container cần IMDS.
3. Đặt `HttpTokens=required` cho máy đang chạy và launch template.
4. Đặt mặc định tài khoản; khoá quyền sửa mặc định.
5. SCP từ chối launch thiếu IMDSv2 và credentials lấy qua IMDSv1.

- **Vì sao đúng thứ tự này:** metric về 0 mới chứng minh được không ai còn gọi v1.
- **Bước hay bị đảo:** gắn SCP trước khi metric về 0; quên máy đang chạy (mặc định tài khoản chỉ tác động máy mới). *Nguồn:* [3.2 §1.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#14-bắt-buộc-imdsv2)

---

## 7. Mạng và biên

### 7.1 WAF: từ Count sang Block
1. Thêm rule group với action ghi đè là **Count**; bật log.
2. Cho traffic thật chạy, đọc log theo rule, URI, client.
3. Xử lý false positive bằng scope-down hoặc label.
4. Chuyển sang Block **từng rule**, đặt alarm `BlockedRequests`.
5. Tiếp tục theo dõi, lặp lại khi cập nhật version.

- **Vì sao đúng thứ tự này:** Count vẫn ghi log và gắn label mà không chặn khách thật.
- **Bước hay bị đảo:** bật Block rồi mới chỉnh; chuyển cả nhóm cùng lúc. Đang bị tấn công thì có thể Block ngay với rule hẹp. *Nguồn:* [3.1 §2.7](../D3-infrastructure-security/3.1-bao-mat-edge.md#27-quy-trình-đưa-rule-vào-production) · [3.1 §2.4](../D3-infrastructure-security/3.1-bao-mat-edge.md#24-label-tách-phát-hiện-khỏi-xử-lý)

### 7.2 mTLS trên ALB, chế độ verify
1. Đưa CA bundle của client lên S3.
2. Tạo trust store từ bundle đó.
3. Thêm CRL vào trust store nếu cần thu hồi.
4. Sửa HTTPS listener: mode `verify`, trỏ tới trust store.
5. Thử bằng client có và không có chứng chỉ.

- **Vì sao đúng thứ tự này:** listener tham chiếu ARN của trust store.
- **Bước hay bị đảo:** đưa chứng chỉ **server** vào trust store; chọn `passthrough` rồi chờ ALB kiểm chứng chỉ (lúc đó target tự kiểm). *Nguồn:* [5.1 §1.5](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#15-mtls-kiểm-cả-chứng-chỉ-của-client)

### 7.3 Bật DNSSEC signing trên Route 53
1. Hạ TTL của zone, theo dõi zone ổn định.
2. Bật ký, tạo KSK từ KMS key `ECC_NIST_P256` ở `us-east-1`.
3. Chờ thay đổi lan xong và hết TTL cũ.
4. Thêm **DS record** ở zone cha.
5. Đặt alarm `DNSSECInternalFailure`, `DNSSECKeySigningKeysNeedingAction`.

- **Vì sao đúng thứ tự này:** có DS ở zone cha mà zone chưa ký xong thì resolver kiểm DNSSEC không phân giải được.
- **Bước hay bị đảo:** thêm DS trước. **Tắt** thì ngược lại: gỡ DS → chờ TTL → tắt ký. *Nguồn:* [3.1 §7.3](../D3-infrastructure-security/3.1-bao-mat-edge.md#73-route-53-dnssec)

### 7.4 MACsec trên Direct Connect
1. Chọn dedicated connection hỗ trợ MACsec.
2. Tạo cặp CKN/CAK, gắn vào connection.
3. Khai cùng cặp khoá trên router.
4. Xác nhận liên kết đã mã hoá.
5. Chuyển encryption mode sang `must_encrypt`.

- **Vì sao đúng thứ tự này:** `must_encrypt` khi hai bên chưa khớp khoá sẽ làm rớt đường truyền.
- **Bước hay bị đảo:** đặt `must_encrypt` trước. Xoay khoá: thêm cặp mới → xác nhận → gỡ cặp cũ. *Nguồn:* [3.3 §5.3](../D3-infrastructure-security/3.3-bao-mat-mang.md#53-direct-connect-và-macsec)

### 7.5 Quy trình ngắn khác

| Quy trình | Thứ tự | Bước hay bị đảo | Nguồn |
|---|---|---|---|
| Xoay access key của IAM user | Tạo key thứ hai → chuyển mọi ứng dụng → xem last used của key cũ → `Inactive` → thử lại ứng dụng → xoá key cũ | Xoá key cũ trước khi vô hiệu và thử | [IAM docs](https://docs.aws.amazon.com/IAM/latest/UserGuide/id-credentials-access-keys-update.html) |
| Mã hoá EBS volume đang không mã hoá | Tạo snapshot → tạo volume mã hoá từ snapshot (hoặc copy snapshot có mã hoá trước) → thay volume | Tìm cách bật mã hoá ngay trên volume cũ | [5.2 §3.1](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#31-bảng-tổng-hợp) |
| Glacier Vault Lock | `InitiateVaultLock` → thử trong 24 giờ → `CompleteVaultLock` (sai thì `AbortVaultLock`) | Chờ nó tự khoá. Quá 24 giờ thì policy tự bị gỡ, trái với AWS Backup | [5.2 §5.2](../D5-data-protection/5.2-ma-hoa-luu-tru-backup.md#52-glacier-vault-lock) |
| Xoay key material tự nhập | Nhập `NEW_KEY_MATERIAL` → multi-Region key: nhập cùng material vào từng replica → `RotateKeyOnDemand` ở primary → giữ material cũ | Gọi xoay trước khi replica có material. Docs tự lệch nhau về multi-Region key loại này | [5.3 §4.3](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#43-xoay-key-material-tự-nhập) |
| Bỏ một CA của Private CA | Tạo CA thay thế → disable CA cũ → chờ chứng chỉ hết hạn → xoá | Xoá khi chứng chỉ còn hạn | [5.3 §8.4](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#84-aws-private-ca) |
| Xoay header bí mật CloudFront–ALB | CloudFront gửi thêm header mới → ALB nhận cả hai → chờ deploy → bỏ cũ ở CloudFront → bỏ cũ ở ALB | Bỏ ở ALB trước CloudFront | [3.1 §4.2](../D3-infrastructure-security/3.1-bao-mat-edge.md#42-khoá-origin-lại) |
| VPC Encryption Controls | Monitor → flow log mới có `encryption-status` → sửa luồng, khai loại trừ → enforce | VPC có sẵn không vào thẳng enforce được | [5.1 §7.2](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#72-vpc-encryption-controls) |
| Custom source của Security Lake | Đăng ký source, nhận prefix và role → chuyển log sang OCSF, Parquet → ghi đúng đường dẫn → truy vấn thử | Ghi JSON thô rồi chờ Security Lake tự chuyển | [3.1 §9.2](../D3-infrastructure-security/3.1-bao-mat-edge.md#92-thêm-custom-source) |
| Subscription filter khác tài khoản | Bên nhận tạo stream và role → tạo destination, gắn access policy → bên gửi gắn filter | Gắn filter trước khi có destination | [1.2 §3.3](../D1-detection/1.2-logging.md#33-subscription-filter-khác-tài-khoản) |
| Shield Advanced trước DDoS | Thêm protection → gắn health check đang healthy → cho SRT quyền → proactive engagement → protection group | Cấp quyền SRT lúc đang bị tấn công | [2.1 §4.5](../D2-incident-response/2.1-ke-hoach-ung-cuu.md#45-shield-advanced-phải-cấu-hình-trước-khi-bị-ddos) |

---

## 8. Lần lỗi theo thứ tự

| Triệu chứng | Kiểm lần lượt | Nguồn |
|---|---|---|
| Không thấy log | Nguồn có sinh log không → ai mang log đi (role hay service principal) → đích có nhận không (bucket policy, KMS) → bên đọc có khớp không | [1.3 §1.1](../D1-detection/1.3-xu-ly-loi-giam-sat.md#11-bốn-câu-hỏi-theo-thứ-tự) · [1.3 §1.3](../D1-detection/1.3-xu-ly-loi-giam-sat.md#13-không-phải-lỗi-log-đến-trễ) |
| Alarm `ALARM` mà không ai nhận | Lịch sử alarm → trạng thái có **chuyển** không → KMS key của topic → subscription đã xác nhận → filter policy → alarm có bị mute | [1.3 §9.3](../D1-detection/1.3-xu-ly-loi-giam-sat.md#93-alarm-vào-alarm-mà-không-ai-nhận-tin) |
| EventBridge rule không chạy | `TriggeredRules` bằng 0: pattern, Region, bus → `FailedInvocations` khác 0: quyền, target → còn lại: log của target | [1.3 §10.1](../D1-detection/1.3-xu-ly-loi-giam-sat.md#101-hai-metric-chia-đôi-bài-toán) |
| `AccessDenied` | Đọc loại policy trong thông báo → Deny tường minh hay thiếu Allow → CloudTrail → sửa đúng lớp | [4.2 §7.1](../D4-iam/4.2-phan-quyen.md#71-đọc-thông-báo-accessdenied) · [4.2 §7.3](../D4-iam/4.2-phan-quyen.md#73-tìm-trong-cloudtrail) |
| Finding GuardDuty | Finding nói gì → nạn nhân hay thủ phạm → có lời giải thích không → bằng chứng độc lập → phạm vi | [2.2 §3.1](../D2-incident-response/2.2-phan-ung-su-co.md#31-năm-câu-hỏi-theo-thứ-tự) |
| 403 ở biên | Xác định lớp trả lỗi (CloudFront, WAF, ALB, S3) rồi mới sửa | [3.1 §10](../D3-infrastructure-security/3.1-bao-mat-edge.md#10-lần-theo-một-lỗi-403) |
| Session Manager không vào được | SSM Agent → quyền của instance → đường mạng 443 tới `ssm`, `ssmmessages` → quyền của người dùng | [3.2 §7.2](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#72-điều-kiện-để-instance-thành-managed-node) · [3.2 §7.3](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#73-phân-quyền-session-manager) |

---

## 9. Bảng ghép cặp

### 9.1 Finding → hành động đầu tiên

| Finding | Hành động đầu tiên | Nguồn |
|---|---|---|
| `UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration.OutsideAWS` | Deny hoặc thu hồi phiên của role | [2.2 §5.2](../D2-incident-response/2.2-phan-ung-su-co.md#52-credentials-của-instance-role-bị-dùng-ngoài-máy) |
| `CryptoCurrency:EC2/BitcoinTool.B!DNS` | Máy lạ: tìm và chặn danh tính tạo máy, giữ một máy mẫu. Máy của mình bị cài miner: xử lý như EC2 bị chiếm (mục 2.1) | [2.2 §5.11](../D2-incident-response/2.2-phan-ung-su-co.md#511-đào-tiền-ảo) |
| `Backdoor:EC2/C&CActivity.B` | Cô lập EC2, giữ RAM và đĩa | [2.2 §5.1](../D2-incident-response/2.2-phan-ung-su-co.md#51-ec2-bị-chiếm) |
| `UnauthorizedAccess:EC2/SSHBruteForce` | Đọc `resourceRole`: `TARGET` thì đóng cổng 22, `ACTOR` thì coi máy là bị chiếm | [2.2 §3.3](../D2-incident-response/2.2-phan-ung-su-co.md#33-severity-không-phải-là-mức-ưu-tiên) |
| `Stealth:IAMUser/CloudTrailLoggingDisabled` | Bật lại trail, chặn danh tính đã tắt | [2.2 §3.3](../D2-incident-response/2.2-phan-ung-su-co.md#33-severity-không-phải-là-mức-ưu-tiên) · [1.1 §7.4](../D1-detection/1.1-giam-sat-canh-bao.md#74-từ-finding-tới-hành-động) |
| `Policy:IAMUser/RootCredentialUsage` | Xác minh với người giữ root; không giải thích được thì theo mục 2.8 | [2.2 §3.3](../D2-incident-response/2.2-phan-ung-su-co.md#33-severity-không-phải-là-mức-ưu-tiên) · [2.2 §5.10](../D2-incident-response/2.2-phan-ung-su-co.md#510-root-hoặc-cả-tài-khoản-bị-chiếm) |
| `Policy:S3/BucketBlockPublicAccessDisabled` | Bật lại BPA, tìm người đổi | [2.2 §5.5](../D2-incident-response/2.2-phan-ung-su-co.md#55-s3-bị-công-khai-hoặc-bị-đọc-trộm) |
| `AttackSequence:…` | Ưu tiên cao nhất, xử lý mọi tài nguyên trong chuỗi | [1.1 §4.5](../D1-detection/1.1-giam-sat-canh-bao.md#45-extended-threat-detection) |
| Macie `SensitiveData:S3Object/…` | Kiểm ai truy cập được bucket, siết quyền | [1.1 §5.1](../D1-detection/1.1-giam-sat-canh-bao.md#51-macie) |
| Inspector báo CVE trên EC2 | Vá bằng Patch Manager, để Inspector quét lại | [3.2 §6.4](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#64-khép-vòng-kiểm-chứng) |
| Access Analyzer: external access | Đúng ý định thì archive; sai thì sửa resource policy | [4.2 §8.1](../D4-iam/4.2-phan-quyen.md#81-iam-access-analyzer) |

### 9.2 Câu hỏi → nguồn log

| Cần biết | Nguồn log | Nguồn |
|---|---|---|
| Ai gọi API quản trị | CloudTrail management event | [1.2 §2.1](../D1-detection/1.2-logging.md#21-bốn-loại-sự-kiện) |
| Ai đọc object nào trong S3 | CloudTrail data event; S3 server access log khi cần rẻ | [1.2 §5.1](../D1-detection/1.2-logging.md#51-cloudtrail-data-events-hay-s3-server-access-log) |
| API gọi qua VPC endpoint bị từ chối | CloudTrail network activity event | [1.2 §2.5](../D1-detection/1.2-logging.md#25-network-activity-events) |
| IP nào nói với IP nào, ACCEPT hay REJECT | VPC Flow Logs | [1.2 §4.2](../D1-detection/1.2-logging.md#42-vpc-flow-logs) |
| Máy hỏi tên miền nào | Route 53 Resolver query log | [1.2 §4.4](../D1-detection/1.2-logging.md#44-route-53-resolver-query-logs) |
| **Nội dung** gói tin | Traffic Mirroring | [1.2 §4.5](../D1-detection/1.2-logging.md#45-network-firewall-và-traffic-mirroring) |
| Request web bị rule nào chặn | WAF log (đích có tên bắt đầu `aws-waf-logs-`) | [3.1 §2.6](../D3-infrastructure-security/3.1-bao-mat-edge.md#26-log-che-dữ-liệu-nhạy-cảm) · [1.3 §4.4](../D1-detection/1.3-xu-ly-loi-giam-sat.md#44-waf-và-resolver-query-log) |
| Request HTTP tới ứng dụng | ALB access log, CloudFront log | [1.2 §5](../D1-detection/1.2-logging.md#5-log-của-dịch-vụ-biên-ứng-dụng-và-dữ-liệu) |
| Ai làm gì trong Kubernetes | EKS audit log | [1.2 §5](../D1-detection/1.2-logging.md#5-log-của-dịch-vụ-biên-ứng-dụng-và-dữ-liệu) |
| Nội dung prompt gửi tới model | Bedrock model invocation logging | [3.2 §9.6](../D3-infrastructure-security/3.2-bao-mat-compute-genai.md#96-ghi-log-và-phát-hiện) |
| Tài nguyên **đã đổi cấu hình** ra sao | AWS Config | [6.3 §1.1](../D6-governance/6.3-danh-gia-tuan-thu.md#11-recorder-và-delivery-channel) |

### 9.3 Yêu cầu → loại policy

| Yêu cầu | Chọn | Nguồn |
|---|---|---|
| Không tài khoản thành viên nào dùng Region ngoài danh sách | SCP | [6.1 §4.3](../D6-governance/6.1-quan-ly-da-tai-khoan.md#43-mẫu-chỉ-cho-dùng-một-số-region) |
| Không ai **ngoài tổ chức** đọc được S3, kể cả khi bucket policy sai | RCP | [6.1 §5.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#51-rcp-giải-quyết-việc-scp-không-làm-được) |
| Giữ cấu hình EC2 hoặc S3 ở trạng thái mong muốn, kể cả với API mới | Declarative policy | [6.1 §6.1](../D6-governance/6.1-quan-ly-da-tai-khoan.md#61-vì-sao-khác-scp) |
| Không cho dịch vụ AI dùng nội dung của mình để cải thiện dịch vụ | AI services opt-out policy | [6.1 §6.4](../D6-governance/6.1-quan-ly-da-tai-khoan.md#64-ai-services-opt-out-policy) |
| Chuẩn hoá key và value của tag | Tag policy | [6.2 §5.2](../D6-governance/6.2-trien-khai-an-toan.md#52-tag-policy) |
| **Bắt buộc** có tag lúc tạo | SCP với `Null` trên `aws:RequestTag` | [6.2 §5.3](../D6-governance/6.2-trien-khai-an-toan.md#53-buộc-có-tag-bằng-scp) |
| Đội dev tự tạo role mà không vượt quyền | Permissions boundary | [4.2 §5.1](../D4-iam/4.2-phan-quyen.md#51-permissions-boundary-cho-đội-khác-tự-tạo-role-mà-không-leo-thang) |
| Một role, mỗi phiên một mức quyền hẹp hơn | Session policy | [4.2 §5.2](../D4-iam/4.2-phan-quyen.md#52-session-policy-một-role-nhiều-mức-quyền) |
| VPC chỉ được tới bucket của tổ chức mình | Endpoint policy với `aws:ResourceOrgID` | [5.1 §5.3](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#53-endpoint-policy) |
| Bucket chỉ nhận HTTPS | Bucket policy Deny `aws:SecureTransport=false` | [5.1 §3.1](../D5-data-protection/5.1-ma-hoa-duong-truyen.md#31-bucket-policy-từ-chối-http) |
| Tách người quản trị khoá và người dùng khoá | KMS key policy | [5.3 §2.1](../D5-data-protection/5.3-secrets-khoa-chung-chi.md#21-key-policy-tách-người-quản-trị-và-người-dùng) |
| Bên thứ ba assume role an toàn | Trust policy với `sts:ExternalId` | [4.2 §2.2](../D4-iam/4.2-phan-quyen.md#22-bên-thứ-ba-stsexternalid) |
| Nhân viên vào nhiều tài khoản với cùng bộ quyền | Permission set | [4.1 §2.2](../D4-iam/4.1-xac-thuc.md#22-permission-set) |

---

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
