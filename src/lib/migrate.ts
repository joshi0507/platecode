import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db } from './db';
import { Pool } from 'pg';

async function main() {
  console.log('Running migrations...');

  const pool = new Pool({
    connectionString: 'postgresql://postgres:pcode@tannibhaisexy@db.dlacseqfgflbqqetgrxr.supabase.co:5432/postgres',
  });

  await migrate(db, { migrationsFolder: './drizzle' });

  console.log('Migrations completed!');
  await pool.end();
  process.exit(0);
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});