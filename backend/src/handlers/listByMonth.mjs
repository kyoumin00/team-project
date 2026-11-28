// GET /concerts?month=YYYY-MM
// 특정 월의 콘서트 목록을 날짜순으로 반환. month 미지정 시 전체 스캔(소규모 데모용).
import { QueryCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { ddb, TABLE, json } from "../lib/db.mjs";

export async function handler(event) {
  try {
    const month = event.queryStringParameters?.month; // 예: "2026-11"

    if (month) {
      const res = await ddb.send(
        new QueryCommand({
          TableName: TABLE,
          IndexName: "byMonth",
          KeyConditionExpression: "yearMonth = :m",
          ExpressionAttributeValues: { ":m": month },
        })
      );
      return json(200, { items: res.Items ?? [] });
    }

    // month 없으면 전체 반환 (데모 규모 가정)
    const res = await ddb.send(new ScanCommand({ TableName: TABLE }));
    const items = (res.Items ?? []).sort((a, b) =>
      (a.date ?? "").localeCompare(b.date ?? "")
    );
    return json(200, { items });
  } catch (err) {
    console.error(err);
    return json(500, { message: "콘서트 목록 조회 실패", error: String(err) });
  }
}
