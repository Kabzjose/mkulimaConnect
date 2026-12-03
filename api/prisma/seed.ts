import { OrderStatus, PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const accounts = [
    { name: 'Mkulima Admin', email: 'admin@mkulimaconnect.local', password: 'Admin123!', role: UserRole.ADMIN, location: 'Murang’a' },
    { name: 'Demo Farmer', email: 'farmer@mkulimaconnect.local', password: 'Farmer123!', role: UserRole.FARMER, location: 'Kangema, Murang’a' },
    { name: 'Wanjiku Mwangi', email: 'wanjiku@mkulimaconnect.local', password: 'Farmer123!', role: UserRole.FARMER, location: 'Naivasha, Nakuru' },
    { name: 'Kiprop Mutai', email: 'kiprop@mkulimaconnect.local', password: 'Farmer123!', role: UserRole.FARMER, location: 'Moiben, Uasin Gishu' },
    { name: 'Demo Buyer', email: 'buyer@mkulimaconnect.local', password: 'Buyer123!', role: UserRole.BUYER, location: 'Murang’a Town' },
  ];

  const usersByEmail: Record<string, string> = {};
  for (const account of accounts) {
    const passwordHash = await bcrypt.hash(account.password, 12);
    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: {},
      create: {
        name: account.name,
        email: account.email,
        passwordHash,
        role: account.role,
        location: account.location,
      },
    });
    usersByEmail[account.email] = user.id;
  }

  const demoFarmerId = usersByEmail['farmer@mkulimaconnect.local'];
  const wanjikuId = usersByEmail['wanjiku@mkulimaconnect.local'];
  const kipropId = usersByEmail['kiprop@mkulimaconnect.local'];
  const demoBuyerId = usersByEmail['buyer@mkulimaconnect.local'];

  const samples = [
    {
      farmerId: demoFarmerId,
      name: 'Fresh Tomatoes',
      category: 'Vegetables',
      description: 'Vine-ripened Roma tomatoes harvested at dawn and packed in ventilated crates.',
      price: 85,
      quantity: 120,
      unit: 'kg',
      location: 'Kangema, Murang’a',
      imageUrl: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=900&q=80',
    },
    {
      farmerId: demoFarmerId,
      name: 'Dry Maize',
      category: 'Cereals',
      description: 'Clean, well-dried white maize grains tested for low moisture and sorted.',
      price: 65,
      quantity: 300,
      unit: 'kg',
      location: 'Kangema, Murang’a',
      imageUrl: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=900&q=80',
    },
    {
      farmerId: demoFarmerId,
      name: 'Irish Potatoes',
      category: 'Tubers',
      description: 'Firm, clean Shangi Irish potatoes ideal for retail and hospitality kitchens.',
      price: 55,
      quantity: 200,
      unit: 'kg',
      location: 'Kangema, Murang’a',
      imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=900&q=80',
    },
    {
      farmerId: demoFarmerId,
      name: 'Hass Avocados',
      category: 'Fruits',
      description: 'Export-grade Murang’a Hass avocados picked at peak oil content.',
      price: 140,
      quantity: 18,
      unit: 'crate',
      location: 'Maragua, Murang’a',
      imageUrl: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=900&q=80',
    },
    {
      farmerId: wanjikuId,
      name: 'Sukuma Wiki (Kales)',
      category: 'Vegetables',
      description: 'Crisp organic collard greens harvested fresh every morning in Naivasha.',
      price: 45,
      quantity: 150,
      unit: 'kg',
      location: 'Naivasha, Nakuru',
      imageUrl: 'https://images.unsplash.com/photo-1524179091875-bf99a9a6af57?w=900&q=80',
    },
    {
      farmerId: wanjikuId,
      name: 'Red Bulb Onions',
      category: 'Vegetables',
      description: 'Cured medium-to-large red onions with long shelf life for bulk buyers.',
      price: 95,
      quantity: 240,
      unit: 'kg',
      location: 'Naivasha, Nakuru',
      imageUrl: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=900&q=80',
    },
    {
      farmerId: wanjikuId,
      name: 'Ripe Passion Fruits',
      category: 'Fruits',
      description: 'Aromatic purple passion fruits ideal for fresh juice processors and grocers.',
      price: 160,
      quantity: 85,
      unit: 'kg',
      location: 'Gilgil, Nakuru',
      imageUrl: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=900&q=80',
    },
    {
      farmerId: wanjikuId,
      name: 'Sweet Potatoes',
      category: 'Tubers',
      description: 'Naturally sweet red-skinned tubers freshly dug and washed.',
      price: 60,
      quantity: 140,
      unit: 'kg',
      location: 'Naivasha, Nakuru',
      imageUrl: 'https://images.unsplash.com/photo-1596097635121-14b63b7a0c19?w=900&q=80',
    },
    {
      farmerId: kipropId,
      name: 'Rosecoco Beans',
      category: 'Cereals',
      description: 'Clean, hand-sorted Rosecoco dry beans ready for wholesale or retail.',
      price: 135,
      quantity: 220,
      unit: 'kg',
      location: 'Moiben, Uasin Gishu',
      imageUrl: 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?w=900&q=80',
    },
    {
      farmerId: kipropId,
      name: 'Green Maize (Fresh Cobs)',
      category: 'Cereals',
      description: 'Tender sweet highland green maize harvested daily in 90kg bags.',
      price: 2800,
      quantity: 16,
      unit: 'bag',
      location: 'Eldoret, Uasin Gishu',
      imageUrl: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=900&q=80',
    },
    {
      farmerId: kipropId,
      name: 'Fresh Carrots',
      category: 'Vegetables',
      description: 'Bright orange highland carrots washed and graded in 50kg sacks.',
      price: 70,
      quantity: 190,
      unit: 'kg',
      location: 'Turbo, Uasin Gishu',
      imageUrl: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=900&q=80',
    },
    {
      farmerId: demoFarmerId,
      name: 'Apple Mangoes',
      category: 'Fruits',
      description: 'Juicy fibre-free mangoes picked ripe from smallholder orchards.',
      price: 110,
      quantity: 95,
      unit: 'kg',
      location: 'Kandara, Murang’a',
      imageUrl: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=900&q=80',
    },
  ];

  let firstProductId: string | null = null;
  for (const item of samples) {
    const existing = await prisma.product.findFirst({
      where: { farmerId: item.farmerId, name: item.name },
    });
    const product = existing
      ? await prisma.product.update({
          where: { id: existing.id },
          data: { imageUrl: existing.imageUrl ?? item.imageUrl },
        })
      : await prisma.product.create({
          data: {
            farmerId: item.farmerId,
            name: item.name,
            category: item.category,
            description: item.description,
            price: item.price,
            quantity: item.quantity,
            unit: item.unit,
            location: item.location,
            imageUrl: item.imageUrl,
          },
        });
    if (!firstProductId && item.farmerId === demoFarmerId) {
      firstProductId = product.id;
    }
  }

  const priceRows = [
    { crop: 'Tomatoes', market: 'Maragua Market', county: 'Murang’a', price: 90, unit: 'kg' },
    { crop: 'Tomatoes', market: 'Wakulima Market', county: 'Nairobi', price: 105, unit: 'kg' },
    { crop: 'Maize', market: 'Murang’a Market', county: 'Murang’a', price: 68, unit: 'kg' },
    { crop: 'Maize', market: 'Eldoret Market', county: 'Uasin Gishu', price: 60, unit: 'kg' },
    { crop: 'Potatoes', market: 'Kangema Market', county: 'Murang’a', price: 58, unit: 'kg' },
    { crop: 'Potatoes', market: 'Molo Market', county: 'Nakuru', price: 52, unit: 'kg' },
    { crop: 'Red Onions', market: 'Naivasha Market', county: 'Nakuru', price: 102, unit: 'kg' },
    { crop: 'Rosecoco Beans', market: 'Gikomba Market', county: 'Nairobi', price: 148, unit: 'kg' },
    { crop: 'Hass Avocados', market: 'Limuru Market', county: 'Kiambu', price: 155, unit: 'kg' },
  ];

  for (const row of priceRows) {
    const existing = await prisma.marketPrice.findFirst({
      where: { crop: row.crop, market: row.market, county: row.county },
    });
    if (!existing) {
      await prisma.marketPrice.create({ data: row });
    }
  }

  // Seed sample order & verified review for Demo Buyer -> Demo Farmer if none exist yet.
  if (firstProductId && demoBuyerId) {
    const existingOrder = await prisma.order.findFirst({ where: { buyerId: demoBuyerId } });
    if (!existingOrder) {
      await prisma.order.create({
        data: {
          buyerId: demoBuyerId,
          farmerId: demoFarmerId,
          productId: firstProductId,
          quantity: 15,
          unitPrice: 85,
          totalPrice: 1275,
          status: OrderStatus.COMPLETED,
        },
      });
    }

    await prisma.review.upsert({
      where: { buyerId_farmerId: { buyerId: demoBuyerId, farmerId: demoFarmerId } },
      update: {},
      create: {
        buyerId: demoBuyerId,
        farmerId: demoFarmerId,
        rating: 5,
        comment: 'Fresh, well-sorted tomatoes ready right on time for pickup.',
      },
    });
  }

  console.log('Seed completed.');
}

main().finally(() => prisma.$disconnect());
