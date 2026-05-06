import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  getVisitorStatusColor,
  getFollowUpStatusColor,
  getMemberStatusColor,
} from '@/lib/helpers'

interface StatusBadgeProps {
  status: string
  type: 'visitor' | 'followUp' | 'member' | 'transaction' | 'event' | 'priority'
}

export function StatusBadge({ status, type }: StatusBadgeProps) {
  const getStyles = () => {
    switch (type) {
      case 'visitor':
        return getVisitorStatusColor(status)
      case 'followUp':
        return getFollowUpStatusColor(status)
      case 'member':
        return getMemberStatusColor(status)
      case 'transaction':
        return status === 'INCOME'
          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'event':
        switch (status) {
          case 'SCHEDULED':
            return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
          case 'ONGOING':
            return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
          case 'COMPLETED':
            return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
          case 'CANCELLED':
            return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          case 'POSTPONED':
            return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
          default:
            return 'bg-gray-100 text-gray-800'
        }
      case 'priority':
        switch (status) {
          case 'LOW':
            return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
          case 'NORMAL':
            return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
          case 'HIGH':
            return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
          case 'URGENT':
            return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          default:
            return 'bg-gray-100 text-gray-800'
        }
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatStatus = (s: string) => {
    return s
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ')
  }

  return (
    <Badge variant="secondary" className={cn('font-medium', getStyles())}>
      {formatStatus(status)}
    </Badge>
  )
}
