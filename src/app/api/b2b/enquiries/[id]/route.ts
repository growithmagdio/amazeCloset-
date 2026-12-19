import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db/store";
import { EnquiryStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as { status?: EnquiryStatus };
    const valid: EnquiryStatus[] = [
      "NEW",
      "IN_REVIEW",
      "PROPOSAL_SENT",
      "APPROVED",
      "DECLINED",
    ];
    if (!body.status || !valid.includes(body.status)) {
      return NextResponse.json({ error: "Invalid enquiry status." }, { status: 400 });
    }

    const db = readDb();
    const idx = db.b2bEnquiries.findIndex(
      (e) => e.id === id || e.enquiryRef === id
    );
    if (idx === -1) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }

    db.b2bEnquiries[idx].status = body.status;
    writeDb(db);
    return NextResponse.json({ enquiry: db.b2bEnquiries[idx] });
  } catch {
    return NextResponse.json({ error: "Failed to update enquiry." }, { status: 500 });
  }
}
