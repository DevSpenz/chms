'use client'

import { useEffect, useState, useCallback } from 'react'
import { AppLayout, PageHeader, DataCard } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { FileText, Download, TrendingUp, TrendingDown, DollarSign, PieChart, BarChart3 } from 'lucide-react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

interface ReportSummary {
  totalIncome: number
  totalExpenses: number
  netBalance: number
  totalAssets: number
  totalLiabilities: number
  netWorth: number
}

interface ReportData {
  success?: boolean
  error?: string
  data?: ReportSummary
  byFund?: Array<{ fundName: string; total: number }>
  lineItems?: Array<{ fundName: string; categoryName: string; budgeted: number; actual: number; variance: number; percentUsed: number }>
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

const formatCurrencyNum = (amount: number) => amount

export default function ReportsPage() {
  const [period, setPeriod] = useState('monthly')
  const [year, setYear] = useState(new Date().getFullYear())
  const [reportType, setReportType] = useState('summary')
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<ReportData>({})

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i)

  const fetchReport = async (type: string) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ type, period, year: year.toString() })
      const res = await fetch(`/api/reports?${params}`)
      const json = await res.json()
      setData(json)
    } catch (error) {
      console.error('Failed to fetch report:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReport(reportType)
  }, [period, year, reportType])

  const generatePDF = useCallback(() => {
    const doc = new jsPDF()
    const orgName = 'Church Organization'
    const reportDate = new Date().toLocaleDateString()

    if (reportType === 'summary' && data.data) {
      doc.setFontSize(18)
      doc.text('Financial Summary Report', 14, 20)
      doc.setFontSize(10)
      doc.text(`${orgName} - ${reportDate}`, 14, 28)
      doc.text(`Period: ${period} ${year}`, 14, 34)

      autoTable(doc, {
        startY: 42,
        head: [['Category', 'Amount']],
        body: [
          ['Total Income', formatCurrency(data.data.totalIncome)],
          ['Total Expenses', formatCurrency(data.data.totalExpenses)],
          ['Net Balance', formatCurrency(data.data.netBalance)],
          ['Total Assets', formatCurrency(data.data.totalAssets)],
          ['Total Liabilities', formatCurrency(data.data.totalLiabilities)],
          ['Net Worth', formatCurrency(data.data.netWorth)],
        ],
        theme: 'striped',
        headStyles: { fillColor: [66, 66, 66] },
      })
    } else if (reportType === 'income-statement' && data.byFund) {
      doc.setFontSize(18)
      doc.text('Income Statement (P&L)', 14, 20)
      doc.setFontSize(10)
      doc.text(`${orgName} - ${reportDate}`, 14, 28)
      doc.text(`Year: ${year}`, 14, 34)

      const body = data.byFund.map(item => [
        item.fundName,
        formatCurrency(item.total),
        `${((item.total / (data.data?.totalIncome || 1)) * 100).toFixed(1)}%`
      ])

      autoTable(doc, {
        startY: 42,
        head: [['Fund', 'Amount', '% of Total']],
        body,
        theme: 'striped',
        headStyles: { fillColor: [66, 66, 66] },
      })
    } else if (reportType === 'balance-sheet' && data.data) {
      doc.setFontSize(18)
      doc.text('Balance Sheet', 14, 20)
      doc.setFontSize(10)
      doc.text(`${orgName} - ${reportDate}`, 14, 28)
      doc.text(`Year: ${year}`, 14, 34)

      autoTable(doc, {
        startY: 42,
        head: [['Section', 'Amount']],
        body: [
          ['Assets', formatCurrency(data.data.totalAssets)],
          ['Liabilities', formatCurrency(data.data.totalLiabilities)],
          ['Net Worth', formatCurrency(data.data.netWorth)],
          ['Total Liabilities & Equity', formatCurrency(data.data.totalLiabilities + data.data.netWorth)],
        ],
        theme: 'striped',
        headStyles: { fillColor: [66, 66, 66] },
      })
    } else if (reportType === 'budget-variance' && data.lineItems) {
      doc.setFontSize(18)
      doc.text('Budget vs Actual Variance', 14, 20)
      doc.setFontSize(10)
      doc.text(`${orgName} - ${reportDate}`, 14, 28)
      doc.text(`Year: ${year}`, 14, 34)

      const body = data.lineItems.map(item => [
        item.fundName,
        item.categoryName,
        formatCurrency(item.budgeted),
        formatCurrency(item.actual),
        formatCurrency(item.variance)
      ])

      autoTable(doc, {
        startY: 42,
        head: [['Fund', 'Category', 'Budgeted', 'Actual', 'Variance']],
        body,
        theme: 'striped',
        headStyles: { fillColor: [66, 66, 66] },
      })
    } else if (reportType === 'cash-flow' && data.data) {
      doc.setFontSize(18)
      doc.text('Cash Flow Summary', 14, 20)
      doc.setFontSize(10)
      doc.text(`${orgName} - ${reportDate}`, 14, 28)
      doc.text(`Year: ${year}`, 14, 34)

      autoTable(doc, {
        startY: 42,
        head: [['Category', 'Amount']],
        body: [
          ['Cash Inflows', formatCurrency(data.data.totalIncome)],
          ['Cash Outflows', formatCurrency(data.data.totalExpenses)],
          ['Net Cash Flow', formatCurrency(data.data.netBalance)],
        ],
        theme: 'striped',
        headStyles: { fillColor: [66, 66, 66] },
      })
    }

    doc.save(`report-${reportType}-${year}.pdf`)
  }, [data, period, reportType, year])

  const handleExport = () => {
    if (!data.success) {
      return
    }
    generatePDF()
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <PageHeader
            title="Reports"
            description="Financial reports and analysis"
          />
          <div className="flex items-center gap-2">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="quarterly">Quarterly</SelectItem>
                <SelectItem value="annual">Annual</SelectItem>
              </SelectContent>
            </Select>
            <Select value={year.toString()} onValueChange={(v) => setYear(parseInt(v))}>
              <SelectTrigger className="w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map((y) => (
                  <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={handleExport} disabled={!data.success}>
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Tabs value={reportType} onValueChange={setReportType} className="space-y-4">
          <TabsList className="grid grid-cols-5 w-full max-w-2xl">
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="income-statement">Income Statement</TabsTrigger>
            <TabsTrigger value="balance-sheet">Balance Sheet</TabsTrigger>
            <TabsTrigger value="budget-variance">Budget Variance</TabsTrigger>
            <TabsTrigger value="cash-flow">Cash Flow</TabsTrigger>
          </TabsList>

          <TabsContent value="summary">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Financial Summary - {period === 'monthly' ? 'Current Month' : period === 'quarterly' ? 'Current Quarter' : year}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                      <Skeleton key={i} className="h-32" />
                    ))}
                  </div>
                ) : data.success && data.data ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <DataCard
                      title="Total Income"
                      value={formatCurrency(data.data.totalIncome)}
                      icon={TrendingUp}
                      className="border-l-4 border-l-green-500"
                    />
                    <DataCard
                      title="Total Expenses"
                      value={formatCurrency(data.data.totalExpenses)}
                      icon={TrendingDown}
                      className="border-l-4 border-l-red-500"
                    />
                    <DataCard
                      title="Net Balance"
                      value={formatCurrency(data.data.netBalance)}
                      icon={DollarSign}
                      className={`border-l-4 ${data.data.netBalance >= 0 ? 'border-l-green-500' : 'border-l-red-500'}`}
                    />
                    <DataCard
                      title="Total Assets"
                      value={formatCurrency(data.data.totalAssets)}
                      icon={TrendingUp}
                      className="border-l-4 border-l-blue-500"
                    />
                    <DataCard
                      title="Total Liabilities"
                      value={formatCurrency(data.data.totalLiabilities)}
                      icon={TrendingDown}
                      className="border-l-4 border-l-orange-500"
                    />
                    <DataCard
                      title="Net Worth"
                      value={formatCurrency(data.data.netWorth)}
                      icon={DollarSign}
                      className={`border-l-4 ${data.data.netWorth >= 0 ? 'border-l-green-500' : 'border-l-red-500'}`}
                    />
                  </div>
                ) : (
                  <p className="text-muted-foreground">No data available. Create some transactions to see reports.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="income-statement">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Income Statement (P&L) - {year}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-64" />
                ) : data.success && data.byFund ? (
                  <div className="space-y-4">
                    <div className="rounded-md border">
                      <div className="grid grid-cols-3 gap-4 p-4 font-semibold bg-muted">
                        <div>Fund</div>
                        <div className="text-right">Amount</div>
                        <div className="text-right">% of Total</div>
                      </div>
                      {data.byFund.length > 0 ? (
                        data.byFund.map((item, i) => (
                          <div key={i} className="grid grid-cols-3 gap-4 p-4 border-t">
                            <div>{item.fundName}</div>
                            <div className="text-right">{formatCurrency(item.total)}</div>
                            <div className="text-right">
                              {((item.total / (data.data?.totalIncome || 1)) * 100).toFixed(1)}%
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-muted-foreground text-center">No data available</div>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">No data available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="balance-sheet">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  Balance Sheet - {year}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-64" />
                ) : data.success && data.data ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg">Assets</h3>
                      <div className="rounded-md border">
                        <div className="p-4 border-b">
                          <div className="text-2xl font-bold">{formatCurrency(data.data.totalAssets)}</div>
                          <div className="text-sm text-muted-foreground">Total Assets</div>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg">Liabilities & Equity</h3>
                      <div className="rounded-md border">
                        <div className="p-4 border-b">
                          <div className="text-2xl font-bold">{formatCurrency(data.data.totalLiabilities + data.data.netWorth)}</div>
                          <div className="text-sm text-muted-foreground">Total Liabilities & Equity</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">No data available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="budget-variance">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Budget vs Actual - {year}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-64" />
                ) : data.success && data.lineItems ? (
                  <div className="rounded-md border">
                    <div className="grid grid-cols-5 gap-4 p-4 font-semibold bg-muted">
                      <div>Fund</div>
                      <div>Category</div>
                      <div className="text-right">Budgeted</div>
                      <div className="text-right">Actual</div>
                      <div className="text-right">Variance</div>
                    </div>
                    {data.lineItems.length > 0 ? (
                      data.lineItems.map((item, i) => (
                        <div key={i} className="grid grid-cols-5 gap-4 p-4 border-t">
                          <div>{item.fundName}</div>
                          <div>{item.categoryName}</div>
                          <div className="text-right">{formatCurrency(item.budgeted)}</div>
                          <div className="text-right">{formatCurrency(item.actual)}</div>
                          <div className={`text-right ${item.variance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(item.variance)}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-muted-foreground text-center">No budget data found</div>
                    )}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No data available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cash-flow">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Cash Flow Summary - {year}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-64" />
                ) : data.success && data.data ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <DataCard
                        title="Cash Inflows"
                        value={formatCurrency(data.data.totalIncome)}
                        icon={TrendingUp}
                        className="border-l-4 border-l-green-500"
                      />
                      <DataCard
                        title="Cash Outflows"
                        value={formatCurrency(data.data.totalExpenses)}
                        icon={TrendingDown}
                        className="border-l-4 border-l-red-500"
                      />
                      <DataCard
                        title="Net Cash Flow"
                        value={formatCurrency(data.data.netBalance)}
                        icon={DollarSign}
                        className={`border-l-4 ${data.data.netBalance >= 0 ? 'border-l-green-500' : 'border-l-red-500'}`}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">No data available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  )
}
