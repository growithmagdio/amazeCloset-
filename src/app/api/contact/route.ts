import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db/store";
import { contactSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required concierge fields." },
        { status: 400 }
      );
    }

    const db = readDb();
    const message = {
      id: `msg-${Date.now()}`,
      ...parsed.data,
      createdAt: new Date().toISOString(),
    };
    db.contacts.unshift(message);
    writeDb(db);
    return NextResponse.json({ message }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit message." }, { status: 500 });
  }
}
