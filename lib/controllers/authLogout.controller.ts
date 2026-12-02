import { NextResponse } from "next/server";
import { STAFF_SESSION_COOKIE, staffSessionCookieOptions } from "@/lib/auth-session";

export async function handleAuthLogout() {
  const response = NextResponse.json({ success: true, message: "Đăng xuất thành công!" });
  response.cookies.set(STAFF_SESSION_COOKIE, "", {
    ...staffSessionCookieOptions(),
    expires: new Date(0),
    maxAge: 0,
  });
  return response;
}
