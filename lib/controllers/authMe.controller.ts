import { NextRequest, NextResponse } from "next/server";
import { requireStaffAuth } from "@/lib/auth-server";

export async function handleAuthMe(req: NextRequest) {
  const auth = await requireStaffAuth(req);
  if (!("user" in auth)) {
    return NextResponse.json({ success: false, user: null, message: auth.message }, { status: auth.status });
  }
  return NextResponse.json({ success: true, user: auth.user });
}
