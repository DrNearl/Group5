import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isDisallowedDefaultPassword, verifyPassword } from "@/lib/password";
import { createStaffSessionToken, staffSessionCookieOptions, STAFF_SESSION_COOKIE } from "@/lib/auth-session";

export async function handleAuthLogin(req: NextRequest) {
  try {
    const body = await req.json();
    const { identifier, password } = body;

    if (typeof identifier !== "string" || !identifier.trim() || typeof password !== "string" || !password) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập Email / MSSV và Mật khẩu!" },
        { status: 400 }
      );
    }
    if (identifier.length > 190 || password.length > 128) {
      return NextResponse.json({ success: false, message: "Thông tin đăng nhập vượt quá độ dài cho phép." }, { status: 400 });
    }

    const cleanId = identifier.trim();

    // Tìm kiếm giảng viên / quản trị viên theo email hoặc username (hỗ trợ cả chữ hoa và chữ thường)
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: cleanId },
          { username: cleanId.toLowerCase() },
          { email: cleanId.toLowerCase() },
          { email: cleanId },
        ],
      },
    });

    if (!user) {
      const allUsers = await prisma.user.findMany();
      user =
        allUsers.find(
          (u) =>
            u.username.toLowerCase() === cleanId.toLowerCase() ||
            u.email.toLowerCase() === cleanId.toLowerCase()
        ) || null;
    }

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Tài khoản Giảng viên / Quản trị viên không tồn tại trên hệ thống!" },
        { status: 404 }
      );
    }

    if (!user.isActive) {
      const isPending = user.role === "PENDING";
      return NextResponse.json(
        {
          success: false,
          message: isPending
            ? "Tài khoản của bạn đang chờ Quản trị viên (Admin) xét duyệt trước khi sử dụng. Vui lòng liên hệ Admin phòng Lab!"
            : "Tài khoản của bạn đã bị tạm khóa bởi Quản trị viên. Vui lòng liên hệ Ban quản lý phòng Lab!",
        },
        { status: 403 }
      );
    }

    // Giữ mật khẩu 123456 cho tài khoản Admin hiện có nếu hash trong database khớp.
    // Các mật khẩu mẫu khác vẫn bị chặn; không còn đường đăng nhập bỏ qua hash.
    const allowExistingAdminPassword = user.role === "ADMIN" && password === "123456";
    const isValidPass =
      (allowExistingAdminPassword || !isDisallowedDefaultPassword(password)) &&
      await verifyPassword(password, user.passwordHash);
    if (!isValidPass) {
      return NextResponse.json(
        { success: false, message: "Mật khẩu không chính xác!" },
        { status: 401 }
      );
    }

    const userData = {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      phone: user.phone,
    };

    const response = NextResponse.json({
      success: true,
      message: `Đăng nhập thành công với vai trò ${user.role}!`,
      user: userData,
    });

    // Thiết lập cookie xác thực
    response.cookies.set(
      STAFF_SESSION_COOKIE,
      createStaffSessionToken(user.id),
      staffSessionCookieOptions()
    );

    return response;
  } catch (error: any) {
    console.error("Lỗi đăng nhập:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi máy chủ khi đăng nhập: " + error.message },
      { status: 500 }
    );
  }
}
