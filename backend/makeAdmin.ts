import { PrismaClient } from './src/generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import 'dotenv/config';

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = 'demo@example.com'; // Make sure this matches the email you registered with!

  await prisma.user.update({
    where: { email },
    data: { role: 'ADMIN' },
  });
  
  console.log(`✅ Successfully made ${email} an ADMIN!`);
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());