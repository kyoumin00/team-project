// 배포된 DynamoDB 테이블을 비우고 concerts.json 으로 다시 채우는 스크립트.
// 기존 데이터를 전부 삭제한 뒤 새로 넣으므로, 오래된/가짜 데이터가 남지 않는다.
//
// 사용법:
//   node seed/seed.mjs <TABLE_NAME> [AWS_REGION]
// 예:
//   node seed/seed.mjs concert-calendar-concerts ap-southeast-2
//
// 사전 조건: AWS 자격증명(CloudShell은 자동), 그리고 @aws-sdk 패키지 설치.
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  BatchWriteCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";

const table = process.argv[2];
const region = process.argv[3] || process.env.AWS_REGION || "ap-southeast-2";

if (!table) {
  console.error("사용법: node seed/seed.mjs <TABLE_NAME> [AWS_REGION]");
  process.exit(1);
}

// 이 스크립트 파일 위치 기준으로 concerts.json 을 읽는다 (어느 폴더에서 실행해도 동작).
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raw = await readFile(path.join(__dirname, "concerts.json"), "utf-8");
const concerts = JSON.parse(raw);

// date에서 yearMonth 파생
const items = concerts.map((c) => ({
  ...c,
  yearMonth: String(c.date).slice(0, 7),
  createdAt: new Date().toISOString(),
}));

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region }), {
  marshallOptions: { removeUndefinedValues: true },
});

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

// 1) 기존 항목 전부 삭제
console.log("기존 데이터 삭제 중…");
let removed = 0;
let lastKey;
do {
  const scan = await ddb.send(
    new ScanCommand({
      TableName: table,
      ProjectionExpression: "id",
      ExclusiveStartKey: lastKey,
    })
  );
  const keys = scan.Items ?? [];
  for (const group of chunk(keys, 25)) {
    await ddb.send(
      new BatchWriteCommand({
        RequestItems: {
          [table]: group.map((k) => ({ DeleteRequest: { Key: { id: k.id } } })),
        },
      })
    );
    removed += group.length;
  }
  lastKey = scan.LastEvaluatedKey;
} while (lastKey);
console.log(`기존 ${removed}건 삭제 완료`);

// 2) 새 데이터 넣기
console.log("새 데이터 입력 중…");
for (const group of chunk(items, 25)) {
  await ddb.send(
    new BatchWriteCommand({
      RequestItems: {
        [table]: group.map((Item) => ({ PutRequest: { Item } })),
      },
    })
  );
  console.log(`${group.length}건 저장`);
}

console.log(`\n총 ${items.length}건 시드 완료 → 테이블: ${table} (${region})`);
