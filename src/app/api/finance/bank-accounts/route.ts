import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/finance/bank-accounts - List all bank accounts
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const includeInactive = searchParams.get('includeInactive')

    const where: Record<string, unknown> = {}
    if (!includeInactive) {
      where.isActive = true
    }

    const accounts = await db.bankAccount.findMany({
      where,
      orderBy: { name: 'asc' },
    })

    // Get transaction data for each account
    const accountsWithData = await Promise.all(
      accounts.map(async (account) => {
        const [deposits, withdrawals] = await Promise.all([
          db.transaction.aggregate({
            where: { bankAccountId: account.id, type: 'INCOME' },
            _sum: { amount: true },
            _count: true,
          }),
          db.transaction.aggregate({
            where: { bankAccountId: account.id, type: 'EXPENSE' },
            _sum: { amount: true },
            _count: true,
          }),
        ])

        const totalDeposits = deposits._sum.amount || 0
        const totalWithdrawals = withdrawals._sum.amount || 0

        return {
          ...account,
          totalDeposits,
          totalWithdrawals,
          transactionCount: (deposits._count || 0) + (withdrawals._count || 0),
        }
      })
    )

    return NextResponse.json({ success: true, accounts: accountsWithData })
  } catch (error) {
    console.error('Get bank accounts error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch bank accounts' },
      { status: 500 }
    )
  }
}

// POST /api/finance/bank-accounts - Create bank account
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { name, accountType, bankName, accountNumber, routingNumber, balance } = data

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      )
    }

    const account = await db.bankAccount.create({
      data: {
        name,
        accountType: accountType || 'CHECKING',
        bankName,
        accountNumber,
        routingNumber,
        balance: balance ? parseFloat(balance) : 0,
      },
    })

    return NextResponse.json({ success: true, account })
  } catch (error) {
    console.error('Create bank account error:', error)
    return NextResponse.json(
      { error: 'Failed to create bank account' },
      { status: 500 }
    )
  }
}

// PUT /api/finance/bank-accounts - Update bank account
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json()
    const { id, name, accountType, bankName, accountNumber, routingNumber, isActive, balance } = data

    if (!id) {
      return NextResponse.json(
        { error: 'Account ID is required' },
        { status: 400 }
      )
    }

    const updateData: Record<string, unknown> = {}
    if (name) updateData.name = name
    if (accountType) updateData.accountType = accountType
    if (bankName) updateData.bankName = bankName
    if (accountNumber) updateData.accountNumber = accountNumber
    if (routingNumber) updateData.routingNumber = routingNumber
    if (isActive !== undefined) updateData.isActive = isActive
    if (balance) updateData.balance = parseFloat(balance)

    const account = await db.bankAccount.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({ success: true, account })
  } catch (error) {
    console.error('Update bank account error:', error)
    return NextResponse.json(
      { error: 'Failed to update bank account' },
      { status: 500 }
    )
  }
}

// DELETE /api/finance/bank-accounts - Delete bank account
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Account ID is required' },
        { status: 400 }
      )
    }

    await db.bankAccount.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete bank account error:', error)
    return NextResponse.json(
      { error: 'Failed to delete bank account' },
      { status: 500 }
    )
  }
}