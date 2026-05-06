'use client'

import { useEffect, useState } from 'react'
import { AppLayout, PageHeader, StatusBadge, EmptyState, DataCard } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  DollarSign,
  Plus,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Settings,
  Globe,
  Wallet,
  PieChart,
} from 'lucide-react'
import { formatDate } from '@/lib/helpers'
import { useAuthStore, useCurrencyStore, CURRENCIES, type CurrencyCode } from '@/store'
import { useCurrency } from '@/hooks'

interface Transaction {
  id: string
  type: string
  amount: number
  description: string | null
  paymentMethod: string
  date: string
  notes: string | null
  status: string
  category: { id: string; name: string; type: string } | null
  fund: { id: string; name: string } | null
}

interface Fund {
  id: string
  name: string
  type: string
  description: string | null
  balance: number
  totalIncome: number
  totalExpense: number
  goalAmount: number | null
  isDefault: boolean
  isActive: boolean
}

interface Budget {
  id: string
  year: number
  fundId: string
  fund: { id: string; name: string }
  categoryId: string | null
  category: { id: string; name: string } | null
  amount: number
  actual: number
  variance: number
  percentUsed: number
}

interface Category {
  id: string
  name: string
  type: string
  description?: string | null
  _count: { transactions: number }
}

interface Summary {
  totalIncome: number
  totalExpenses: number
  netIncome: number
  incomeCount: number
  expenseCount: number
}

export default function FinancePage() {
  const { user } = useAuthStore()
  const { currency, setCurrency, formatCurrency, currencyInfo } = useCurrency()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [activeTab, setActiveTab] = useState('transactions')
  const [isTransactionDialogOpen, setIsTransactionDialogOpen] = useState(false)
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)
  const [showCurrencySelector, setShowCurrencySelector] = useState(false)
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 })

  const [transactionForm, setTransactionForm] = useState({
    type: 'INCOME',
    amount: '',
    categoryId: '',
    fundId: '',
    description: '',
    paymentMethod: 'CASH',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  })

  const [funds, setFunds] = useState<Fund[]>([])
  const [fundForm, setFundForm] = useState({
    name: '',
    type: 'UNRESTRICTED',
    description: '',
    goalAmount: '',
    isDefault: false,
  })

  const [budgets, setBudgets] = useState<Budget[]>([])
  const [budgetForm, setBudgetForm] = useState({
    year: new Date().getFullYear().toString(),
    fundId: '',
    categoryId: '',
    amount: '',
    period: 'ANNUAL',
  })
  const [isBudgetDialogOpen, setIsBudgetDialogOpen] = useState(false)

  const [pendingTransactions, setPendingTransactions] = useState<Transaction[]>([])

  const [categoryForm, setCategoryForm] = useState({
    name: '',
    type: 'INCOME',
    description: '',
  })

  useEffect(() => {
    fetchData()
    if (activeTab === 'budgets') fetchBudgets()
    if (activeTab === 'approvals') fetchPendingApprovals()
  }, [typeFilter, categoryFilter, pagination.page, pagination.limit, activeTab])

  const fetchData = async () => {
    try {
      const params = new URLSearchParams()
      if (typeFilter !== 'all') params.set('type', typeFilter)
      if (categoryFilter !== 'all') params.set('categoryId', categoryFilter)
      params.set('page', pagination.page.toString())
      params.set('limit', pagination.limit.toString())

      const [transactionsRes, categoriesRes, summaryRes, fundsRes] = await Promise.all([
        fetch(`/api/finance/transactions?${params.toString()}`),
        fetch('/api/finance/categories'),
        fetch('/api/finance/summary'),
        fetch('/api/finance/funds'),
      ])

      const [transData, catData, sumData, fundsData] = await Promise.all([
        transactionsRes.json(),
        categoriesRes.json(),
        summaryRes.json(),
        fundsRes.json(),
      ])

      if (transData.success) {
        setTransactions(transData.transactions)
        if (transData.pagination) {
          setPagination(prev => ({ 
            ...prev, 
            total: transData.pagination.total, 
            totalPages: transData.pagination.totalPages 
          }))
        }
      }
      if (catData.success) setCategories(catData.categories)
      if (sumData.success) setSummary(sumData.summary)
      if (fundsData.success) setFunds(fundsData.funds)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchBudgets = async () => {
    try {
      const response = await fetch(`/api/finance/budgets?year=${new Date().getFullYear()}`)
      const data = await response.json()
      if (data.success) {
        setBudgets(data.budgets)
      }
    } catch (error) {
      console.error('Failed to fetch budgets:', error)
    }
  }

  const fetchPendingApprovals = async () => {
    try {
      const response = await fetch('/api/finance/transactions?status=PENDING_APPROVAL&limit=100')
      const data = await response.json()
      if (data.success) {
        setPendingTransactions(data.transactions)
      }
    } catch (error) {
      console.error('Failed to fetch pending:', error)
    }
  }

  const handleTransactionSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/finance/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...transactionForm,
          amount: parseFloat(transactionForm.amount),
          recordedById: user?.id,
        }),
      })
      
      const data = await response.json()
      if (data.success) {
        setIsTransactionDialogOpen(false)
        setTransactionForm({
          type: 'INCOME',
          amount: '',
          categoryId: '',
          fundId: '',
          description: '',
          paymentMethod: 'CASH',
          date: new Date().toISOString().split('T')[0],
          notes: '',
        })
        fetchData()
      }
    } catch (error) {
      console.error('Failed to create transaction:', error)
    }
  }

  const handleBudgetSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/finance/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...budgetForm,
          amount: parseFloat(budgetForm.amount),
        }),
      })
      const data = await response.json()
      if (data.success) {
        setIsBudgetDialogOpen(false)
        setBudgetForm({
          year: new Date().getFullYear().toString(),
          fundId: '',
          categoryId: '',
          amount: '',
          period: 'ANNUAL',
        })
        fetchBudgets()
      }
    } catch (error) {
      console.error('Failed to create budget:', error)
    }
  }

  const handleApprove = async (id: string, approved: boolean) => {
    try {
      const response = await fetch(`/api/finance/transactions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: approved ? 'APPROVED' : 'REJECTED',
          approvedById: user?.id,
          approvedAt: new Date().toISOString(),
        }),
      })
      const data = await response.json()
      if (data.success) {
        fetchPendingApprovals()
        fetchData()
      }
    } catch (error) {
      console.error('Failed to approve/reject:', error)
    }
  }

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/finance/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryForm),
      })
      
      const data = await response.json()
      if (data.success) {
        setIsCategoryDialogOpen(false)
        setCategoryForm({
          name: '',
          type: 'INCOME',
          description: '',
        })
        fetchData()
      }
    } catch (error) {
      console.error('Failed to create category:', error)
    }
  }

  const incomeCategories = categories.filter(c => c.type === 'INCOME')
  const expenseCategories = categories.filter(c => c.type === 'EXPENSE')

  const filteredCategories = transactionForm.type === 'INCOME' ? incomeCategories : expenseCategories

  return (
    <AppLayout>
      <PageHeader title="Finance" description="Track church finances and contributions">
        <div className="flex gap-2 flex-wrap">
          {/* Quick Currency Selector */}
          <div className="flex items-center gap-2 mr-2">
            <Select value={currency} onValueChange={(value) => setCurrency(value as CurrencyCode)}>
              <SelectTrigger className="w-[130px]">
                <Globe className="h-4 w-4 mr-2" />
                <span>{currencyInfo.symbol} {currency}</span>
              </SelectTrigger>
              <SelectContent>
                {Object.values(CURRENCIES).map((curr) => (
                  <SelectItem key={curr.code} value={curr.code}>
                    <span className="flex items-center gap-2">
                      <span>{curr.symbol}</span>
                      <span>{curr.code}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => setIsTransactionDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Transaction
          </Button>
          <Button variant="outline" onClick={() => setIsCategoryDialogOpen(true)}>
            <Settings className="h-4 w-4 mr-2" />
            Add Category
          </Button>
        </div>
      </PageHeader>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <DataCard
          title="Total Income"
          value={formatCurrency(summary?.totalIncome || 0)}
          icon={TrendingUp}
          description={`${summary?.incomeCount || 0} transactions`}
        />
        <DataCard
          title="Total Expenses"
          value={formatCurrency(summary?.totalExpenses || 0)}
          icon={TrendingDown}
          description={`${summary?.expenseCount || 0} transactions`}
        />
        <DataCard
          title="Net Income"
          value={formatCurrency(summary?.netIncome || 0)}
          icon={DollarSign}
          description={summary?.netIncome && summary.netIncome >= 0 ? 'Surplus' : 'Deficit'}
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="funds">Funds</TabsTrigger>
          <TabsTrigger value="budgets">Budgets</TabsTrigger>
          <TabsTrigger value="approvals">Approvals</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions">
          {/* Filters */}
          <Card className="mb-4">
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="INCOME">Income</SelectItem>
                    <SelectItem value="EXPENSE">Expense</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Transactions Table */}
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : transactions.length === 0 ? (
                <EmptyState
                  icon={DollarSign}
                  title="No transactions found"
                  description="Add your first transaction to start tracking finances"
                  action={
                    <Button onClick={() => setIsTransactionDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Transaction
                    </Button>
                  }
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="hidden md:table-cell">Category</TableHead>
                      <TableHead className="hidden lg:table-cell">Method</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell>
                          <p className="text-sm">{formatDate(transaction.date, 'MMM d, yyyy')}</p>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">{transaction.description || transaction.category?.name || 'Transaction'}</p>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <StatusBadge status={transaction.category?.type || 'INCOME'} type="transaction" />
                          <p className="text-sm mt-1">{transaction.category?.name || '-'}</p>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <p className="text-sm">{transaction.paymentMethod.replace(/_/g, ' ')}</p>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={`font-bold flex items-center justify-end gap-1 ${transaction.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                            {transaction.type === 'INCOME' ? (
                              <ArrowUpRight className="h-4 w-4" />
                            ) : (
                              <ArrowDownRight className="h-4 w-4" />
                            )}
                            {formatCurrency(transaction.amount)}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>

            {pagination.totalPages > 0 && (
              <div className="flex items-center justify-between py-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Show</span>
                  <Select
                    value={pagination.limit.toString()}
                    onValueChange={(value) => setPagination({ ...pagination, page: 1, limit: parseInt(value) })}
                  >
                    <SelectTrigger className="w-[70px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-sm text-muted-foreground">per page</span>
                </div>
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      {pagination.page > 1 ? (
                        <PaginationPrevious onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })} />
                      ) : (
                        <PaginationPrevious className="opacity-50 pointer-events-none" />
                      )}
                    </PaginationItem>
                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => (
                      <PaginationItem key={i + 1}>
                        <PaginationLink isActive={pagination.page === i + 1} onClick={() => setPagination({ ...pagination, page: i + 1 })}>
                          {i + 1}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      {pagination.page < pagination.totalPages ? (
                        <PaginationNext onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })} />
                      ) : (
                        <PaginationNext className="opacity-50 pointer-events-none" />
                      )}
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="funds">
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Total Funds</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{funds.length}</p>
                <p className="text-sm text-muted-foreground">Active funds</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Unrestricted</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  {formatCurrency(funds.filter(f => f.type === 'UNRESTRICTED').reduce((sum, f) => sum + f.balance, 0))}
                </p>
                <p className="text-sm text-muted-foreground">Available</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Designated</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  {formatCurrency(funds.filter(f => f.type !== 'UNRESTRICTED').reduce((sum, f) => sum + f.balance, 0))}
                </p>
                <p className="text-sm text-muted-foreground">Restricted</p>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Fund List</h2>
            <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Fund
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Fund</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Fund Name</Label>
                    <Input
                      value={fundForm.name}
                      onChange={(e) => setFundForm({ ...fundForm, name: e.target.value })}
                      placeholder="e.g., Building Fund, Missions"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select
                      value={fundForm.type}
                      onValueChange={(value) => setFundForm({ ...fundForm, type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UNRESTRICTED">Unrestricted</SelectItem>
                        <SelectItem value="DESIGNATED">Designated</SelectItem>
                        <SelectItem value="RESTRICTED">Restricted</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Goal Amount (Optional)</Label>
                    <Input
                      type="number"
                      value={fundForm.goalAmount}
                      onChange={(e) => setFundForm({ ...fundForm, goalAmount: e.target.value })}
                      placeholder="For designated funds"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={fundForm.description}
                      onChange={(e) => setFundForm({ ...fundForm, description: e.target.value })}
                      placeholder="Fund description..."
                    />
                  </div>
                  <Button
                    onClick={async () => {
                      try {
                        const response = await fetch('/api/finance/funds', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify(fundForm),
                        })
                        const data = await response.json()
                        if (data.success) {
                          setIsCategoryDialogOpen(false)
                          setFundForm({ name: '', type: 'UNRESTRICTED', description: '', goalAmount: '', isDefault: false })
                          fetchData()
                        }
                      } catch (error) {
                        console.error('Failed to create fund:', error)
                      }
                    }}
                    className="w-full"
                  >
                    Create Fund
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {funds.map((fund) => (
              <Card key={fund.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{fund.name}</span>
                    <Badge variant={fund.type === 'UNRESTRICTED' ? 'default' : 'secondary'}>
                      {fund.type}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Balance</span>
                      <span className="font-medium">{formatCurrency(fund.balance)}</span>
                    </div>
                    {fund.goalAmount && (
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Goal</span>
                        <span className="font-medium">{formatCurrency(fund.goalAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Income</span>
                      <span className="text-green-600">+{formatCurrency(fund.totalIncome)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Expenses</span>
                      <span className="text-red-600">-{formatCurrency(fund.totalExpense)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {funds.length === 0 && (
              <div className="col-span-2 text-center py-8 text-muted-foreground">
                No funds created yet. Click "Add Fund" to create your first fund.
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="budgets">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{new Date().getFullYear()} Annual Budget</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Set budget targets for each fund. Track variance throughout the year.
              </p>
              <Dialog open={isBudgetDialogOpen} onOpenChange={setIsBudgetDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Set Budget
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Budget</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleBudgetSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Year</Label>
                      <Input
                        type="number"
                        value={budgetForm.year}
                        onChange={(e) => setBudgetForm({ ...budgetForm, year: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Fund</Label>
                      <Select
                        value={budgetForm.fundId}
                        onValueChange={(value) => setBudgetForm({ ...budgetForm, fundId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select fund" />
                        </SelectTrigger>
                        <SelectContent>
                          {funds.filter(f => f.isActive).map((fund) => (
                            <SelectItem key={fund.id} value={fund.id}>
                              {fund.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Budget Amount</Label>
                      <Input
                        type="number"
                        value={budgetForm.amount}
                        onChange={(e) => setBudgetForm({ ...budgetForm, amount: e.target.value })}
                        placeholder="0.00"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Period</Label>
                      <Select
                        value={budgetForm.period}
                        onValueChange={(value) => setBudgetForm({ ...budgetForm, period: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ANNUAL">Annual</SelectItem>
                          <SelectItem value="QUARTERLY">Quarterly</SelectItem>
                          <SelectItem value="MONTHLY">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit" className="w-full">
                      Create Budget
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          {budgets.length > 0 ? (
            <div className="space-y-4">
              {budgets.map((budget) => (
                <Card key={budget.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between text-lg">
                      {budget.fund.name}
                      <Badge variant={budget.percentUsed > 100 ? 'destructive' : budget.percentUsed > 80 ? 'secondary' : 'default'}>
                        {budget.percentUsed.toFixed(0)}%
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Budgeted</span>
                        <span className="font-medium">{formatCurrency(budget.amount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Actual</span>
                        <span className="font-medium">{formatCurrency(budget.actual)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Variance</span>
                        <span className={budget.variance >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {budget.variance >= 0 ? '+' : ''}{formatCurrency(budget.variance)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No budgets set for {new Date().getFullYear()}. Click "Set Budget" to create one.
            </div>
          )}
        </TabsContent>

        <TabsContent value="approvals">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Pending Approvals ({pendingTransactions.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Transactions awaiting approval. Approve to post to ledger or reject.
              </p>
            </CardContent>
          </Card>

          {pendingTransactions.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Fund</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingTransactions.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell>{formatDate(tx.date)}</TableCell>
                      <TableCell>
                        <Badge variant={tx.type === 'INCOME' ? 'default' : 'destructive'}>
                          {tx.type}
                        </Badge>
                      </TableCell>
                      <TableCell>{tx.description || '-'}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(tx.amount)}</TableCell>
                      <TableCell>{tx.fund?.name || 'General'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleApprove(tx.id, false)}
                          >
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleApprove(tx.id, true)}
                          >
                            Approve
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No pending transactions requiring approval.
            </div>
          )}
        </TabsContent>

        <TabsContent value="categories">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Income Categories</CardTitle>
              </CardHeader>
              <CardContent>
                {incomeCategories.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No income categories. Click &quot;Add Category&quot; to create one.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {incomeCategories.map((category) => (
                      <div key={category.id} className="flex items-center justify-between p-3 rounded-lg border">
                        <div>
                          <p className="font-medium">{category.name}</p>
                          <Badge variant="secondary">{category._count.transactions} transactions</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Expense Categories</CardTitle>
              </CardHeader>
              <CardContent>
                {expenseCategories.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No expense categories. Click &quot;Add Category&quot; to create one.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {expenseCategories.map((category) => (
                      <div key={category.id} className="flex items-center justify-between p-3 rounded-lg border">
                        <div>
                          <p className="font-medium">{category.name}</p>
                          <Badge variant="secondary">{category._count.transactions} transactions</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Transaction Dialog */}
      <Dialog open={isTransactionDialogOpen} onOpenChange={setIsTransactionDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Transaction</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleTransactionSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={transactionForm.type}
                  onValueChange={(value) => setTransactionForm({ ...transactionForm, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INCOME">Income</SelectItem>
                    <SelectItem value="EXPENSE">Expense</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Amount *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={transactionForm.amount}
                  onChange={(e) => setTransactionForm({ ...transactionForm, amount: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={transactionForm.categoryId}
                  onValueChange={(value) => setTransactionForm({ ...transactionForm, categoryId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredCategories.length === 0 ? (
                      <div className="px-2 py-1.5 text-sm text-muted-foreground">
                        No categories. Create some first.
                      </div>
                    ) : (
                      filteredCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <div className="space-y-2">
                  <Label>Fund (Optional)</Label>
                  <Select
                    value={transactionForm.fundId}
                    onValueChange={(value) => setTransactionForm({ ...transactionForm, fundId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select fund" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No Fund / General</SelectItem>
                      {funds.filter(f => f.isActive).map((fund) => (
                        <SelectItem key={fund.id} value={fund.id}>
                          {fund.name} {fund.type !== 'UNRESTRICTED' && `(${fund.type})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Payment Method</Label>
                <Select
                  value={transactionForm.paymentMethod}
                  onValueChange={(value) => setTransactionForm({ ...transactionForm, paymentMethod: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CASH">Cash</SelectItem>
                    <SelectItem value="CHECK">Check</SelectItem>
                    <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                    <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                    <SelectItem value="CARD">Card</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
              <Input
                value={transactionForm.description}
                onChange={(e) => setTransactionForm({ ...transactionForm, description: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={transactionForm.date}
                onChange={(e) => setTransactionForm({ ...transactionForm, date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={transactionForm.notes}
                onChange={(e) => setTransactionForm({ ...transactionForm, notes: e.target.value })}
                rows={2}
              />
            </div>
            <Button type="submit" className="w-full">
              Add Transaction
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Category Dialog */}
      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Category</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCategorySubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                placeholder="e.g., Tithe, Offering"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select
                value={categoryForm.type}
                onValueChange={(value) => setCategoryForm({ ...categoryForm, type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INCOME">Income</SelectItem>
                  <SelectItem value="EXPENSE">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                value={categoryForm.description}
                onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                placeholder="Optional description"
              />
            </div>
            <Button type="submit" className="w-full">
              Add Category
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  )
}
