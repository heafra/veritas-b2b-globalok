Seed.ts


import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { usersTable } from './src/schema/users.js';

if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL environment variable is missing!');
  process.exit(1);
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool);

async function main() {
  console.log('🌱 Seeding database for JWT Auth...');

  // 1. Create Admin Demo Account
  console.log('Creating Admin account...');
  await db.insert(usersTable).values({
    // Satisfies the old notNull constraint by using the email as a unique identifier
    clerkId: 'admin@demo.com', 
    email: 'admin@demo.com',
    businessName: 'Veritas Admin B2B',
    // In production, this should be a hashed password (e.g., using bcrypt or argon2)
    passwordHash: 'admin_secret_pass', 
    balance: '100000.00',
    isAdmin: true,
  }).onConflictDoNothing();

  // 2. Create Regular User Demo Account
  console.log('Creating Regular User account...');
  await db.insert(usersTable).values({
    clerkId: 'user@demo.com', 
    email: 'user@demo.com',
    businessName: 'Acme Global Trade',
    passwordHash: 'user_secret_pass',
    balance: '5000.00',
    isAdmin: false,
  }).onConflictDoNothing();

  console.log('✅ Database seeded successfully with JWT credentials!');
  await pool.end();
}

main().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});

