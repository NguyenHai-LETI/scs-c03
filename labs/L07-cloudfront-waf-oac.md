# 🌐 Lab 07 — CloudFront, S3 OAC và AWS WAF: tìm xem 403 từ đâu
> **Chưa chạy thử trên tài khoản AWS thật.** Lệnh đối chiếu với docs AWS ngày 2026-12-23.
> Task liên quan: [3.1](../D3-infrastructure-security/3.1-bao-mat-edge.md) · Thời gian người học làm: khoảng 60–90 phút, phần lớn là chờ CloudFront triển khai · Chi phí: [AWS WAF](https://aws.amazon.com/waf/pricing/) tới hết 2027-01-31 là 5 USD/tháng mỗi web ACL, 1 USD/tháng mỗi rule hoặc managed rule group (chia theo giờ), 0,60 USD mỗi triệu request; từ 2027-02-01 là 0,01 USD/giờ mỗi resource được bảo vệ và 0,60 USD mỗi triệu request. CloudFront, S3, CloudWatch Logs tính theo dùng.
> Quyền cần: quản trị CloudFront, WAFv2, S3, CloudWatch Logs trong **tài khoản thử riêng**

## Mục tiêu
- Khoá bucket để chỉ một distribution đọc được, bằng OAC (3.1.2).
- Đưa managed rule group và rate-based rule vào theo đường Count rồi Block (3.1.2, 3.1.3).
- Phân biệt 403 của S3 với 403 của WAF bằng log, không đoán theo mã lỗi (3.1.2).

## Chuẩn bị
Không dùng tài khoản production. Cần AWS CLI v2 bản mới, `jq`, `curl`, `openssl`. Chạy trong cùng một cửa sổ terminal. WAF cho CloudFront phải ở `us-east-1`, nên lab dùng Region này cho mọi thứ.
```bash
export AWS_PAGER="" AWS_DEFAULT_REGION=us-east-1
ACCT=$(aws sts get-caller-identity --query Account --output text)
SFX=$(openssl rand -hex 4)
BUCKET="lab07-site-${SFX}"
ACL_NAME="lab07-${SFX}"
LOG_GROUP="aws-waf-logs-lab07-${SFX}"
WORK=$(mktemp -d)
echo "${ACCT} ${WORK}"
```

## Các bước

### 1. Bucket private và distribution, cố ý thiếu bucket policy
```bash
aws s3api create-bucket --bucket "${BUCKET}"
aws s3api put-public-access-block --bucket "${BUCKET}" --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
echo '<h1>lab07</h1>' > "${WORK}/index.html"
aws s3api put-object --bucket "${BUCKET}" --key index.html --body "${WORK}/index.html" --content-type text/html
OAC=$(aws cloudfront create-origin-access-control --origin-access-control-config \
  "Name=lab07-${SFX},SigningProtocol=sigv4,SigningBehavior=always,OriginAccessControlOriginType=s3" \
  --query OriginAccessControl.Id --output text)
cat > "${WORK}/dist.json" <<EOF
{
  "CallerReference": "lab07-${SFX}",
  "Comment": "lab07-${SFX}",
  "Enabled": true,
  "DefaultRootObject": "index.html",
  "Origins": { "Quantity": 1, "Items": [ {
    "Id": "s3",
    "DomainName": "${BUCKET}.s3.${AWS_DEFAULT_REGION}.amazonaws.com",
    "OriginAccessControlId": "${OAC}",
    "S3OriginConfig": { "OriginAccessIdentity": "" }
  } ] },
  "DefaultCacheBehavior": {
    "TargetOriginId": "s3",
    "ViewerProtocolPolicy": "redirect-to-https",
    "CachePolicyId": "4135ea2d-6df8-44a3-9df3-4b5a84be39ad"
  }
}
EOF
aws cloudfront create-distribution --distribution-config "file://${WORK}/dist.json" > "${WORK}/dist-out.json"
DIST=$(jq -r .Distribution.Id "${WORK}/dist-out.json")
DIST_ARN=$(jq -r .Distribution.ARN "${WORK}/dist-out.json")
DOMAIN=$(jq -r .Distribution.DomainName "${WORK}/dist-out.json")
aws cloudfront wait distribution-deployed --id "${DIST}"
curl -s -i "https://${DOMAIN}/"
```
`CachePolicyId` ở trên là policy `CachingDisabled` do AWS quản lý, để mỗi lần thử đều tới origin.

**Hỏng:** `403`, body XML có `AccessDenied`. Chưa có WAF, nên nghi origin. Chẩn đoán:
```bash
aws s3api head-object --bucket "${BUCKET}" --key index.html --query ContentLength
aws s3api get-bucket-policy --bucket "${BUCKET}"
aws cloudfront get-distribution-config --id "${DIST}" --query 'DistributionConfig.Origins.Items[0].OriginAccessControlId'
```
Object có thật, OAC đã gắn, nhưng `get-bucket-policy` báo `NoSuchBucketPolicy`. OAC chỉ **ký** request; bucket vẫn phải cho phép.

### 2. Sửa: chỉ cho đúng distribution này
```bash
cat > "${WORK}/policy.json" <<EOF
{
  "Version": "2012-10-17",
  "Statement": [ {
    "Sid": "AllowOnlyMyDistribution",
    "Effect": "Allow",
    "Principal": { "Service": "cloudfront.amazonaws.com" },
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::${BUCKET}/*",
    "Condition": { "StringEquals": { "AWS:SourceArn": "${DIST_ARN}" } }
  } ]
}
EOF
aws s3api put-bucket-policy --bucket "${BUCKET}" --policy "file://${WORK}/policy.json"
sleep 20
http_code() { curl -s -o /dev/null -w '%{http_code}\n' "$1"; }
http_code "https://${DOMAIN}/"
http_code "https://${BUCKET}.s3.${AWS_DEFAULT_REGION}.amazonaws.com/index.html"
http_code "https://${DOMAIN}/khong-co.html"
```
**Mong đợi:** `200`, `403`, `403`. Dòng hai: gọi thẳng S3 không được, đúng ý. Dòng ba là bẫy: object không tồn tại cũng ra `403`, vì distribution không có `s3:ListBucket`. CloudFront giữ lỗi 4xx mặc định 10 giây, nên dòng đầu còn `403` thì chờ rồi thử lại.

### 3. Web ACL ở chế độ Count, có log
Hàm dưới sinh danh sách rule. Tham số một là action của rate rule, tham số hai là danh sách override cho managed rule group.
```bash
make_rules() {
cat > "${WORK}/rules.json" <<EOF
[
  {
    "Name": "rate-per-ip", "Priority": 0,
    "Statement": { "RateBasedStatement": { "Limit": 20, "EvaluationWindowSec": 60, "AggregateKeyType": "IP" } },
    "Action": { "${1}": {} },
    "VisibilityConfig": { "SampledRequestsEnabled": true, "CloudWatchMetricsEnabled": true, "MetricName": "rate-per-ip" }
  },
  {
    "Name": "crs", "Priority": 1,
    "Statement": { "ManagedRuleGroupStatement": {
      "VendorName": "AWS", "Name": "AWSManagedRulesCommonRuleSet", "RuleActionOverrides": ${2} } },
    "OverrideAction": { "None": {} },
    "VisibilityConfig": { "SampledRequestsEnabled": true, "CloudWatchMetricsEnabled": true, "MetricName": "crs" }
  }
]
EOF
}
aws wafv2 describe-managed-rule-group --scope CLOUDFRONT --vendor-name AWS --name AWSManagedRulesCommonRuleSet \
  --query Rules --output json | jq '[.[] | {Name: .Name, ActionToUse: {Count: {}}}]' > "${WORK}/count.json"
make_rules Count "$(cat "${WORK}/count.json")"
VIS="SampledRequestsEnabled=true,CloudWatchMetricsEnabled=true,MetricName=lab07"
aws wafv2 create-web-acl --name "${ACL_NAME}" --scope CLOUDFRONT --default-action '{"Allow":{}}' --visibility-config "${VIS}" --rules "file://${WORK}/rules.json" > "${WORK}/acl.json"
ACL_ID=$(jq -r .Summary.Id "${WORK}/acl.json")
ACL_ARN=$(jq -r .Summary.ARN "${WORK}/acl.json")
aws logs create-log-group --log-group-name "${LOG_GROUP}"
aws logs put-retention-policy --log-group-name "${LOG_GROUP}" --retention-in-days 1
aws wafv2 put-logging-configuration --logging-configuration "ResourceArn=${ACL_ARN},LogDestinationConfigs=arn:aws:logs:us-east-1:${ACCT}:log-group:${LOG_GROUP}"
aws cloudfront associate-distribution-web-acl --id "${DIST}" --web-acl-arn "${ACL_ARN}"
aws cloudfront wait distribution-deployed --id "${DIST}"
```
Tên log group phải bắt đầu bằng `aws-waf-logs-`. Web ACL của CloudFront không gắn bằng `wafv2 associate-web-acl` mà gắn từ phía CloudFront.

### 4. Gửi mẫu XSS khi còn ở Count
```bash
XSS="https://${DOMAIN}/?q=%3Cscript%3Ealert(1)%3C/script%3E"
http_code "${XSS}"
waf_log() {
  aws logs filter-log-events --log-group-name "${LOG_GROUP}" --start-time "$(( ($(date +%s) - 900) * 1000 ))" \
    --query 'events[].message' --output json | jq -r '.[] | fromjson |
    [.action, .terminatingRuleId, ([.ruleGroupList[]? | .terminatingRule.ruleId?, .nonTerminatingMatchingRules[]?.ruleId, .excludedRules[]?.ruleId] | map(select(. != null)) | join(",")), .httpRequest.uri, .httpRequest.requestId] | @tsv'
}
sleep 60
waf_log
```
**Mong đợi:** client nhận `200`. Log có `ALLOW`, `Default_Action`, kèm tên rule con `CrossSiteScripting_QUERYARGUMENTS`. Nghĩa là: *nếu bật Block thì request này đã bị chặn*. Chưa thấy log thì chờ thêm vài phút.

### 5. Chuyển sang Block rồi so các lỗi 403
```bash
update_acl() {
  LOCK=$(aws wafv2 get-web-acl --name "${ACL_NAME}" --scope CLOUDFRONT --id "${ACL_ID}" --query LockToken --output text)
  aws wafv2 update-web-acl --name "${ACL_NAME}" --scope CLOUDFRONT --id "${ACL_ID}" --lock-token "${LOCK}" \
    --default-action '{"Allow":{}}' --visibility-config "${VIS}" --rules "file://${WORK}/rules.json"
}
make_rules Block "[]"
update_acl
sleep 90
curl -s -i "${XSS}" | head -30
curl -s -i "https://${DOMAIN}/khong-co.html" | head -30
sleep 60
waf_log | tail -5
```
**Mong đợi:** cả hai đều `403`, và cả hai có thể cùng mang `x-cache: Error from cloudfront`, nên header này không phân biệt được. Lấy `x-amz-cf-id` của từng response rồi đối chiếu cột cuối của log:

| Bằng chứng | Kết luận |
|---|---|
| Request ID có trong log với `BLOCK`, kèm rule | WAF chặn. Sửa ở rule |
| Request ID có trong log với `ALLOW`, body XML `AccessDenied` | WAF đã cho qua, S3 từ chối. Kiểm object có thật không, rồi bucket policy, rồi key policy nếu dùng SSE-KMS |
| Không có trong log | Request chưa tới bước WAF ghi log, hoặc log chưa về. Kiểm geo restriction, CNAME, logging filter |

### 6. Vượt ngưỡng rate-based rule
```bash
N=0
while [ "${N}" -lt 150 ]; do
  http_code "https://${DOMAIN}/"
  N=$((N + 1))
  sleep 1
done | sort | uniq -c
sleep 60
waf_log | grep rate-per-ip | tail -3
```
**Mong đợi:** một phần `200`, phần sau `403`; log có `BLOCK` và `rate-per-ip`. Số `200` thường **nhiều hơn 20**: WAF ước lượng tốc độ theo chu kỳ, không đếm chính xác. Nếu mọi request đều `200`, chạy lại vòng lặp. Ngừng gửi vài phút thì IP của bạn tự được mở lại.

Tự thử: đổi `Limit` thành 10 rồi tải một trang có nhiều ảnh. Đó là lý do ngưỡng phải đo ở Count trước.

## Câu hỏi tự kiểm
1. Bỏ điều kiện `AWS:SourceArn` trong bucket policy thì ai đọc được bucket? *(Gợi ý: distribution của tài khoản khác.)*
2. Vì sao đặt Count cho từng rule con hữu ích hơn đặt Count cho cả rule group? *(Gợi ý: bật Block dần từng rule.)*
3. Khách báo 403 ở một trang vừa bị xoá, log WAF ghi `ALLOW`. Sửa ở đâu? *(Gợi ý: `s3:ListBucket` và mã 404.)*
4. Botnet đổi IP liên tục thì gom theo IP có đủ không? *(Gợi ý: JA4, hoặc khoá gom khác.)*

## Dọn dẹp
Phải tắt distribution, chờ xong, rồi mới xoá được. Web ACL chỉ xoá được khi không còn gắn vào đâu.
```bash
aws cloudfront disassociate-distribution-web-acl --id "${DIST}"
aws cloudfront wait distribution-deployed --id "${DIST}"
aws cloudfront get-distribution-config --id "${DIST}" > "${WORK}/cur.json"
jq '.DistributionConfig | .Enabled = false' "${WORK}/cur.json" > "${WORK}/off.json"
aws cloudfront update-distribution --id "${DIST}" --if-match "$(jq -r .ETag "${WORK}/cur.json")" --distribution-config "file://${WORK}/off.json"
aws cloudfront wait distribution-deployed --id "${DIST}"
aws cloudfront delete-distribution --id "${DIST}" --if-match "$(aws cloudfront get-distribution-config --id "${DIST}" --query ETag --output text)"
aws cloudfront delete-origin-access-control --id "${OAC}" --if-match "$(aws cloudfront get-origin-access-control --id "${OAC}" --query ETag --output text)"
aws wafv2 delete-logging-configuration --resource-arn "${ACL_ARN}"
aws wafv2 delete-web-acl --name "${ACL_NAME}" --scope CLOUDFRONT --id "${ACL_ID}" --lock-token "$(aws wafv2 get-web-acl --name "${ACL_NAME}" --scope CLOUDFRONT --id "${ACL_ID}" --query LockToken --output text)"
aws logs delete-log-group --log-group-name "${LOG_GROUP}"
aws s3 rm "s3://${BUCKET}" --recursive
aws s3api delete-bucket --bucket "${BUCKET}" && rm -r "${WORK}"
```
Kiểm không còn sót (ba lệnh đầu phải rỗng hoặc `None`, lệnh cuối phải báo lỗi 404):
```bash
aws cloudfront list-distributions --query "DistributionList.Items[?Comment=='lab07-${SFX}'].Id" --output text
aws wafv2 list-web-acls --scope CLOUDFRONT --query "WebACLs[?Name=='${ACL_NAME}'].Id" --output text
aws logs describe-log-groups --log-group-name-prefix "${LOG_GROUP}" --query 'logGroups[].logGroupName' --output text
aws s3api head-bucket --bucket "${BUCKET}"
```
Logging của WAF có thể để lại một resource policy trong CloudWatch Logs; xem bằng `aws logs describe-resource-policies`, chỉ xoá khi chắc không web ACL nào khác dùng.

## Tham khảo
- [OAC cho S3](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html) · [CloudFront trả 403](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/http-403-permission-denied.html) · [Xoá distribution](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/HowToDeleteDistribution.html)
- [Override action của rule group](https://docs.aws.amazon.com/waf/latest/developerguide/web-acl-rule-group-override-options.html) · [Giới hạn của rate-based rule](https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based-caveats.html) · [Trường trong log WAF](https://docs.aws.amazon.com/waf/latest/developerguide/logging-fields.html) · [Log tới CloudWatch Logs](https://docs.aws.amazon.com/waf/latest/developerguide/logging-cw-logs.html)

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
