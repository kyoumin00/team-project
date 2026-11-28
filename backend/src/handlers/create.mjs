// POST /concerts
// 콘서트 1건 생성. 시드/관리용. body 예시는 README 참고.
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "node:crypto";
import { ddb, TABLE, json } from "../lib/db.mjs";

export async function handler(event) {
  try {
    const body = JSON.parse(event.body ?? "{}");

    // 필수 필드 검증
    const required = ["title", "artist", "date", "venue"];
    const missing = required.filter((k) => !body[k]);
    if (missing.length) {
      return json(400, { message: `필수 필드 누락: ${missing.join(", ")}` });
    }

    // date는 "YYYY-MM-DD" 형식 가정 → yearMonth 파생
    const date = String(body.date);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return json(400, { message: "date는 YYYY-MM-DD 형식이어야 합니다." });
    }
    const yearMonth = date.slice(0, 7);

    const item = {
      id: body.id ?? randomUUID(),
      title: body.title,
      artist: body.artist,
      date, // YYYY-MM-DD
      yearMonth, // YYYY-MM (월별 조회용)
      venue: body.venue,
      city: body.city ?? "",
      time: body.time ?? "", // "19:00"
      price: body.price ?? "",
      posterUrl: body.posterUrl ?? "",
      ticketUrl: body.ticketUrl ?? "",
      description: body.description ?? "",
      createdAt: new Date().toISOString(),
    };

    await ddb.send(new PutCommand({ TableName: TABLE, Item: item }));
    return json(201, { item });
  } catch (err) {
    console.error(err);
    return json(500, { message: "콘서트 생성 실패", error: String(err) });
  }
}
