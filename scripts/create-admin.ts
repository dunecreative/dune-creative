import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL not set in .env");

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  const email = process.env.ADMIN_EMAIL || "admin@dunecreative.in";
  const password = process.env.ADMIN_PASSWORD || "password123";
  const name = process.env.ADMIN_NAME || "Sagar Ahuja";

  console.log(`\nCreating/updating admin user '${email}'...`);

  const passwordHash = await bcrypt.hash(password, 12);

  const adminUser = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, name, role: "ADMIN" },
    create: { email, name, passwordHash, role: "ADMIN" },
  });

  
  console.log("\n✅ Admin user created/updated successfully.");
  console.log("-----------------------------------------");
  console.log(`Email:    ${adminUser.email}`);
  console.log(`Password: ${password}`);
  console.log(`Hash:     ${adminUser.passwordHash}`);
  console.log("-----------------------------------------");
  console.log("You can now log in at /admin/login\n");

  await prisma.$disconnect();
  await pool.end();
}

main().catch((e) => {
  console.error("\n❌ Failed to create admin user:", e.message);
  process.exit(1);
});
