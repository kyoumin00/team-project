// 배포된 DynamoDB 테이블에 시드 데이터를 넣는 스크립트.
// 사용법:
//   node seed/seed.mjs <TABLE_NAME> [AWS_REGION]
// 예:
//   node seed/seed.mjs concert-calendar-concerts ap-northeast-2
//
// 사전 조건: AWS 자격증명(aws configure) 설정, 그리고
//   backend/src 에서 `npm install` 로 SDK 설치되어 있어야 함.
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  BatchWriteCommand,
} from "@aws-sdk/lib-dynamodb";

const table = process.argv[2];
const region = process.argv[3] || process.env.AWS_REGION || "ap-northeast-2";

if (!table) {
  console.error("사용법: node seed/seed.mjs <TABLE_NAME> [AWS_REGION]");
  process.exit(1);
}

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

// BatchWrite는 25개씩 처리
for (let i = 0; i < items.length; i += 25) {
  const chunk = items.slice(i, i + 25);
  await ddb.send(
    new BatchWriteCommand({
      RequestItems: {
        [table]: chunk.map((Item) => ({ PutRequest: { Item } })),
      },
    })
  );
  console.log(`${chunk.length}건 저장 완료`);
}

console.log(`총 ${items.length}건 시드 완료 → 테이블: ${table} (${region})`);
