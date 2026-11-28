// GET /concerts/{id}
// 콘서트 상세 정보 반환.
import { GetCommand } from "@aws-sdk/lib-dynamodb";
import { ddb, TABLE, json } from "../lib/db.mjs";

export async function handler(event) {
  try {
    const id = event.pathParameters?.id;
    if (!id) return json(400, { message: "id가 필요합니다." });

    const res = await ddb.send(
      new GetCommand({ TableName: TABLE, Key: { id } })
    );

    if (!res.Item) return json(404, { message: "콘서트를 찾을 수 없습니다." });
    return json(200, { item: res.Item });
  } catch (err) {
    console.error(err);
    return json(500, { message: "콘서트 상세 조회 실패", error: String(err) });
  }
}
