import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    let trades = await db.trade.findMany();
    let districts = await db.district.findMany();

    // Auto-seed if empty for testing purposes
    if (trades.length === 0) {
      await db.trade.createMany({
        data: [
          { name: "Electrician", category: "Electrical" },
          { name: "Plumber", category: "Plumbing" },
          { name: "Mason", category: "Construction" },
          { name: "Carpenter", category: "Woodwork" },
          { name: "Painter", category: "Finishing" },
          { name: "Welder", category: "Metalwork" }
        ]
      });
      trades = await db.trade.findMany();
    }

    if (districts.length === 0) {
      await db.district.createMany({
        data: [
          { name: "Colombo", province: "Western Province" },
          { name: "Gampaha", province: "Western Province" },
          { name: "Kalutara", province: "Western Province" }
        ]
      });
      districts = await db.district.findMany();
    }

    return NextResponse.json({ trades, districts });
  } catch (error) {
    console.error("[FETCH DATA ERROR]", error);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
