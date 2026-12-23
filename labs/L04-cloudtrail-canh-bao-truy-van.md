# 🛰️ Lab 04 — CloudTrail: từ một API call tới cảnh báo và truy vấn

> **Chưa chạy thử trên tài khoản AWS thật.** Lệnh và kết quả mong đợi viết theo docs AWS, chữ trong thông báo lỗi có thể khác đôi chút.
>
> Task liên quan: [1.1 Giám sát và cảnh báo](../D1-detection/1.1-giam-sat-canh-bao.md), [1.2 Logging](../D1-detection/1.2-logging.md) · Thời gian người học làm: khoảng 75–90 phút, trong đó có 15–30 phút chờ log (ước tính) · Mức quyền cần: quản trị CloudTrail, CloudWatch, Logs, SNS, S3, IAM, Athena và Glue Data Catalog
>
> Chi phí: bản sao management event đầu tiên giao tới S3 miễn phí; **tài khoản đã có trail thì bản thứ hai tính [2 USD/100.000 event](https://aws.amazon.com/cloudtrail/pricing/)**. CloudWatch tính phí log nạp vào, custom metric và alarm; Logs Insights và Athena tính theo dữ liệu quét, Athena tối thiểu [10 MB mỗi truy vấn](https://aws.amazon.com/athena/pricing/).

## Mục tiêu

- Dựng trail giao log tới S3 và CloudWatch Logs, viết đúng quyền cho từng đích (1.2.2).
- Biến một hành động IAM nhạy cảm thành alarm (1.1.4).
- Kiểm metric filter trước khi tin nó (1.1.4).
- Trả lời "ai, lúc nào, từ đâu" bằng Logs Insights và Athena (1.2.4).

## Chuẩn bị

Dùng tài khoản thử riêng, **không dùng tài khoản production**. Cần AWS CLI v2 và `jq`. Giữ nguyên một terminal bash hoặc zsh tới hết bài. Lỡ đóng terminal thì đặt lại `AWS_PROFILE` nếu bạn có dùng, vào lại thư mục lab, chạy `source env.sh`, rồi dán lại các dòng đặt `EVENT`, `BAD`, `GOOD` (bước 4) và hàm `run_sql` (bước 7). Phần dọn dẹp cũng cần `run_sql`. Lệnh cuối khối này liệt kê trail đang có; thấy trail nào thì lưu ý phần chi phí ở trên.

```bash
export AWS_REGION=ap-southeast-1 AWS_PAGER=""
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
SFX=$(openssl rand -hex 4)
NAME="scs-lab04-${SFX}"
DB="scs_lab04_${SFX}"
TRAIL_ARN="arn:aws:cloudtrail:${AWS_REGION}:${ACCOUNT_ID}:trail/${NAME}"
TOPIC_ARN="arn:aws:sns:${AWS_REGION}:${ACCOUNT_ID}:${NAME}"
LOG_ARN="arn:aws:logs:${AWS_REGION}:${ACCOUNT_ID}:log-group:${NAME}"
mkdir -p "${HOME}/${NAME}" && cd "${HOME}/${NAME}"
declare -p AWS_REGION AWS_PAGER ACCOUNT_ID SFX NAME DB TRAIL_ARN TOPIC_ARN LOG_ARN > env.sh
aws cloudtrail describe-trails --query 'trailList[].[Name,HomeRegion,IsMultiRegionTrail]'
```

## Các bước

### Bước 1. Tạo trail khi bucket chưa có policy (cố ý hỏng)

```bash
aws s3api create-bucket --bucket "${NAME}" \
  --create-bucket-configuration "LocationConstraint=${AWS_REGION}"
aws cloudtrail create-trail --name "${NAME}" --s3-bucket-name "${NAME}" --is-multi-region-trail
```

**Mong đợi:** `InsufficientS3BucketPolicyException`. CloudTrail ghi vào bucket bằng service principal, nên quyền quản trị của bạn không liên quan. Thêm bucket policy, có `aws:SourceArn` để trail khác không mượn đường này. (Ở `us-east-1` thì bỏ `--create-bucket-configuration`.)

```bash
cat > bucket-policy.json <<EOF
{ "Version": "2012-10-17", "Statement": [
    { "Sid": "AclCheck", "Effect": "Allow", "Principal": { "Service": "cloudtrail.amazonaws.com" },
      "Action": "s3:GetBucketAcl", "Resource": "arn:aws:s3:::${NAME}",
      "Condition": { "StringEquals": { "aws:SourceArn": "${TRAIL_ARN}" } } },
    { "Sid": "Write", "Effect": "Allow", "Principal": { "Service": "cloudtrail.amazonaws.com" },
      "Action": "s3:PutObject", "Resource": "arn:aws:s3:::${NAME}/AWSLogs/${ACCOUNT_ID}/*",
      "Condition": { "StringEquals": { "aws:SourceArn": "${TRAIL_ARN}", "s3:x-amz-acl": "bucket-owner-full-control" } } } ] }
EOF
aws s3api put-bucket-policy --bucket "${NAME}" --policy file://bucket-policy.json
```

### Bước 2. Tạo log group, role và trail

```bash
aws logs create-log-group --log-group-name "${NAME}"
aws logs put-retention-policy --log-group-name "${NAME}" --retention-in-days 1
cat > trust.json <<'EOF'
{ "Version": "2012-10-17", "Statement": [
  { "Effect": "Allow", "Principal": { "Service": "cloudtrail.amazonaws.com" }, "Action": "sts:AssumeRole" } ] }
EOF
cat > to-logs.json <<EOF
{ "Version": "2012-10-17", "Statement": [
  { "Effect": "Allow", "Action": ["logs:CreateLogStream", "logs:PutLogEvents"],
    "Resource": "${LOG_ARN}:log-stream:${ACCOUNT_ID}_CloudTrail_${AWS_REGION}*" } ] }
EOF
aws iam create-role --role-name "${NAME}" --assume-role-policy-document file://trust.json --query Role.Arn
aws iam put-role-policy --role-name "${NAME}" --policy-name to-logs --policy-document file://to-logs.json
sleep 20
aws cloudtrail create-trail --name "${NAME}" --s3-bucket-name "${NAME}" --is-multi-region-trail \
  --enable-log-file-validation --cloud-watch-logs-log-group-arn "${LOG_ARN}:*" \
  --cloud-watch-logs-role-arn "arn:aws:iam::${ACCOUNT_ID}:role/${NAME}"
aws cloudtrail start-logging --name "${NAME}"
aws cloudtrail get-trail-status --name "${NAME}" \
  --query '{logging:IsLogging,s3Error:LatestDeliveryError,cwlError:LatestCloudWatchLogsDeliveryError}'
```

**Mong đợi:** `logging: true`, hai trường lỗi là `null`. Báo `InvalidCloudWatchLogsRoleArnException` thì chờ role lan truyền rồi chạy lại `create-trail`. Trail tạo bằng CLI **không tự ghi** cho tới khi gọi `start-logging`. Bài dùng trail multi-Region vì sự kiện IAM được ghi ở `us-east-1`.

### Bước 3. Topic nhận cảnh báo

```bash
aws sns create-topic --name "${NAME}"
cat > topic-policy.json <<EOF
{ "Version": "2012-10-17", "Statement": [
    { "Sid": "AllowAlarms", "Effect": "Allow", "Principal": { "Service": "cloudwatch.amazonaws.com" },
      "Action": "sns:Publish", "Resource": "${TOPIC_ARN}",
      "Condition": {
        "ArnLike": { "aws:SourceArn": "arn:aws:cloudwatch:${AWS_REGION}:${ACCOUNT_ID}:alarm:*" },
        "StringEquals": { "aws:SourceAccount": "${ACCOUNT_ID}" } } } ] }
EOF
aws sns set-topic-attributes --topic-arn "${TOPIC_ARN}" \
  --attribute-name Policy --attribute-value file://topic-policy.json
```

Muốn nhận email thì chạy `aws sns subscribe --topic-arn "${TOPIC_ARN}" --protocol email --notification-endpoint <email của bạn>` rồi bấm link xác nhận. Không có email vẫn làm tiếp được: bước 5 kiểm bằng lịch sử alarm.

### Bước 4. Metric filter: sai một chữ là im lặng

```bash
EVENT='{"eventSource":"iam.amazonaws.com","eventName":"CreatePolicy"}'
BAD='{ ($.eventSource = "iam.amazonaws.com") && ($.eventName = "createPolicy") }'
GOOD='{ ($.eventSource = "iam.amazonaws.com") && (($.eventName = "CreatePolicy") || ($.eventName = "CreatePolicyVersion") || ($.eventName = "DeletePolicy")) }'
aws logs test-metric-filter --filter-pattern "${BAD}" --log-event-messages "${EVENT}"
aws logs test-metric-filter --filter-pattern "${GOOD}" --log-event-messages "${EVENT}"
```

**Mong đợi:** mẫu `BAD` trả `matches` rỗng, mẫu `GOOD` có một kết quả. Nếu lỡ tạo filter từ `BAD` thì không có thông báo lỗi nào; alarm chỉ đơn giản là không bao giờ kêu. Dùng mẫu đúng:

```bash
aws logs put-metric-filter --log-group-name "${NAME}" --filter-name iam-policy-change \
  --filter-pattern "${GOOD}" --metric-transformations \
  "metricName=IamPolicyChange,metricNamespace=${NAME},metricValue=1,defaultValue=0"
aws cloudwatch put-metric-alarm --alarm-name "${NAME}" --namespace "${NAME}" \
  --metric-name IamPolicyChange --statistic Sum --period 60 --evaluation-periods 1 --threshold 1 \
  --comparison-operator GreaterThanOrEqualToThreshold --treat-missing-data notBreaching --alarm-actions "${TOPIC_ARN}"
```

### Bước 5. Gây ra hành động nhạy cảm và chờ alarm

Policy dưới chỉ có Deny và không gắn cho ai, nên vô hại.

```bash
aws iam create-policy --policy-name "${NAME}" --query Policy.Arn --policy-document \
  '{"Version":"2012-10-17","Statement":[{"Effect":"Deny","Action":"*","Resource":"*"}]}'
until aws cloudwatch describe-alarm-history --alarm-name "${NAME}" --history-item-type Action \
  --query 'AlarmHistoryItems[].HistorySummary' --output text | grep .; do sleep 30; done
```

**Mong đợi:** CloudTrail đưa sự kiện vào log group [trung bình khoảng 5 phút, không cam kết](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/send-cloudtrail-events-to-cloudwatch-logs.html). Sau đó lịch sử có dòng báo đã thực hiện action; nếu dòng đó ghi thất bại thì xem lại topic policy. Quá 20 phút mà chưa có thì bấm Ctrl+C rồi kiểm lần lượt: `get-trail-status` có lỗi không, log group có log stream không, truy vấn ở bước 6 có thấy sự kiện không, rồi mới tới filter và alarm.

### Bước 6. Logs Insights: ai đã làm

```bash
QUERY_ID=$(aws logs start-query --log-group-name "${NAME}" \
  --start-time $(( $(date +%s) - 7200 )) --end-time "$(date +%s)" --query queryId --output text \
  --query-string 'fields @timestamp, eventName, userIdentity.arn, sourceIPAddress, awsRegion, errorCode
| filter eventSource = "iam.amazonaws.com" and eventName like /Policy/ | sort @timestamp desc | limit 20')
sleep 10
aws logs get-query-results --query-id "${QUERY_ID}" \
  | jq '{status, rows: [.results[] | map(select(.field != "@ptr") | {(.field): .value}) | add]}'
```

**Mong đợi:** `status: Complete` và một dòng `CreatePolicy` có `awsRegion` là `us-east-1`. Còn `Running` thì chạy lại lệnh cuối.

### Bước 7. Athena: cùng câu hỏi trên S3

```bash
aws athena create-work-group --name "${NAME}" --configuration \
  "ResultConfiguration={OutputLocation=s3://${NAME}/athena/},EnforceWorkGroupConfiguration=true,BytesScannedCutoffPerQuery=1000000000"
run_sql() {
  local qid; qid=$(aws athena start-query-execution --work-group "${NAME}" --query-string "$1" \
    --query QueryExecutionId --output text) || return 1
  until aws athena get-query-execution --query-execution-id "${qid}" --output text \
    --query 'QueryExecution.Status.[State,StateChangeReason]' | grep -E 'SUCCEEDED|FAILED|CANCELLED'; do sleep 2; done
  aws athena get-query-results --query-execution-id "${qid}" \
    --query 'ResultSet.Rows[].[Data[].VarCharValue]' --output json | jq -r '.[][] | @tsv'
}
cat > table.sql <<EOF
CREATE EXTERNAL TABLE ${DB}.trail (
  useridentity STRUCT<type: STRING, arn: STRING, accesskeyid: STRING>,
  eventtime STRING, eventsource STRING, eventname STRING, sourceipaddress STRING,
  errorcode STRING, requestparameters STRING )
PARTITIONED BY (region STRING, dt STRING) ROW FORMAT SERDE 'org.apache.hive.hcatalog.data.JsonSerDe'
STORED AS INPUTFORMAT 'com.amazon.emr.cloudtrail.CloudTrailInputFormat' OUTPUTFORMAT 'org.apache.hadoop.hive.ql.io.HiveIgnoreKeyTextOutputFormat'
LOCATION 's3://${NAME}/AWSLogs/${ACCOUNT_ID}/CloudTrail/'
TBLPROPERTIES ( 'projection.enabled'='true', 'projection.region.type'='enum', 'projection.region.values'='us-east-1,${AWS_REGION}',
  'projection.dt.type'='date', 'projection.dt.format'='yyyy/MM/dd', 'projection.dt.range'='NOW-7DAYS,NOW',
  'storage.location.template'='s3://${NAME}/AWSLogs/${ACCOUNT_ID}/CloudTrail/\${region}/\${dt}' )
EOF
run_sql "CREATE DATABASE ${DB}"
run_sql "$(cat table.sql)"
run_sql "SELECT eventtime, eventname, useridentity.arn, sourceipaddress, json_extract_scalar(requestparameters, '\$.policyName')
FROM ${DB}.trail WHERE region = 'us-east-1' AND dt >= '$(date -u +%Y/%m/%d)'
AND eventsource = 'iam.amazonaws.com' AND eventname LIKE '%Policy%' ORDER BY eventtime"
```

**Mong đợi:** mỗi lệnh in `SUCCEEDED`. Truy vấn cuối in thêm dòng tiêu đề và dòng `CreatePolicy` mang tên policy của lab. Không có dòng nào thì xem `aws s3 ls "s3://${NAME}/AWSLogs/" --recursive`: có thể file chưa tới, hoặc ngày UTC vừa sang. Sau đó đổi `region` thành `ap-southeast-1`: truy vấn vẫn thành công nhưng trống. Kết quả trống không chứng minh là không có gì xảy ra.

## Câu hỏi tự kiểm

1. Vì sao rule hay trail chỉ ở `ap-southeast-1` bỏ sót `CreatePolicy`? *Gợi ý: cột `awsRegion`.*
2. Alarm đang ở `ALARM` mà có thêm một sự kiện nữa thì có tin thứ hai không? *Gợi ý: đổi trạng thái.*
3. Có người gọi `StopLogging`. Alarm này có kêu không, và cần thêm gì? *Gợi ý: [mục 6.2 và 6.4](../D1-detection/1.1-giam-sat-canh-bao.md#62-metric-filter-cho-sự-kiện-cloudtrail).*

## Dọn dẹp

Xoá trail trước để không có log mới, xoá bucket sau cùng vì Athena cũng ghi kết quả vào đó.

```bash
aws cloudtrail delete-trail --name "${NAME}"
aws cloudwatch delete-alarms --alarm-names "${NAME}"
run_sql "DROP DATABASE IF EXISTS ${DB} CASCADE"
aws athena delete-work-group --work-group "${NAME}" --recursive-delete-option
aws logs delete-log-group --log-group-name "${NAME}"
aws sns delete-topic --topic-arn "${TOPIC_ARN}"
aws iam delete-policy --policy-arn "arn:aws:iam::${ACCOUNT_ID}:policy/${NAME}"
aws iam delete-role-policy --role-name "${NAME}" --policy-name to-logs && aws iam delete-role --role-name "${NAME}"
aws s3 rm "s3://${NAME}" --recursive
aws s3api delete-bucket --bucket "${NAME}"
aws cloudtrail describe-trails --query "trailList[?contains(Name,'${SFX}')].Name" --output text
aws logs describe-log-groups --log-group-name-prefix "${NAME}" --query 'logGroups[].logGroupName' --output text
aws cloudwatch describe-alarms --alarm-name-prefix "${NAME}" --query 'MetricAlarms[].AlarmName' --output text
aws s3api list-buckets --query "Buckets[?contains(Name,'${SFX}')].Name" --output text
```

**Mong đợi:** bốn lệnh cuối không in gì. `BucketNotEmpty` nghĩa là file log cuối vừa tới; chạy lại hai lệnh S3 sau vài phút. Metric tuỳ biến không xoá bằng tay được, nó tự hết hạn. Cuối cùng xoá thư mục `scs-lab04-…` trong thư mục home.

## Tham khảo

- [Bucket policy cho CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/create-s3-bucket-policy-for-cloudtrail.html) · [gửi sang CloudWatch Logs](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/send-cloudtrail-events-to-cloudwatch-logs.html) · [sự kiện dịch vụ toàn cầu](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-concepts.html#cloudtrail-concepts-global-service-events) · [bảng Athena partition projection](https://docs.aws.amazon.com/athena/latest/ug/create-cloudtrail-table-partition-projection.html)

*Cập nhật: 2026-12-23 · Theo exam guide SCS-C03 (truy xuất 2026-12-23)*
