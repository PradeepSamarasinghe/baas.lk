import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const [trades, districts] = await Promise.all([
      db.trade.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
      db.district.findMany({ orderBy: { name: "asc" } }),
    ]);

    return NextResponse.json({ trades, districts });
  } catch (error) {
    console.error("[FETCH DATA ERROR]", error);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
