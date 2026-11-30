// Prisma Database Seed Script (DỮ LIỆU THỰC TẾ 100%)
// Trường Đại học Văn Lang - Khoa Công nghệ Thông tin
// Hệ quản trị cơ sở dữ liệu: PostgreSQL (FITLAB Cloud)

import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "crypto";

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64);
  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
}

const prisma = new PrismaClient();

function getInitialAdminConfig() {
  const username = process.env.INITIAL_ADMIN_USERNAME?.trim() || "";
  const fullName = process.env.INITIAL_ADMIN_FULL_NAME?.trim() || "";
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase() || "";
  const password = process.env.INITIAL_ADMIN_PASSWORD || "";
  const commonPasswords = new Set(["admin", "admin123", "123456", "12345678", "password", "password123"]);

  if (!username || !fullName || !email || !password) {
    throw new Error(
      "[SEED CONFIG] Set INITIAL_ADMIN_USERNAME, INITIAL_ADMIN_FULL_NAME, INITIAL_ADMIN_EMAIL, and INITIAL_ADMIN_PASSWORD in .env before running the seed."
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("[SEED CONFIG] INITIAL_ADMIN_EMAIL must be a valid email address.");
  }
  if (password.trim().length < 6 || password.length > 128 || commonPasswords.has(password.trim().toLowerCase())) {
    throw new Error("[SEED CONFIG] INITIAL_ADMIN_PASSWORD must be at least 6 characters and must not be a common default password.");
  }

  return { username, fullName, email, password };
}

async function main() {
  // Validate bootstrap credentials before the destructive reset below.
  const initialAdmin = getInitialAdminConfig();
  console.log("🚀 Bắt đầu nạp dữ liệu thực tế cho Khoa CNTT - Đại học Văn Lang vào PostgreSQL...");

  // 1. Dọn dẹp dữ liệu cũ theo thứ tự ràng buộc khóa ngoại
  await prisma.attendanceLog.deleteMany();
  await prisma.equipmentIncident.deleteMany();
  await prisma.labEquipment.deleteMany();
  await prisma.dutySchedule.deleteMany();
  await prisma.shift.deleteMany();
  await prisma.labRoom.deleteMany();
  await prisma.student.deleteMany();
  await prisma.user.deleteMany();

  console.log("🧹 Đã làm sạch cơ sở dữ liệu PostgreSQL.");

  // 2. Tạo admin đầu tiên bằng thông tin cấu hình riêng của môi trường.
  await prisma.user.create({
    data: {
      username: initialAdmin.username,
      fullName: initialAdmin.fullName,
      email: initialAdmin.email,
      passwordHash: hashPassword(initialAdmin.password),
      role: "ADMIN",
      isActive: true,
    },
  });

  console.log("✅ Đã tạo tài khoản Admin theo thông tin INITIAL_ADMIN_* trong .env.");

  // 3. TẠO DANH SÁCH SINH VIÊN TRỰC LAB (THEO DANH SÁCH THỰC TẾ)
  // Sinh viên 1: Nguyễn Thiện Đức
  const svDuc = await prisma.student.create({
    data: {
      studentCode: "2373401010100", // Chuỗi barcode thực tế in trên thẻ SV VLU
      fullName: "Nguyễn Thiện Đức",
      email: "duc.2373401010100@vanlanguni.vn",
      className: "K29CNTT16",
      phone: "0981331007",
      isActive: true,
    },
  });

  // Sinh viên 2: Trần Thái Thuận
  const svThuan = await prisma.student.create({
    data: {
      studentCode: "2374802010490", // Chuỗi barcode thực tế in trên thẻ SV VLU
      fullName: "Trần Thái Thuận",
      email: "thuan.2374802010490@vanlanguni.vn",
      className: "K29CNTT16",
      phone: "0985820170",
      isActive: true,
    },
  });

  // Sinh viên 3: Nguyễn Bảo Thiên (K27)
  const svThien = await prisma.student.create({
    data: {
      studentCode: "2174802010708", // Chuỗi barcode thực tế in trên thẻ SV VLU
      fullName: "Nguyễn Bảo Thiên",
      email: "thien.2174802010708@vanlanguni.vn",
      className: "K27CNTT25",
      phone: "0898437282",
      isActive: true,
    },
  });

  // Sinh viên 4: Lê Hoàng Long (K28)
  const svLong = await prisma.student.create({
    data: {
      studentCode: "2274802010432",
      fullName: "Lê Hoàng Long",
      email: "long.2274802010432@vanlanguni.vn",
      className: "K28-CNTT02",
      phone: "0912345678",
      isActive: true,
    },
  });

  // Sinh viên 5: Phạm Minh Quân (K30)
  const svQuan = await prisma.student.create({
    data: {
      studentCode: "2474802010012",
      fullName: "Phạm Minh Quân",
      email: "quan.2474802010012@vanlanguni.vn",
      className: "K30-CNTT01",
      phone: "0938112233",
      isActive: true,
    },
  });

  // Sinh viên 6: Đỗ Hoàng Nam (K31)
  const svNam = await prisma.student.create({
    data: {
      studentCode: "2574802010055",
      fullName: "Đỗ Hoàng Nam",
      email: "nam.2574802010055@vanlanguni.vn",
      className: "K31-CNTT03",
      phone: "0977889900",
      isActive: true,
    },
  });

  // Sinh viên 7: Vũ Hải Đăng (K32)
  const svDang = await prisma.student.create({
    data: {
      studentCode: "2674802010088",
      fullName: "Vũ Hải Đăng",
      email: "dang.2674802010088@vanlanguni.vn",
      className: "K32-CNTT01",
      phone: "0966554433",
      isActive: true,
    },
  });

  console.log(`✅ Đã nạp danh sách Sinh viên trực Lab từ Khóa K27 đến K32 đầy đủ.`);

  // 4. TẠO PHÒNG LAB
  const lab801 = await prisma.labRoom.create({
    data: {
      labCode: "LAB-CS3-G801",
      labName: "Phòng Lab Mạng máy tính & An ninh mạng 8.01",
      building: "Cơ sở 3 - Tòa nhà G, Tầng 8",
      capacity: 45,
      allowedIp: "10.20.80.1",
      status: "ACTIVE",
    },
  });

  const lab802 = await prisma.labRoom.create({
    data: {
      labCode: "LAB-CS3-G802",
      labName: "Phòng Lab Trí tuệ nhân tạo & Khoa học dữ liệu 8.02",
      building: "Cơ sở 3 - Tòa nhà G, Tầng 8",
      capacity: 45,
      allowedIp: "10.20.80.2",
      status: "ACTIVE",
    },
  });

  console.log(`✅ Đã tạo các Phòng Thực hành Lab chính thức tại Cơ sở 3 VLU.`);

  // 5. TẠO CÁC KHUNG CA LÀM VIỆC CHUẨN XƯỞNG THỰC TẬP KHOA CNTT
  const shiftMorning = await prisma.shift.create({
    data: {
      shiftName: "Ca Sáng (08:00 - 12:00)",
      startTime: "08:00",
      endTime: "12:00",
      gracePeriodMinutes: 15,
    },
  });

  const shiftAfternoon = await prisma.shift.create({
    data: {
      shiftName: "Ca Chiều (13:00 - 17:00)",
      startTime: "13:00",
      endTime: "17:00",
      gracePeriodMinutes: 15,
    },
  });

  console.log(`✅ Đã tạo Khung ca trực chuẩn Xưởng Thực tập (Sáng: 08:00 - 12:00, Chiều: 13:00 - 17:00).`);

  // 6. LỊCH PHÂN CÔNG HÔM NAY (MẪU)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await prisma.dutySchedule.create({
    data: {
      studentId: svDuc.id,
      labId: lab801.id,
      shiftId: shiftMorning.id,
      dutyDate: today,
      scheduleStatus: "APPROVED",
      note: "Trực phòng Lab Mạng máy tính 8.01 đầu giờ",
    },
  });

  await prisma.dutySchedule.create({
    data: {
      studentId: svThien.id,
      labId: lab801.id,
      shiftId: shiftAfternoon.id,
      dutyDate: today,
      scheduleStatus: "APPROVED",
      note: "Hỗ trợ phòng thực hành",
    },
  });

  console.log("🎉 Hoàn tất nạp dữ liệu sạch vào PostgreSQL (Chỉ Admin, không data máy trạm)!");
}

main()
  .catch((e) => {
    console.error("❌ Lỗi khi nạp dữ liệu:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
