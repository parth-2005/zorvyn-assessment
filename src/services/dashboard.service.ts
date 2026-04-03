import prisma from '../config/database';

/**
 * Get financial summary: total income, total expenses, net balance.
 */
export const getSummary = async () => {
  const [incomeResult, expenseResult] = await Promise.all([
    prisma.financialRecord.aggregate({
      _sum: { amount: true },
      _count: true,
      where: { type: 'INCOME', isDeleted: false },
    }),
    prisma.financialRecord.aggregate({
      _sum: { amount: true },
      _count: true,
      where: { type: 'EXPENSE', isDeleted: false },
    }),
  ]);

  const totalIncome = incomeResult._sum.amount || 0;
  const totalExpenses = expenseResult._sum.amount || 0;
  const netBalance = totalIncome - totalExpenses;

  return {
    totalIncome,
    totalExpenses,
    netBalance,
    totalIncomeCount: incomeResult._count,
    totalExpenseCount: expenseResult._count,
    totalRecords: incomeResult._count + expenseResult._count,
  };
};

/**
 * Get category-wise breakdown of income and expenses.
 */
export const getCategoryBreakdown = async () => {
  const categories = await prisma.financialRecord.groupBy({
    by: ['category', 'type'],
    _sum: { amount: true },
    _count: true,
    where: { isDeleted: false },
    orderBy: { _sum: { amount: 'desc' } },
  });

  // Format data into a more readable structure
  const breakdown = categories.map((cat) => ({
    category: cat.category,
    type: cat.type,
    totalAmount: cat._sum.amount || 0,
    count: cat._count,
  }));

  return breakdown;
};

/**
 * Get monthly trends for income and expenses.
 * Returns data for the last 12 months.
 */
export const getTrends = async () => {
  // Get all non-deleted records from the last 12 months
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

  const records = await prisma.financialRecord.findMany({
    where: {
      isDeleted: false,
      date: { gte: twelveMonthsAgo },
    },
    select: {
      amount: true,
      type: true,
      date: true,
    },
    orderBy: { date: 'asc' },
  });

  // Group by month
  const monthlyData: Record<string, { income: number; expense: number }> = {};

  records.forEach((record) => {
    const monthKey = `${record.date.getFullYear()}-${String(record.date.getMonth() + 1).padStart(2, '0')}`;

    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = { income: 0, expense: 0 };
    }

    if (record.type === 'INCOME') {
      monthlyData[monthKey].income += record.amount;
    } else {
      monthlyData[monthKey].expense += record.amount;
    }
  });

  // Convert to array sorted by month
  const trends = Object.entries(monthlyData)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      income: data.income,
      expense: data.expense,
      net: data.income - data.expense,
    }));

  return trends;
};

/**
 * Get the most recent transactions.
 */
export const getRecentTransactions = async (limit: number = 10) => {
  const records = await prisma.financialRecord.findMany({
    where: { isDeleted: false },
    take: limit,
    orderBy: { date: 'desc' },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  return records;
};
