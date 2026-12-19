import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db/store";
import { newsletterSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const db = readDb();
    const normalized = parsed.data.email.toLowerCase();
    const exists = db.newsletter.some((n) => n.email.toLowerCase() === normalized);
    if (!exists) {
      db.newsletter.unshift({
        id: `nl-${Date.now()}`,
        email: normalized,
        createdAt: new Date().toISOString(),
      });
      writeDb(db);
    }
    return NextResponse.json({ subscribed: true, alreadySubscribed: exists }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Subscription failed." }, { status: 500 });
  }
}
