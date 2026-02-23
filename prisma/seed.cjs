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
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
