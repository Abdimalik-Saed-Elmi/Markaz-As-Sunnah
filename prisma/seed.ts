import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const email = "abdimaliksaedelmi@gmail.com".toLowerCase().trim();
  const plainPassword = "abdi12345";

  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  const user = await db.user.upsert({
    where: { email },
    update: {
      password: hashedPassword,
      role: "admin",
    },
    create: {
      email,
      password: hashedPassword,
      role: "admin",
    },
  });

  console.log("✅ Seeded user:");
  console.log("Email:", user.email);
  console.log("Password:", plainPassword);

  // Institution units (QURAAN -> SCHOOL -> UNIVERSITY)
  const units = [
    { name: "Dugsi Quraan", unitType: "QURAAN" as const, order: 1 },
    { name: "Masjid/School", unitType: "SCHOOL" as const, order: 2 },
    { name: "Jaamacad", unitType: "UNIVERSITY" as const, order: 3 },
  ];
  for (const u of units) {
    await db.institutionUnit.upsert({
      where: { unitType: u.unitType },
      update: { name: u.name, order: u.order, isActive: true },
      create: { name: u.name, unitType: u.unitType, order: u.order, isActive: true },
    });
  }
  console.log("✅ Seeded institution units: QURAAN, SCHOOL, UNIVERSITY");

  // Branches (data isolation: Quraan / School / University)
  const branchData = [
    { type: "QURAAN_BRANCH" as const, name: "Dugsi/Quraan" },
    { type: "SCHOOL_BRANCH" as const, name: "Masjid/School" },
    { type: "UNIVERSITY_BRANCH" as const, name: "Jaamacad" },
  ];
  for (const b of branchData) {
    await db.branch.upsert({
      where: { type: b.type },
      update: { name: b.name, isActive: true },
      create: { type: b.type, name: b.name, isActive: true },
    });
  }
  // Default branch for ALL existing data MUST be QURAAN (per requirements)
  const quraanBranch = await db.branch.findUnique({ where: { type: "QURAAN_BRANCH" } });
  if (quraanBranch) {
    await db.grade.updateMany({ where: { branchId: null }, data: { branchId: quraanBranch.id } });
    await db.classroom.updateMany({ where: { branchId: null }, data: { branchId: quraanBranch.id } });
    await db.subject.updateMany({ where: { branchId: null }, data: { branchId: quraanBranch.id } });
    await db.exam.updateMany({ where: { branchId: null }, data: { branchId: quraanBranch.id } });
    await db.student.updateMany({ where: { branchId: null }, data: { branchId: quraanBranch.id } });
    await db.teacher.updateMany({ where: { branchId: null }, data: { branchId: quraanBranch.id } });
    await db.parent.updateMany({ where: { branchId: null }, data: { branchId: quraanBranch.id } });
    await db.sponsor.updateMany({ where: { branchId: null }, data: { branchId: quraanBranch.id } });
    await db.donation.updateMany({ where: { branchId: null }, data: { branchId: quraanBranch.id } });
    await db.library.updateMany({ where: { branchId: null }, data: { branchId: quraanBranch.id } });
    console.log("✅ Seeded branches and assigned existing data to QURAAN_BRANCH");
  }

  // Single system settings record (FREE, fees disabled)
  const existing = await db.systemSettings.findFirst();
  if (!existing) {
    await db.systemSettings.create({
      data: { educationMode: "FREE", feesEnabled: false },
    });
    console.log("✅ Seeded system settings: FREE mode, fees disabled");
  } else {
    console.log("✅ System settings already exist");
  }
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
