const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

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

  // Institution units (QURAAN, SCHOOL, UNIVERSITY)
  const units = [
    { name: "Dugsi Quraan", unitType: "QURAAN", order: 1 },
    { name: "Masjid/School", unitType: "SCHOOL", order: 2 },
    { name: "Jaamacad", unitType: "UNIVERSITY", order: 3 },
  ];
  for (const u of units) {
    await db.institutionUnit.upsert({
      where: { unitType: u.unitType },
      update: { name: u.name, order: u.order, isActive: true },
      create: { name: u.name, unitType: u.unitType, order: u.order, isActive: true },
    });
  }
  console.log("✅ Seeded institution units: QURAAN, SCHOOL, UNIVERSITY");

  // Branches for the three institutions (Al-Mehrah, Markaz As-Sunnah, Al-Ixsaan)
  const branchData = [
    { type: "QURAAN_BRANCH", name: "Dugsi/Quraan" },
    { type: "SCHOOL_BRANCH", name: "Masjid/School" },
    { type: "UNIVERSITY_BRANCH", name: "Jaamacad" },
  ];
  for (const b of branchData) {
    await db.branch.upsert({
      where: { type: b.type },
      update: { name: b.name, isActive: true },
      create: { type: b.type, name: b.name, isActive: true },
    });
  }
  console.log("✅ Seeded branches for Al-Mehrah, Markaz As-Sunnah, Al-Ixsaan");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
