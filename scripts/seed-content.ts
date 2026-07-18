/**
 * Seed default CMS content into PageContent table.
 * Run: npm run seed-content
 */
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import * as dotenv from "dotenv";
import { DEFAULT_CONTENT } from "../src/lib/page-content-defaults";

dotenv.config();

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set.");

  const pool = new Pool({ connectionString });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

  for (const [pageKey, sections] of Object.entries(DEFAULT_CONTENT)) {
    for (const [sectionKey, content] of Object.entries(sections)) {
      await prisma.pageContent.upsert({
        where: { pageKey_sectionKey: { pageKey, sectionKey } },
        update: { content },
        create: { pageKey, sectionKey, content },
      });
      console.log(`✓ ${pageKey}/${sectionKey}`);
    }
  }

  await prisma.$disconnect();
  await pool.end();
  console.log("\nDone — page content seeded.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
