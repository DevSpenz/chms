import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const year = searchParams.get('year') || new Date().getFullYear().toString()
    const month = searchParams.get('month')
    const fundId = searchParams.get('fundId')

    let dateFilter = {}
    if (month) {
      const start = new Date(`${year}-${month}-01`)
      const end = new Date(`${year}-${month}-31`)
      dateFilter = { date: { gte: start, lte: end } }
    } else {
      const start = new Date(`${year}-01-01`)
      const end = new Date(`${year}-12-31`)
      dateFilter = { date: { gte: start, lte: end } }
    }

    const where: Record<string, unknown> = { ...dateFilter, status: 'POSTED' }
    if (fundId && fundId !== 'all') where.fundId = fundId

    // Income by category
    const incomeByCategory = await db.transaction.groupBy({
      by: ['categoryId'],
      where: { ...where, type: 'INCOME' },
      _sum: { amount: true },
      _count: true,
    })

    // Expense by category
    const expenseByCategory = await db.transaction.groupBy({
      by: ['categoryId'],
      where: { ...where, type: 'EXPENSE' },
      _sum: { amount: true },
      _count: true,
    })

    // Get category names
    const categoryIds = [...incomeByCategory, ...expenseByCategory]
      .filter(c => c.categoryId)
      .map(c => c.categoryId as string)
    
    const categories = await db.transactionCategory.findMany({
      where: { id: { in: [...new Set(categoryIds)] } },
      select: { id: true, name: true, type: true }
    })
    const categoryMap = Object.fromEntries(categories.map(c => [c.id, { name: c.name, type: c.type }]))

    const formatCategory = (items: typeof incomeByCategory) => items.map(item => ({
      categoryId: item.categoryId,
      categoryName: item.categoryId ? categoryMap[item.categoryId]?.name || 'Uncategorized' : 'Uncategorized',
      amount: item._sum.amount || 0,
      count: item._count
    }))

    // Calculate totals
    const totalIncome = incomeByCategory.reduce((sum, c) => sum + (c._sum.amount || 0), 0)
    const totalExpense = expenseByCategory.reduce((sum, c) => sum + (c._sum.amount || 0), 0)
    const netIncome = totalIncome - totalExpense

    // Get transactions for detail
    const transactions = await db.transaction.findMany({
      where,
      include: {
        category: { select: { name: true, type: true } },
        fund: { select: { name: true } },
        member: { select: { name: true } },
        recordedBy: { select: { name: true } }
      },
      orderBy: { date: 'desc' },
      take: 100
    })

    return NextResponse.json({
      success: true,
      period: { year, month, fundId },
      summary: {
        totalIncome,
        totalExpense,
        netIncome,
        incomeCount: incomeByCategory.reduce((sum, c) => sum + c._count, 0),
        expenseCount: expenseByCategory.reduce((sum, c) => sum + c._count, 0),
      },
      incomeByCategory: formatCategory(incomeByCategory),
      expenseByCategory: formatCategory(expenseByCategory),
      transactions: transactions.map(t => ({
        id: t.id,
        date: t.date,
        type: t.type,
        amount: t.amount,
        category: t.category?.name,
        fund: t.fund?.name,
        member: t.member?.name,
        description: t.description,
        paymentMethod: t.paymentMethod
      }))
    })
  } catch (error) {
    console.error('Get income statement error:', error)
    return NextResponse.json({ error: 'Failed to generate income statement' }, { status: 500 })
  }
}