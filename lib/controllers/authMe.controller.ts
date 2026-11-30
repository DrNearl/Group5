import { NextRequest, NextResponse } from "next/server";
import { requireStaffAuth } from "@/lib/auth-server";

export async function handleAuthMe(req: NextRequest) {
  const auth = await requireStaffAuth(req);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, user: null, message: auth.message }, { status: auth.status });
  }

  const { id, username, fullName, email, role, phone } = auth.user;
  return NextResponse.json({ success: true, user: { id, username, fullName, email, role, phone } });
}
