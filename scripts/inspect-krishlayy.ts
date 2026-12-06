// Reads DATABASE_URL from the environment (.env). Never hardcode credentials.
import 'dotenv/config';
import dotenv from 'dotenv';

async function main() {
  const { prisma } = await import('../src/lib/db');
  const user = await prisma.user.findFirst({
    where: { email: { contains: 'krishlayy' } },
    include: { accounts: true, purchases: true }
  });
  console.log('User krishlayy in ep-cool-wildflower:');
  console.log(JSON.stringify(user, null, 2));
  await prisma.$disconnect();
}
main().catch(console.error);
