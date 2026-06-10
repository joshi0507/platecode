import type { Config } from "drizzle-kit";

export default {
  schema: "./src/lib/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: "postgresql://postgres:pcode@tannibhaisexy@db.dlacseqfgflbqqetgrxr.supabase.co:5432/postgres",
  },
  verbose: true,
  strict: true,
} satisfies Config;
