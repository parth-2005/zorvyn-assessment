import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.financialRecord.deleteMany();
  await prisma.user.deleteMany();

  // Hash passwords
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('Admin@123', salt);
  const analystPassword = await bcrypt.hash('Analyst@123', salt);
  const viewerPassword = await bcrypt.hash('Viewer@123', salt);

  // Create test users (one per role)
  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@finance.com',
      password: adminPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  const analyst = await prisma.user.create({
    data: {
      name: 'Analyst User',
      email: 'analyst@finance.com',
      password: analystPassword,
      role: 'ANALYST',
      status: 'ACTIVE',
    },
  });

  const viewer = await prisma.user.create({
    data: {
      name: 'Viewer User',
      email: 'viewer@finance.com',
      password: viewerPassword,
      role: 'VIEWER',
      status: 'ACTIVE',
    },
  });

  console.log('✅ Users created:');
  console.log(`   Admin:   admin@finance.com / Admin@123`);
  console.log(`   Analyst: analyst@finance.com / Analyst@123`);
  console.log(`   Viewer:  viewer@finance.com / Viewer@123`);

  // Create sample financial records
  const records = [
    // Income records
    { amount: 75000, type: 'INCOME', category: 'Salary', date: new Date('2024-01-15'), notes: 'January salary', userId: admin.id },
    { amount: 75000, type: 'INCOME', category: 'Salary', date: new Date('2024-02-15'), notes: 'February salary', userId: admin.id },
    { amount: 75000, type: 'INCOME', category: 'Salary', date: new Date('2024-03-15'), notes: 'March salary', userId: admin.id },
    { amount: 15000, type: 'INCOME', category: 'Freelance', date: new Date('2024-01-20'), notes: 'Web development project', userId: admin.id },
    { amount: 5000, type: 'INCOME', category: 'Investments', date: new Date('2024-02-01'), notes: 'Dividend income', userId: admin.id },
    { amount: 3000, type: 'INCOME', category: 'Investments', date: new Date('2024-03-01'), notes: 'Interest income', userId: admin.id },

    // Expense records
    { amount: 25000, type: 'EXPENSE', category: 'Rent', date: new Date('2024-01-05'), notes: 'Monthly rent', userId: admin.id },
    { amount: 25000, type: 'EXPENSE', category: 'Rent', date: new Date('2024-02-05'), notes: 'Monthly rent', userId: admin.id },
    { amount: 25000, type: 'EXPENSE', category: 'Rent', date: new Date('2024-03-05'), notes: 'Monthly rent', userId: admin.id },
    { amount: 8000, type: 'EXPENSE', category: 'Groceries', date: new Date('2024-01-10'), notes: 'Monthly groceries', userId: admin.id },
    { amount: 7500, type: 'EXPENSE', category: 'Groceries', date: new Date('2024-02-10'), notes: 'Monthly groceries', userId: admin.id },
    { amount: 8500, type: 'EXPENSE', category: 'Groceries', date: new Date('2024-03-10'), notes: 'Monthly groceries', userId: admin.id },
    { amount: 3000, type: 'EXPENSE', category: 'Utilities', date: new Date('2024-01-08'), notes: 'Electricity + water', userId: admin.id },
    { amount: 2800, type: 'EXPENSE', category: 'Utilities', date: new Date('2024-02-08'), notes: 'Electricity + water', userId: admin.id },
    { amount: 12000, type: 'EXPENSE', category: 'Transportation', date: new Date('2024-01-12'), notes: 'Fuel and maintenance', userId: admin.id },
  ];

  for (const record of records) {
    await prisma.financialRecord.create({ data: record });
  }

  console.log(`✅ Created ${records.length} financial records`);
  console.log('🌱 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
