/**
 * Seed default portfolio categories.
 * Run: npx tsx scripts/seed-categories.ts
 */
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import * as dotenv from "dotenv";

dotenv.config();

const CATEGORIES = [
  { name: "Beauty", slug: "beauty" },
  { name: "Fashion", slug: "fashion" },
  { name: "Advertising", slug: "advertising" },
  { name: "Automobile", slug: "automobile" },
  { name: "Interior", slug: "interior" },
];

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set.");
  }

  const pool = new Pool({ connectionString });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

  for (const category of CATEGORIES) {
    await prisma.portfolioCategory.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: category,
    });
    console.log(`✓ ${category.name} (${category.slug})`);
  }

  await prisma.$disconnect();
  await pool.end();
  console.log("\nDone — portfolio categories seeded.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
