import { useCurrencyStore, CURRENCIES, type CurrencyCode } from '@/store'

/**
 * Hook for formatting currency based on the global currency setting
 * 
 * Usage:
 * const { formatCurrency, currency, setCurrency, currencyInfo } = useCurrency()
 * 
 * // Format an amount
 * formatCurrency(1000) // "$1,000.00" or "KSh 1,000.00"
 * 
 * // Get current currency info
 * console.log(currencyInfo.symbol) // "$" or "KSh"
 */
export function useCurrency() {
  const { currency, setCurrency, getCurrencyInfo } = useCurrencyStore()
  const currencyInfo = getCurrencyInfo()

  const formatCurrency = (amount: number): string => {
    try {
      // Use Intl.NumberFormat for proper currency formatting
      return new Intl.NumberFormat(currencyInfo.locale, {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount)
    } catch {
      // Fallback if Intl doesn't support the locale
      return `${currencyInfo.symbol}${amount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`
    }
  }

  const formatCurrencyShort = (amount: number): string => {
    // Format large numbers with K, M suffixes
    if (amount >= 1000000) {
      return `${currencyInfo.symbol}${(amount / 1000000).toFixed(1)}M`
    }
    if (amount >= 1000) {
      return `${currencyInfo.symbol}${(amount / 1000).toFixed(1)}K`
    }
    return formatCurrency(amount)
  }

  return {
    currency,
    setCurrency,
    currencyInfo,
    formatCurrency,
    formatCurrencyShort,
    currencies: CURRENCIES,
  }
}

/**
 * Standalone formatter function (doesn't require React hook context)
 * Useful for server-side rendering or non-React code
 */
export function formatCurrencyWithCode(amount: number, currencyCode: CurrencyCode = 'USD'): string {
  const info = CURRENCIES[currencyCode]
  try {
    return new Intl.NumberFormat(info.locale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${info.symbol}${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`
  }
}
