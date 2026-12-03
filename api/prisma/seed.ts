import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const accounts = [
    { name: 'Mkulima Admin', email: 'admin@mkulimaconnect.local', password: 'Admin123!', role: UserRole.ADMIN, location: 'Murang’a' },
    { name: 'Demo Farmer', email: 'farmer@mkulimaconnect.local', password: 'Farmer123!', role: UserRole.FARMER, location: 'Kangema, Murang’a' },
    { name: 'Demo Buyer', email: 'buyer@mkulimaconnect.local', password: 'Buyer123!', role: UserRole.BUYER, location: 'Murang’a Town' }
  ];

  const users: Record<string, string> = {};
  for (const account of accounts) {
    const passwordHash = await bcrypt.hash(account.password, 12);
    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: {},
      create: { name: account.name, email: account.email, passwordHash, role: account.role, location: account.location }
    });
    users[account.role] = user.id;
  }

  const farmerId = users[UserRole.FARMER];
  const samples = [
    { name: 'Fresh Tomatoes', category: 'Vegetables', description: 'Freshly harvested tomatoes.', price: 85, quantity: 120, unit: 'kg', location: 'Kangema, Murang’a' },
    { name: 'Dry Maize', category: 'Cereals', description: 'Clean, dry maize grains.', price: 65, quantity: 300, unit: 'kg', location: 'Kangema, Murang’a' },
    { name: 'Irish Potatoes', category: 'Tubers', description: 'Good quality Irish potatoes.', price: 55, quantity: 200, unit: 'kg', location: 'Kangema, Murang’a' }
  ];
  for (const item of samples) {
    const existing = await prisma.product.findFirst({ where: { farmerId, name: item.name } });
    if (!existing) await prisma.product.create({ data: { ...item, price: item.price, quantity: item.quantity, farmerId } });
  }

  const priceRows = [
    { crop: 'Tomatoes', market: 'Maragua Market', county: 'Murang’a', price: 90 },
    { crop: 'Maize', market: 'Murang’a Market', county: 'Murang’a', price: 68 },
    { crop: 'Potatoes', market: 'Kangema Market', county: 'Murang’a', price: 58 }
  ];
  for (const row of priceRows) {
    await prisma.marketPrice.create({ data: { ...row, unit: 'kg' } });
  }
  console.log('Seed completed.');
}

main().finally(() => prisma.$disconnect());
