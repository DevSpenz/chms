// Church Management System Types

// ============================================
// USER & AUTH TYPES
// ============================================

export type UserRole = 
  | 'ADMIN' 
  | 'DISTRICT_LEADER' 
  | 'CELL_LEADER' 
  | 'FINANCE_OFFICER' 
  | 'HR_MANAGER' 
  | 'MEMBER'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  phone: string | null
  avatar: string | null
  isActive: boolean
  lastLoginAt: Date | null
  createdAt: Date
  updatedAt: Date
}

// ============================================
// VISITOR TYPES (Core Pipeline)
// ============================================

export type VisitorStatus = 
  | 'NEW_VISITOR' 
  | 'SECOND_VISIT' 
  | 'THIRD_VISIT' 
  | 'CONVERTED' 
  | 'INACTIVE'

export type FollowUpStatus = 
  | 'PENDING' 
  | 'IN_PROGRESS' 
  | 'COMPLETED' 
  | 'OVERDUE' 
  | 'CANCELLED'

export interface Visitor {
  id: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  location: string | null
  status: VisitorStatus
  notes: string | null
  firstVisitDate: Date
  conversionDate: Date | null
  assignedLeaderId: string | null
  assignedLeader: User | null
  memberId: string | null
  member: Member | null
  visits: Visit[]
  followUps: FollowUp[]
  createdAt: Date
  updatedAt: Date
}

export interface Visit {
  id: string
  visitorId: string
  visitor: Visitor
  visitNumber: number
  date: Date
  serviceType: string | null
  notes: string | null
  createdAt: Date
}

export interface FollowUp {
  id: string
  visitorId: string
  visitor: Visitor
  type: string
  assignedToId: string
  assignedTo: User
  assignedById: string | null
  assignedBy: User | null
  dueDate: Date
  completedAt: Date | null
  status: FollowUpStatus
  notes: string | null
  createdAt: Date
  updatedAt: Date
}

// ============================================
// MEMBER TYPES
// ============================================

export type MembershipStatus = 
  | 'ACTIVE' 
  | 'INACTIVE' 
  | 'TRANSFERRED' 
  | 'DECEASED'

export interface Member {
  id: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  dateOfBirth: Date | null
  gender: string | null
  maritalStatus: string | null
  occupation: string | null
  joinDate: Date
  baptismDate: Date | null
  membershipStatus: MembershipStatus
  profilePhoto: string | null
  emergencyContact: string | null
  emergencyPhone: string | null
  notes: string | null
  cellGroupId: string | null
  cellGroup: CellGroup | null
  attendance: Attendance[]
  transactions: Transaction[]
  visitor: Visitor | null
  createdAt: Date
  updatedAt: Date
}

// ============================================
// CELL GROUP & DISTRICT TYPES
// ============================================

export interface CellGroup {
  id: string
  name: string
  description: string | null
  location: string | null
  meetingDay: string | null
  meetingTime: string | null
  leaderId: string | null
  leader: User | null
  districtId: string | null
  district: District | null
  isActive: boolean
  members: Member[]
  createdAt: Date
  updatedAt: Date
}

export interface District {
  id: string
  name: string
  description: string | null
  leaderId: string | null
  leader: User | null
  cellGroups: CellGroup[]
  createdAt: Date
  updatedAt: Date
}

// ============================================
// ATTENDANCE TYPES
// ============================================

export type AttendanceType = 
  | 'SUNDAY_SERVICE' 
  | 'MIDWEEK_SERVICE' 
  | 'CELL_GROUP' 
  | 'SPECIAL_EVENT' 
  | 'PRAYER_MEETING'

export interface Attendance {
  id: string
  memberId: string
  member: Member
  date: Date
  type: AttendanceType
  notes: string | null
  recordedById: string | null
  recordedBy: User | null
  createdAt: Date
}

// ============================================
// FINANCE TYPES
// ============================================

export type TransactionType = 'INCOME' | 'EXPENSE'
export type PaymentMethod = 
  | 'CASH' 
  | 'CHECK' 
  | 'BANK_TRANSFER' 
  | 'MOBILE_MONEY' 
  | 'CARD'

export interface TransactionCategory {
  id: string
  name: string
  type: TransactionType
  description: string | null
  isActive: boolean
  transactions: Transaction[]
  createdAt: Date
  updatedAt: Date
}

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  categoryId: string | null
  category: TransactionCategory | null
  memberId: string | null
  member: Member | null
  description: string | null
  paymentMethod: PaymentMethod
  referenceNumber: string | null
  date: Date
  recordedById: string | null
  recordedBy: User | null
  notes: string | null
  createdAt: Date
  updatedAt: Date
}

// ============================================
// EVENT & ANNOUNCEMENT TYPES
// ============================================

export type EventStatus = 
  | 'SCHEDULED' 
  | 'ONGOING' 
  | 'COMPLETED' 
  | 'CANCELLED' 
  | 'POSTPONED'

export type AnnouncementPriority = 
  | 'LOW' 
  | 'NORMAL' 
  | 'HIGH' 
  | 'URGENT'

export interface Event {
  id: string
  title: string
  description: string | null
  location: string | null
  startDate: Date
  endDate: Date | null
  isAllDay: boolean
  isRecurring: boolean
  recurrencePattern: string | null
  status: EventStatus
  createdById: string | null
  createdBy: User | null
  createdAt: Date
  updatedAt: Date
}

export interface Announcement {
  id: string
  title: string
  content: string
  priority: AnnouncementPriority
  isPublished: boolean
  publishedAt: Date | null
  expiresAt: Date | null
  createdById: string | null
  createdBy: User | null
  createdAt: Date
  updatedAt: Date
}

// ============================================
// MEDIA TYPES
// ============================================

export type MediaType = 
  | 'SERMON' 
  | 'WORSHIP' 
  | 'TEACHING' 
  | 'TESTIMONY' 
  | 'ANNOUNCEMENT' 
  | 'OTHER'

export interface Media {
  id: string
  title: string
  description: string | null
  type: MediaType
  fileUrl: string
  thumbnailUrl: string | null
  duration: number | null
  fileSize: number | null
  speaker: string | null
  serviceDate: Date | null
  tags: string | null
  uploadedById: string | null
  uploadedBy: User | null
  createdAt: Date
  updatedAt: Date
}

// ============================================
// DASHBOARD TYPES
// ============================================

export interface DashboardStats {
  totalMembers: number
  totalVisitors: number
  newVisitorsThisMonth: number
  pendingFollowUps: number
  totalCellGroups: number
  totalAttendance: number
  recentActivity: ActivityLog[]
  upcomingEvents: Event[]
  conversionRate: number
}

export interface ActivityLog {
  id: string
  userId: string | null
  user: User | null
  action: string
  entityType: string
  entityId: string | null
  details: string | null
  ipAddress: string | null
  userAgent: string | null
  createdAt: Date
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// ============================================
// FILTER TYPES
// ============================================

export interface VisitorFilters {
  status?: VisitorStatus
  assignedLeaderId?: string
  search?: string
  dateFrom?: Date
  dateTo?: Date
}

export interface MemberFilters {
  membershipStatus?: MembershipStatus
  cellGroupId?: string
  search?: string
  dateFrom?: Date
  dateTo?: Date
}

export interface TransactionFilters {
  type?: TransactionType
  categoryId?: string
  memberId?: string
  dateFrom?: Date
  dateTo?: Date
}
