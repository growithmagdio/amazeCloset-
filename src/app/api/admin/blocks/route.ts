import { NextRequest, NextResponse } from "next/server";
import { createAvailabilityBlockRecord, readDb, writeDb } from "@/lib/db/store";
import { availabilityBlockSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = readDb();
  return NextResponse.json({ blocks: db.availabilityBlocks });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = availabilityBlockSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide valid block dates and reason." },
        { status: 400 }
      );
    }

    const res = createAvailabilityBlockRecord(parsed.data);
    if (res.error || !res.block) {
      return NextResponse.json({ error: res.error ?? "Failed to block dates." }, { status: 400 });
    }
    return NextResponse.json({ block: res.block }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create block." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Block id required." }, { status: 400 });
  }
  const db = readDb();
  db.availabilityBlocks = db.availabilityBlocks.filter((b) => b.id !== id);
  writeDb(db);
  return NextResponse.json({ deleted: true });
}
