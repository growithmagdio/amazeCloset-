import { NextRequest, NextResponse } from "next/server";
import { createB2BEnquiryRecord, readDb } from "@/lib/db/store";
import { createB2BEnquirySchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = readDb();
  return NextResponse.json({
    enquiries: db.b2bEnquiries,
    total: db.b2bEnquiries.length,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createB2BEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required business details.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const enquiry = createB2BEnquiryRecord(parsed.data);
    return NextResponse.json({ enquiry }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit partnership enquiry." }, { status: 500 });
  }
}
