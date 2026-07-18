import { PrismaClient } from '@prisma/client';
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Running manual schema updates...');
  try {
    // 1. Add isFavorited to MediaItem
    await prisma.$executeRawUnsafe(`ALTER TABLE "MediaItem" ADD COLUMN IF NOT EXISTS "isFavorited" BOOLEAN NOT NULL DEFAULT false;`);
    console.log('Added isFavorited to MediaItem');

    // 2. Add isRead to Inquiry
    await prisma.$executeRawUnsafe(`ALTER TABLE "Inquiry" ADD COLUMN IF NOT EXISTS "isRead" BOOLEAN NOT NULL DEFAULT false;`);
    console.log('Added isRead to Inquiry');

    // 3. Add firstViewedAt to Gallery
    await prisma.$executeRawUnsafe(`ALTER TABLE "Gallery" ADD COLUMN IF NOT EXISTS "firstViewedAt" TIMESTAMP(3);`);
    console.log('Added firstViewedAt to Gallery');

    // 4. Update enum AccessAction (Postgres syntax to add values to enum if they don't exist is a bit tricky, doing it safely in a DO block)
    await prisma.$executeRawUnsafe(`
      DO $$ 
      BEGIN 
        IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'AccessAction' AND e.enumlabel = 'FAVORITE') THEN
          ALTER TYPE "AccessAction" ADD VALUE 'FAVORITE';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'AccessAction' AND e.enumlabel = 'UNFAVORITE') THEN
          ALTER TYPE "AccessAction" ADD VALUE 'UNFAVORITE';
        END IF;
      END $$;
    `);
    console.log('Added FAVORITE and UNFAVORITE to AccessAction enum');

    console.log('Migration complete!');
  } catch (e) {
    console.error('Migration failed:', e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
