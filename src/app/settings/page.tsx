'use client'

import { useEffect, useState } from 'react'
import { AppLayout, PageHeader, DataCard } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Settings,
  Church,
  Bell,
  Shield,
  Database,
  Save,
  RotateCcw,
  CheckCircle,
  Globe,
  DollarSign,
} from 'lucide-react'
import { useAuthStore, useCurrencyStore, CURRENCIES, type CurrencyCode } from '@/store'
import { useCurrency } from '@/hooks'

interface ChurchSettings {
  churchName: string
  churchAddress: string
  churchPhone: string
  churchEmail: string
  churchWebsite: string
  serviceTime: string
}

interface FollowUpSettings {
  firstFollowUpHours: number
  secondFollowUpHours: number
  thirdFollowUpHours: number
  autoAssignLeaders: boolean
}

interface NotificationSettings {
  emailNotifications: boolean
  followUpReminders: boolean
  weeklyReports: boolean
  eventReminders: boolean
}

export default function SettingsPage() {
  const { user } = useAuthStore()
  const { currency, setCurrency, formatCurrency } = useCurrency()
  const [isLoading, setIsLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  const [churchSettings, setChurchSettings] = useState<ChurchSettings>({
    churchName: 'Grace Community Church',
    churchAddress: '123 Main Street, City, State 12345',
    churchPhone: '+1 (555) 123-4567',
    churchEmail: 'info@gracechurch.org',
    churchWebsite: 'https://gracechurch.org',
    serviceTime: 'Sunday 10:00 AM',
  })

  const [followUpSettings, setFollowUpSettings] = useState<FollowUpSettings>({
    firstFollowUpHours: 24,
    secondFollowUpHours: 48,
    thirdFollowUpHours: 72,
    autoAssignLeaders: true,
  })

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    followUpReminders: true,
    weeklyReports: true,
    eventReminders: true,
  })

  const handleSave = async () => {
    setIsLoading(true)
    
    try {
      // Save all settings
      const settings = [
        { key: 'churchName', value: churchSettings.churchName, category: 'church' },
        { key: 'churchAddress', value: churchSettings.churchAddress, category: 'church' },
        { key: 'churchPhone', value: churchSettings.churchPhone, category: 'church' },
        { key: 'churchEmail', value: churchSettings.churchEmail, category: 'church' },
        { key: 'churchWebsite', value: churchSettings.churchWebsite, category: 'church' },
        { key: 'serviceTime', value: churchSettings.serviceTime, category: 'church' },
        { key: 'firstFollowUpHours', value: String(followUpSettings.firstFollowUpHours), category: 'followup' },
        { key: 'secondFollowUpHours', value: String(followUpSettings.secondFollowUpHours), category: 'followup' },
        { key: 'thirdFollowUpHours', value: String(followUpSettings.thirdFollowUpHours), category: 'followup' },
        { key: 'autoAssignLeaders', value: String(followUpSettings.autoAssignLeaders), category: 'followup' },
        { key: 'emailNotifications', value: String(notificationSettings.emailNotifications), category: 'notifications' },
        { key: 'followUpReminders', value: String(notificationSettings.followUpReminders), category: 'notifications' },
        { key: 'weeklyReports', value: String(notificationSettings.weeklyReports), category: 'notifications' },
        { key: 'eventReminders', value: String(notificationSettings.eventReminders), category: 'notifications' },
      ]

      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings }),
      })

      const data = await response.json()
      if (data.success) {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    } catch (error) {
      console.error('Failed to save settings:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setChurchSettings({
      churchName: 'Grace Community Church',
      churchAddress: '',
      churchPhone: '',
      churchEmail: '',
      churchWebsite: '',
      serviceTime: 'Sunday 10:00 AM',
    })
    setFollowUpSettings({
      firstFollowUpHours: 24,
      secondFollowUpHours: 48,
      thirdFollowUpHours: 72,
      autoAssignLeaders: true,
    })
    setNotificationSettings({
      emailNotifications: true,
      followUpReminders: true,
      weeklyReports: true,
      eventReminders: true,
    })
  }

  return (
    <AppLayout>
      <PageHeader title="Settings" description="Manage system configuration">
        <div className="flex items-center gap-2">
          {saved && (
            <span className="flex items-center gap-1 text-sm text-green-600">
              <CheckCircle className="h-4 w-4" />
              Saved
            </span>
          )}
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            <Save className="h-4 w-4 mr-2" />
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </PageHeader>

      <Tabs defaultValue="church" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
          <TabsTrigger value="church">
            <Church className="h-4 w-4 mr-2" />
            Church
          </TabsTrigger>
          <TabsTrigger value="regional">
            <Globe className="h-4 w-4 mr-2" />
            Regional
          </TabsTrigger>
          <TabsTrigger value="followup">
            <Bell className="h-4 w-4 mr-2" />
            Follow-up
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="h-4 w-4 mr-2" />
            Security
          </TabsTrigger>
        </TabsList>

        {/* Church Settings */}
        <TabsContent value="church" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Church Information</CardTitle>
              <CardDescription>
                Basic information about your church
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="churchName">Church Name</Label>
                  <Input
                    id="churchName"
                    value={churchSettings.churchName}
                    onChange={(e) => setChurchSettings({ ...churchSettings, churchName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="serviceTime">Main Service Time</Label>
                  <Input
                    id="serviceTime"
                    value={churchSettings.serviceTime}
                    onChange={(e) => setChurchSettings({ ...churchSettings, serviceTime: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="churchAddress">Address</Label>
                <Textarea
                  id="churchAddress"
                  value={churchSettings.churchAddress}
                  onChange={(e) => setChurchSettings({ ...churchSettings, churchAddress: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="churchPhone">Phone</Label>
                  <Input
                    id="churchPhone"
                    value={churchSettings.churchPhone}
                    onChange={(e) => setChurchSettings({ ...churchSettings, churchPhone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="churchEmail">Email</Label>
                  <Input
                    id="churchEmail"
                    type="email"
                    value={churchSettings.churchEmail}
                    onChange={(e) => setChurchSettings({ ...churchSettings, churchEmail: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="churchWebsite">Website</Label>
                <Input
                  id="churchWebsite"
                  type="url"
                  value={churchSettings.churchWebsite}
                  onChange={(e) => setChurchSettings({ ...churchSettings, churchWebsite: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Regional Settings */}
        <TabsContent value="regional" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Currency Settings</CardTitle>
              <CardDescription>
                Configure the default currency for your church
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="currency">Default Currency</Label>
                  <Select
                    value={currency}
                    onValueChange={(value) => setCurrency(value as CurrencyCode)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select currency" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(CURRENCIES).map((curr) => (
                        <SelectItem key={curr.code} value={curr.code}>
                          <span className="flex items-center gap-2">
                            <span className="font-medium">{curr.symbol}</span>
                            <span>{curr.name}</span>
                            <span className="text-muted-foreground">({curr.code})</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    This currency will be used throughout the application for all financial displays
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Preview</Label>
                  <div className="p-4 rounded-lg border bg-muted/50">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Sample Amount:</span>
                        <span className="text-lg font-semibold">{formatCurrency(1234.56)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Large Amount:</span>
                        <span className="text-lg font-semibold">{formatCurrency(1234567.89)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Available Currencies</CardTitle>
              <CardDescription>
                Supported currencies in the system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                {Object.values(CURRENCIES).map((curr) => (
                  <div 
                    key={curr.code}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      currency === curr.code ? 'border-primary bg-primary/5' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-semibold w-10">{curr.symbol}</span>
                      <div>
                        <p className="font-medium text-sm">{curr.name}</p>
                        <p className="text-xs text-muted-foreground">{curr.code}</p>
                      </div>
                    </div>
                    {currency === curr.code && (
                      <Badge variant="default" className="text-xs">Active</Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Follow-up Settings */}
        <TabsContent value="followup" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Follow-up Pipeline</CardTitle>
              <CardDescription>
                Configure automatic follow-up timing for visitors
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="firstFollowUp">First Visit Follow-up (hours)</Label>
                  <Input
                    id="firstFollowUp"
                    type="number"
                    value={followUpSettings.firstFollowUpHours}
                    onChange={(e) => setFollowUpSettings({ 
                      ...followUpSettings, 
                      firstFollowUpHours: parseInt(e.target.value) || 24 
                    })}
                  />
                  <p className="text-xs text-muted-foreground">Default: 24 hours</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondFollowUp">Second Visit Follow-up (hours)</Label>
                  <Input
                    id="secondFollowUp"
                    type="number"
                    value={followUpSettings.secondFollowUpHours}
                    onChange={(e) => setFollowUpSettings({ 
                      ...followUpSettings, 
                      secondFollowUpHours: parseInt(e.target.value) || 48 
                    })}
                  />
                  <p className="text-xs text-muted-foreground">Default: 48 hours</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="thirdFollowUp">Third Visit Follow-up (hours)</Label>
                  <Input
                    id="thirdFollowUp"
                    type="number"
                    value={followUpSettings.thirdFollowUpHours}
                    onChange={(e) => setFollowUpSettings({ 
                      ...followUpSettings, 
                      thirdFollowUpHours: parseInt(e.target.value) || 72 
                    })}
                  />
                  <p className="text-xs text-muted-foreground">Default: 72 hours</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Auto-assign Leaders</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically assign visitors to cell leaders based on location
                  </p>
                </div>
                <Switch
                  checked={followUpSettings.autoAssignLeaders}
                  onCheckedChange={(checked) => 
                    setFollowUpSettings({ ...followUpSettings, autoAssignLeaders: checked })
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Pipeline Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Pipeline Preview</CardTitle>
              <CardDescription>
                How the visitor pipeline works
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {[
                  { step: 'Visit 1', time: 'Day 0' },
                  { step: 'Follow-up', time: `${followUpSettings.firstFollowUpHours}h` },
                  { step: 'Visit 2', time: 'Day 7' },
                  { step: 'Follow-up', time: `${followUpSettings.secondFollowUpHours}h` },
                  { step: 'Visit 3', time: 'Day 14' },
                  { step: 'Follow-up', time: `${followUpSettings.thirdFollowUpHours}h` },
                  { step: 'Convert', time: 'Member' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="flex flex-col items-center p-3 rounded-lg border bg-muted/50 min-w-[80px]">
                      <span className="text-xs font-medium">{item.step}</span>
                      <span className="text-xs text-muted-foreground">{item.time}</span>
                    </div>
                    {index < 6 && (
                      <div className="h-px w-4 bg-border" />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>
                Configure system notifications and reminders
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Send email notifications for important events
                  </p>
                </div>
                <Switch
                  checked={notificationSettings.emailNotifications}
                  onCheckedChange={(checked) => 
                    setNotificationSettings({ ...notificationSettings, emailNotifications: checked })
                  }
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Follow-up Reminders</Label>
                  <p className="text-sm text-muted-foreground">
                    Remind leaders about pending follow-ups
                  </p>
                </div>
                <Switch
                  checked={notificationSettings.followUpReminders}
                  onCheckedChange={(checked) => 
                    setNotificationSettings({ ...notificationSettings, followUpReminders: checked })
                  }
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Weekly Reports</Label>
                  <p className="text-sm text-muted-foreground">
                    Send weekly summary reports to admins
                  </p>
                </div>
                <Switch
                  checked={notificationSettings.weeklyReports}
                  onCheckedChange={(checked) => 
                    setNotificationSettings({ ...notificationSettings, weeklyReports: checked })
                  }
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Event Reminders</Label>
                  <p className="text-sm text-muted-foreground">
                    Send reminders for upcoming events
                  </p>
                </div>
                <Switch
                  checked={notificationSettings.eventReminders}
                  onCheckedChange={(checked) => 
                    setNotificationSettings({ ...notificationSettings, eventReminders: checked })
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>
                Manage security and access control
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <DataCard
                  title="Password Policy"
                  value="Standard"
                  description="Minimum 8 characters"
                  icon={Shield}
                />
                <DataCard
                  title="Session Timeout"
                  value="24 hours"
                  description="Auto logout after inactivity"
                  icon={Database}
                />
              </div>
              <Separator />
              <div className="space-y-4">
                <h4 className="font-medium">Role Permissions</h4>
                <div className="grid gap-2">
                  {[
                    { role: 'Admin', permissions: 'Full system access' },
                    { role: 'District Leader', permissions: 'Manage district, visitors, members' },
                    { role: 'Cell Leader', permissions: 'Manage cell group, visitors, members' },
                    { role: 'Finance Officer', permissions: 'Manage finance, view reports' },
                    { role: 'HR Manager', permissions: 'Manage users, view reports' },
                    { role: 'Member', permissions: 'View own profile, events, media' },
                  ].map((item) => (
                    <div key={item.role} className="flex items-center justify-between py-2 border-b last:border-0">
                      <span className="font-medium text-sm">{item.role}</span>
                      <span className="text-sm text-muted-foreground">{item.permissions}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AppLayout>
  )
}
