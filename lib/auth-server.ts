import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { STAFF_SESSION_COOKIE, verifyStaffSessionToken } from "@/lib/auth-session";

export interface AuthorizedUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: string;
  phone: string | null;
}

/**
 * Xác thực quyền Admin hoặc Giảng viên trên Backend API.
 * Xác minh chữ ký cookie phiên, sau đó nạp trạng thái và quyền hiện tại từ CSDL.
 */
export async function requireStaffAuth(req: NextRequest): Promise<
  | { authorized: true; user: AuthorizedUser }
  | { authorized: false; status: number; message: string }
> {
  try {
    const session = verifyStaffSessionToken(req.cookies.get(STAFF_SESSION_COOKIE)?.value);
    if (!session) {
      return {
        authorized: false,
        status: 401,
        message: "Chưa đăng nhập! Chỉ Admin hoặc Giảng viên mới có quyền thực hiện thao tác này.",
      };
    }

    const selectFields = {
      id: true,
      username: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
    };

    const dbUser = await prisma.user.findUnique({
      where: { id: session.userId },
      select: selectFields,
    });

    if (!dbUser || !dbUser.isActive) {
      return {
        authorized: false,
        status: 403,
        message: "Tài khoản không tồn tại hoặc đã bị vô hiệu hóa!",
      };
    }

    if (dbUser.role !== "ADMIN" && dbUser.role !== "LECTURER") {
      return {
        authorized: false,
        status: 403,
        message: "Không đủ quyền! Chỉ Quản trị viên hoặc Giảng viên mới được phép cấp phát QR.",
      };
    }

    return {
      authorized: true,
      user: {
        id: dbUser.id,
        username: dbUser.username,
        fullName: dbUser.fullName,
        email: dbUser.email,
        role: dbUser.role,
        phone: dbUser.phone,
      },
    };
  } catch (error: any) {
    return {
      authorized: false,
      status: 500,
      message: "Lỗi xác thực quyền: " + (error?.message || "Server Error"),
    };
  }
}

export async function requireAdminAuth(req: NextRequest): Promise<
  | { authorized: true; user: AuthorizedUser }
  | { authorized: false; status: number; message: string }
> {
  const auth = await requireStaffAuth(req);
  if (!auth.authorized) return auth;
  if (auth.user.role !== "ADMIN") {
    return {
      authorized: false,
      status: 403,
      message: "Chỉ Quản trị viên (Admin) mới được phép thực hiện thao tác này.",
    };
  }
  return auth;
}
