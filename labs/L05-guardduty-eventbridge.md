# 🚨 Lab 05 — GuardDuty: đưa finding tới người trực, và biết khi nó không tới

> **Chưa chạy thử trên tài khoản AWS thật.** Lệnh và kết quả mong đợi viết theo docs AWS, chữ trong thông báo lỗi có thể khác đôi chút.
>
> Task liên quan: [1.1 Giám sát và cảnh báo](../D1-detection/1.1-giam-sat-canh-bao.md), [1.3 Xử lý lỗi giám sát](../D1-detection/1.3-xu-ly-loi-giam-sat.md), [2.2 Phản ứng sự cố](../D2-incident-response/2.2-phan-ung-su-co.md) · Thời gian người học làm: khoảng 60 phút (ước tính) · Mức quyền cần: quản trị GuardDuty, EventBridge, SNS, SQS; đọc CloudWatch; tạo service-linked role của GuardDuty
>
> Chi phí: GuardDuty [dùng thử 30 ngày cho mỗi tài khoản, mỗi Region](https://docs.aws.amazon.com/guardduty/latest/ug/guardduty-pricing.html). **Hết hạn thử thì tính phí theo lượng dữ liệu phân tích**, nên phải dọn dẹp. SNS và SQS tính theo request, bài này chỉ dùng vài chục.

## Mục tiêu

- Dựng đường finding → EventBridge → SNS có dead-letter queue (1.1.3, 1.1.4).
- Dùng metric của rule để biết lỗi ở pattern hay ở target (1.3.1).
- Sửa đúng quyền còn thiếu dựa vào nội dung DLQ (1.3.2).
- Đọc một finding và xác nhận nó là mẫu hay thật (2.2.3).

## Chuẩn bị

Dùng tài khoản thử riêng, **không dùng tài khoản production** hay tài khoản thành viên của tổ chức đang có GuardDuty quản lý tập trung. Cần AWS CLI v2 và `jq`. Giữ nguyên một terminal bash hoặc zsh tới hết bài. **Chỉ chạy khối dưới một lần:** chạy lại thì detector do lab tạo bị coi là có sẵn (`CREATED_DETECTOR=no`), phần dọn dẹp sẽ bỏ sót nó. Lỡ đóng terminal thì đặt lại `AWS_PROFILE` nếu bạn có dùng, vào lại thư mục lab, chạy `source env.sh`, rồi dán lại hàm `rule_metrics` kèm dòng đặt `START` (bước 4) và hàm `sample_findings` (bước 6). Phần dọn dẹp cũng cần `sample_findings`.

```bash
export AWS_REGION=ap-southeast-1 AWS_PAGER=""
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
SFX=$(openssl rand -hex 4)
NAME="scs-lab05-${SFX}"
RULE_ARN="arn:aws:events:${AWS_REGION}:${ACCOUNT_ID}:rule/${NAME}"
TOPIC_ARN="arn:aws:sns:${AWS_REGION}:${ACCOUNT_ID}:${NAME}"
SQS_ARN="arn:aws:sqs:${AWS_REGION}:${ACCOUNT_ID}:${NAME}"
mkdir -p "${HOME}/${NAME}" && cd "${HOME}/${NAME}"

DETECTOR_ID=$(aws guardduty list-detectors --query 'DetectorIds[0]' --output text)
CREATED_DETECTOR=no
if [ "${DETECTOR_ID}" = "None" ]; then
  DETECTOR_ID=$(aws guardduty create-detector --enable --query DetectorId --output text)
  CREATED_DETECTOR=yes
fi
declare -p AWS_REGION AWS_PAGER ACCOUNT_ID SFX NAME RULE_ARN TOPIC_ARN SQS_ARN DETECTOR_ID CREATED_DETECTOR > env.sh
echo "${DETECTOR_ID} lab tao: ${CREATED_DETECTOR}"
```

**Mong đợi:** có detector ID. `CREATED_DETECTOR` quyết định lúc dọn có được xoá detector không: xoá detector có sẵn là mất toàn bộ finding và cấu hình của nó.

## Các bước

### Bước 1. Tạo topic, hộp thư và DLQ

Queue `inbox` đóng vai người trực: nó đăng ký vào topic nên đọc tin được ngay bằng CLI, không cần email.

```bash
aws sns create-topic --name "${NAME}"
aws sqs create-queue --queue-name "${NAME}-inbox"
aws sqs create-queue --queue-name "${NAME}-dlq"
INBOX_URL=$(aws sqs get-queue-url --queue-name "${NAME}-inbox" --query QueueUrl --output text)
DLQ_URL=$(aws sqs get-queue-url --queue-name "${NAME}-dlq" --query QueueUrl --output text)
allow_send() {
  jq -n --arg svc "$1" --arg src "$2" --arg queue "$3" '{Policy: ({
    Version: "2012-10-17",
    Statement: [{Effect: "Allow", Principal: {Service: $svc}, Action: "sqs:SendMessage",
      Resource: $queue, Condition: {ArnEquals: {"aws:SourceArn": $src}}}]
  } | tojson)}'
}
allow_send sns.amazonaws.com "${TOPIC_ARN}" "${SQS_ARN}-inbox" > inbox.json
allow_send events.amazonaws.com "${RULE_ARN}" "${SQS_ARN}-dlq" > dlq.json
aws sqs set-queue-attributes --queue-url "${INBOX_URL}" --attributes file://inbox.json
aws sqs set-queue-attributes --queue-url "${DLQ_URL}" --attributes file://dlq.json
SUB_ARN=$(aws sns subscribe --topic-arn "${TOPIC_ARN}" --protocol sqs --attributes RawMessageDelivery=true \
  --notification-endpoint "${SQS_ARN}-inbox" --return-subscription-arn --query SubscriptionArn --output text)
declare -p INBOX_URL DLQ_URL SUB_ARN >> env.sh
echo "${SUB_ARN}"
```

**Mong đợi:** có subscription ARN. DLQ phải là queue standard, cùng Region với rule, và khi tạo bằng CLI thì [phải tự gắn queue policy](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-dlq.html).

### Bước 2. Pattern: thử trước khi tạo rule

Bản đầu viết severity bằng chữ, một lỗi rất hay gặp:

```bash
cat > event.json <<EOF
{ "id": "lab-0001", "account": "${ACCOUNT_ID}", "region": "${AWS_REGION}", "resources": [],
  "time": "2026-12-23T00:00:00Z", "source": "aws.guardduty", "detail-type": "GuardDuty Finding",
  "detail": { "type": "CryptoCurrency:EC2/BitcoinTool.B", "severity": 8 } }
EOF
cat > bad.json <<'EOF'
{ "source": ["aws.guardduty"], "detail-type": ["GuardDuty Finding"], "detail": { "severity": ["HIGH"] } }
EOF
cat > good.json <<'EOF'
{ "source": ["aws.guardduty"], "detail-type": ["GuardDuty Finding"], "detail": { "$or": [
  { "severity": [{ "numeric": [">=", 7] }] },
  { "type": ["Stealth:IAMUser/CloudTrailLoggingDisabled", "Policy:IAMUser/RootCredentialUsage"] } ] } }
EOF
aws events test-event-pattern --event-pattern file://bad.json --event file://event.json
aws events test-event-pattern --event-pattern file://good.json --event file://event.json
```

**Mong đợi:** `Result: false` rồi `Result: true`. Severity của GuardDuty là số. Pattern đúng còn nhận hai type có severity mặc định Low nhưng quan trọng.

### Bước 3. Tạo rule và quên topic policy (cố ý hỏng)

```bash
aws events put-rule --name "${NAME}" --event-pattern file://good.json --state ENABLED
cat > targets.json <<EOF
[{ "Id": "sns", "Arn": "${TOPIC_ARN}", "DeadLetterConfig": { "Arn": "${SQS_ARN}-dlq" } }]
EOF
aws events put-targets --rule "${NAME}" --targets file://targets.json
sleep 60
aws guardduty create-sample-findings --detector-id "${DETECTOR_ID}" \
  --finding-types 'UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration.OutsideAWS'
sleep 120
aws sqs receive-message --queue-url "${INBOX_URL}" --wait-time-seconds 10
aws sqs receive-message --queue-url "${DLQ_URL}" --wait-time-seconds 10 --visibility-timeout 0 \
  --message-attribute-names All \
  --query 'Messages[0].MessageAttributes.{code:ERROR_CODE.StringValue,message:ERROR_MESSAGE.StringValue,target:TARGET_ARN.StringValue}'
```

**Mong đợi:** `put-targets` báo `FailedEntryCount: 0` vì EventBridge không kiểm quyền trên topic. `inbox` trống, còn `dlq` có message với `code` là `NO_PERMISSIONS`. Lệnh cuối in `null` thì chờ thêm vài phút rồi chạy lại riêng nó. Thiếu quyền thì EventBridge **không thử lại**; không có DLQ thì tin này đã mất.

### Bước 4. Chẩn đoán bằng metric

```bash
START=$(date -u -v-1H +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -d '-1 hour' +%Y-%m-%dT%H:%M:%SZ)
rule_metrics() {
  for m in TriggeredRules FailedInvocations InvocationsSentToDlq InvocationsFailedToBeSentToDlq; do
    printf '%s: ' "${m}"
    aws cloudwatch get-metric-statistics --namespace AWS/Events --metric-name "${m}" \
      --dimensions "Name=RuleName,Value=${NAME}" --statistics Sum --period 3600 \
      --start-time "${START}" --end-time "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
      --query 'sum(Datapoints[].Sum)' --output text
  done
}
rule_metrics
```

**Mong đợi:** `TriggeredRules` và `FailedInvocations` lớn hơn 0, `InvocationsSentToDlq` lớn hơn 0. Metric có thể đến chậm vài phút. Đọc như sau:

| Dấu hiệu | Lỗi ở đâu | Kiểm tiếp |
|---|---|---|
| `TriggeredRules` bằng 0 (CloudWatch chưa có điểm dữ liệu) | Pattern, Region, bus, hoặc rule đang tắt | `test-event-pattern`, `describe-rule` |
| `FailedInvocations` > 0 | Quyền hoặc target | DLQ, topic policy |
| `InvocationsFailedToBeSentToDlq` > 0 | Queue policy của DLQ | `aws:SourceArn` có đúng rule không |
| Rule chạy, không lỗi, không ai nhận tin | Sau topic | Subscription, policy của queue nhận |

### Bước 5. Sửa topic policy rồi thử lại

```bash
cat > topic-policy.json <<EOF
{ "Version": "2012-10-17", "Statement": [
  { "Sid": "AllowRule", "Effect": "Allow", "Principal": { "Service": "events.amazonaws.com" },
    "Action": "sns:Publish", "Resource": "${TOPIC_ARN}",
    "Condition": { "ArnEquals": { "aws:SourceArn": "${RULE_ARN}" } } } ] }
EOF
aws sns set-topic-attributes --topic-arn "${TOPIC_ARN}" \
  --attribute-name Policy --attribute-value file://topic-policy.json
sleep 30
aws guardduty create-sample-findings --detector-id "${DETECTOR_ID}" \
  --finding-types CryptoCurrency:EC2/BitcoinTool.B
sleep 120
aws sqs receive-message --queue-url "${INBOX_URL}" --wait-time-seconds 20 --visibility-timeout 0 \
  --query 'Messages[0].Body' --output text > body.json
jq '{type: .detail.type, severity: .detail.severity, id: .detail.id, title: .detail.title}' body.json
```

**Mong đợi:** thấy finding vừa tạo. `body.json` chỉ có chữ `None` thì chờ thêm rồi chạy lại hai lệnh cuối.

Lần thử thứ hai dùng **type khác** có chủ đích. Lần xuất hiện sau của cùng một finding [được gộp, mặc định 6 giờ mới gửi một lần](https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings_eventbridge.html). Tạo lại đúng type cũ có thể không thấy tin và khiến bạn tưởng cách sửa sai. Message cũ trong DLQ cũng không tự được gửi lại.

### Bước 6. Đọc finding

```bash
sample_findings() {
  aws guardduty list-findings --detector-id "${DETECTOR_ID}" --output json --finding-criteria '{ "Criterion": {
      "type": { "Eq": ["UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration.OutsideAWS",
                       "CryptoCurrency:EC2/BitcoinTool.B"] },
      "service.archived": { "Eq": ["false"] } } }' | jq -r '.FindingIds[]' | while read -r id; do
    aws guardduty get-findings --detector-id "${DETECTOR_ID}" --finding-ids "${id}" --output json \
      </dev/null | jq -c '.Findings[] | select((.Title // "" | startswith("[SAMPLE]"))
        or ((.Service.AdditionalInfo.Value // "{}" | fromjson? | .sample) == true))'
  done
}
sample_findings | jq '{Id, Type, Severity, Title, resource: .Resource.ResourceType,
  role: .Service.ResourceRole, count: .Service.Count, first: .Service.EventFirstSeen,
  last: .Service.EventLastSeen, action: .Service.Action.ActionType}'
```

**Mong đợi:** hai finding mẫu. Với từng cái, hãy trả lời: tài nguyên của bạn là `TARGET` hay `ACTOR`, hành vi gì, lặp bao nhiêu lần, và bằng chứng độc lập nằm ở log nào (CloudTrail hay VPC Flow Logs). Dữ liệu ở đây là giá trị giả, nên không cần đi cô lập máy nào. Bảng ý nghĩa các trường ở [Task 2.2](../D2-incident-response/2.2-phan-ung-su-co.md#32-đọc-một-finding-guardduty).

## Câu hỏi tự kiểm

1. `TriggeredRules` không có điểm dữ liệu, bạn có cần xem topic policy không? *Gợi ý: hai metric chia đôi bài toán.*
2. Vì sao rule chỉ lọc `severity >= 7` là chưa đủ? *Gợi ý: finding khi trail bị tắt.*
3. Suppression rule và archive bằng tay khác nhau gì đối với EventBridge? *Gợi ý: cái nào vẫn gửi sự kiện?*
4. DLQ trống có chứng minh là không mất tin không? *Gợi ý: `InvocationsFailedToBeSentToDlq`.*

## Dọn dẹp

Gỡ target trước khi xoá rule. Finding mẫu được archive để không lẫn với finding thật; bộ lọc trong `sample_findings` bảo đảm chỉ đụng tới finding mẫu.

```bash
sample_findings | jq -r .Id | while read -r id; do
  aws guardduty archive-findings --detector-id "${DETECTOR_ID}" --finding-ids "${id}" </dev/null
done
aws events remove-targets --rule "${NAME}" --ids sns
aws events delete-rule --name "${NAME}"
aws sns unsubscribe --subscription-arn "${SUB_ARN}"
aws sns delete-topic --topic-arn "${TOPIC_ARN}"
aws sqs delete-queue --queue-url "${INBOX_URL}"
aws sqs delete-queue --queue-url "${DLQ_URL}"
[ "${CREATED_DETECTOR}" = "yes" ] && aws guardduty delete-detector --detector-id "${DETECTOR_ID}"
aws events list-rules --name-prefix "${NAME}" --query 'Rules[].Name' --output text
aws sns list-topics --query "Topics[?contains(TopicArn,'${SFX}')].TopicArn" --output text
aws sqs list-queues --queue-name-prefix "${NAME}" --query 'QueueUrls' --output text
aws guardduty list-detectors --query DetectorIds --output text
```

**Mong đợi:** các lệnh kiểm rule và topic không in gì; lệnh SQS in `None` hoặc trống, và queue có thể còn hiện tới 60 giây sau khi xoá. Detector chỉ còn nếu nó đã có từ trước. Service-linked role của GuardDuty không tính phí, để lại được. Cuối cùng xoá thư mục `scs-lab05-…` trong thư mục home.

## Tham khảo

- [Finding mẫu](https://docs.aws.amazon.com/guardduty/latest/ug/sample_findings.html) · [GuardDuty với EventBridge](https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings_eventbridge.html) · [tắt GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_suspend-disable.html) · [DLQ của EventBridge](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-dlq.html) · [quyền trên SNS và SQS](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-use-resource-based.html) · [metric của EventBridge](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-monitoring.html)

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
