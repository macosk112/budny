import { NextRequest, NextResponse } from "next/server";
import { getUserSqlFilter } from "@/lib/auth";
import { query } from "@/lib/db";

function parseMerchantId(raw: unknown): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const merchantId = parseMerchantId(body.merchant_id);
    if (!merchantId) {
      return NextResponse.json({ error: "Invalid merchant_id" }, { status: 400 });
    }

    const userFilter = getUserSqlFilter(req, 2, "u");
    const rows = await query<{ user_id: number }>(
      `WITH target_user AS (
         SELECT u.id AS user_id
         FROM budny.users u
         WHERE ${userFilter.whereClause}
         LIMIT 1
       )
       INSERT INTO budny.user_pinned_merchants (user_id, merchant_id)
       SELECT tu.user_id, m.id
       FROM target_user tu
       JOIN budny.merchants m ON m.id = $1
       ON CONFLICT (user_id, merchant_id) DO NOTHING
       RETURNING user_id`,
      [merchantId, userFilter.paramValue]
    );

    if (rows.length === 0) {
      // Distinguish nonexistent user/merchant vs already pinned cleanly
      const check = await query<{ user_id: number }>(
        `SELECT u.id AS user_id
         FROM budny.users u
         JOIN budny.merchants m ON m.id = $1
         WHERE ${userFilter.whereClause}
         LIMIT 1`,
        [merchantId, userFilter.paramValue]
      );
      if (check.length === 0) {
        return NextResponse.json(
          { error: "User or merchant not found" },
          { status: 404 }
        );
      }
    }

    return NextResponse.json({ ok: true, merchant_id: merchantId, pinned: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to pin merchant";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    let rawId: unknown = req.nextUrl.searchParams.get("merchant_id");
    if (rawId === null) {
      try {
        const body = (await req.json()) as Record<string, unknown>;
        rawId = body.merchant_id;
      } catch {
        // Ignore empty body
      }
    }

    const merchantId = parseMerchantId(rawId);
    if (!merchantId) {
      return NextResponse.json({ error: "Invalid merchant_id" }, { status: 400 });
    }

    const userFilter = getUserSqlFilter(req, 2, "u");
    await query(
      `DELETE FROM budny.user_pinned_merchants upm
       USING budny.users u
       WHERE upm.user_id = u.id
         AND upm.merchant_id = $1
         AND ${userFilter.whereClause}`,
      [merchantId, userFilter.paramValue]
    );

    return NextResponse.json({ ok: true, merchant_id: merchantId, pinned: false });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to unpin merchant";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
