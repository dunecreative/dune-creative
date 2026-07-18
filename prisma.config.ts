// Prisma config for Supabase:
//   DATABASE_URL  → Transaction pooler  (port 6543) — runtime queries
//   DIRECT_URL    → Session pooler      (port 5432 on pooler host) — migrations/db push
//
// Supabase's real direct connection (non-pooler, IPv6) doesn't work on most
// Windows home networks. Use the SESSION mode pooler URL for DIRECT_URL instead.
// In Supabase dashboard: Settings → Database → Connection string → Session mode
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
