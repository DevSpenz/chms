'use client'

import { useEffect, useState } from 'react'
import { AppLayout, PageHeader, DataCard, EmptyState } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatDate } from '@/lib/helpers'
import { useAuthStore } from '@/store'
import { Package, Box, Truck, Wrench, Plus, AlertTriangle } from 'lucide-react'

interface Asset {
  id: string
  name: string
  assetType: string
  status: string
  location: string | null
  currentValue: number
}

interface InventoryItem {
  id: string
  name: string
  sku: string
  category: string
  quantity: number
  minLevel: number
  unitCost: number | null
}

interface Vendor {
  id: string
  name: string
  email: string | null
  phone: string | null
  rating: number | null
  _count: { purchaseOrders: number }
}

interface PurchaseOrder {
  id: string
  date: string
  status: string
  total: number
  vendor: { name: string }
  items: { id: string }[]
}

interface Stats {
  total: number
  active?: number
  maintenance?: number
  disposed?: number
  totalValue?: number
  lowStock?: number
  pending?: number
  approved?: number
  received?: number
}

export default function OperationsPage() {
  const { user } = useAuthStore()
  const [activeTab, setActiveTab] = useState('assets')
  const [assets, setAssets] = useState<Asset[]>([])
  const [assetStats, setAssetStats] = useState<Stats>({ total: 0 })
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [inventoryStats, setInventoryStats] = useState<Stats>({ total: 0, lowStock: 0 })
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([])
  const [poStats, setPoStats] = useState<Stats>({ total: 0, pending: 0 })
  const [isLoading, setIsLoading] = useState(true)

  // Dialog states
  const [isAssetDialogOpen, setIsAssetDialogOpen] = useState(false)
  const [isInventoryDialogOpen, setIsInventoryDialogOpen] = useState(false)
  const [isVendorDialogOpen, setIsVendorDialogOpen] = useState(false)
  const [isPODialogOpen, setIsPODialogOpen] = useState(false)

  // Form states
  const [assetForm, setAssetForm] = useState({
    name: '', description: '', assetType: 'OTHER', serialNumber: '', purchasePrice: '', location: '', status: 'ACTIVE',
  })
  const [inventoryForm, setInventoryForm] = useState({
    name: '', sku: '', category: 'GENERAL', description: '', quantity: 0, minLevel: 5, unitCost: '', location: '',
  })
  const [vendorForm, setVendorForm] = useState({
    name: '', contactName: '', email: '', phone: '', address: '', paymentTerms: '', rating: 5,
  })
  const [poForm, setPoForm] = useState({
    vendorId: '', notes: '', items: [{ description: '', quantity: 1, unitPrice: 0 }],
  })

  useEffect(() => {
    if (activeTab === 'assets') fetchAssets()
    if (activeTab === 'inventory') fetchInventory()
    if (activeTab === 'vendors') fetchVendors()
    if (activeTab === 'purchase-orders') fetchPurchaseOrders()
  }, [activeTab])

  const fetchAssets = async () => {
    try {
      const res = await fetch('/api/assets')
      const data = await res.json()
      if (data.success) {
        setAssets(data.assets)
        setAssetStats(data.stats)
      }
    } catch (error) {
      console.error('Failed to fetch assets:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchInventory = async () => {
    try {
      const res = await fetch('/api/inventory')
      const data = await res.json()
      if (data.success) {
        setInventory(data.items)
        setInventoryStats(data.stats)
      }
    } catch (error) {
      console.error('Failed to fetch inventory:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchVendors = async () => {
    try {
      const res = await fetch('/api/vendors')
      const data = await res.json()
      if (data.success) {
        setVendors(data.vendors)
      }
    } catch (error) {
      console.error('Failed to fetch vendors:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchPurchaseOrders = async () => {
    try {
      const res = await fetch('/api/purchase-orders')
      const data = await res.json()
      if (data.success) {
        setPurchaseOrders(data.orders)
        setPoStats(data.stats)
      }
    } catch (error) {
      console.error('Failed to fetch purchase orders:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AppLayout>
      <PageHeader 
        title="Operations" 
        description="Manage assets, inventory, and procurement"
      >
        {activeTab === 'assets' && (
          <Button onClick={() => setIsAssetDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Asset
          </Button>
        )}
        {activeTab === 'inventory' && (
          <Button onClick={() => setIsInventoryDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Item
          </Button>
        )}
        {activeTab === 'vendors' && (
          <Button onClick={() => setIsVendorDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Vendor
          </Button>
        )}
        {activeTab === 'purchase-orders' && (
          <Button onClick={() => setIsPODialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> New Order
          </Button>
        )}
      </PageHeader>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="assets">Assets</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="vendors">Vendors</TabsTrigger>
          <TabsTrigger value="purchase-orders">Purchase Orders</TabsTrigger>
        </TabsList>

        {/* ASSETS TAB */}
        <TabsContent value="assets">
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            <DataCard title="Total Assets" value={assetStats.total} icon={Package} />
            <DataCard title="Active" value={assetStats.active || 0} icon={Package} />
            <DataCard title="In Maintenance" value={assetStats.maintenance || 0} icon={Wrench} />
            <DataCard title="Total Value" value={assetStats.totalValue || 0} icon={Box} />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Asset Directory</CardTitle>
            </CardHeader>
            <CardContent>
              {assets.length === 0 ? (
                <EmptyState icon={Package} title="No assets" description="Add your first asset" />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Value</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assets.map((asset) => (
                      <TableRow key={asset.id}>
                        <TableCell className="font-medium">{asset.name}</TableCell>
                        <TableCell>{asset.assetType}</TableCell>
                        <TableCell>{asset.location || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={asset.status === 'ACTIVE' ? 'default' : 'secondary'}>
                            {asset.status}
                          </Badge>
                        </TableCell>
                        <TableCell>${asset.currentValue.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* INVENTORY TAB */}
        <TabsContent value="inventory">
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <DataCard title="Total Items" value={inventoryStats.total} icon={Box} />
            <DataCard title="Low Stock" value={inventoryStats.lowStock || 0} icon={AlertTriangle} />
            <DataCard title="Total Value" value={inventoryStats.totalValue || 0} icon={Box} />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Inventory Items</CardTitle>
            </CardHeader>
            <CardContent>
              {inventory.length === 0 ? (
                <EmptyState icon={Box} title="No inventory items" description="Add your first item" />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Min Level</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inventory.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.sku}</TableCell>
                        <TableCell>{item.category}</TableCell>
                        <TableCell>
                          <span className={item.quantity <= item.minLevel ? 'text-red-600 font-bold' : ''}>
                            {item.quantity}
                          </span>
                        </TableCell>
                        <TableCell>{item.minLevel}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* VENDORS TAB */}
        <TabsContent value="vendors">
          <Card>
            <CardHeader>
              <CardTitle>Vendor Directory</CardTitle>
            </CardHeader>
            <CardContent>
              {vendors.length === 0 ? (
                <EmptyState icon={Truck} title="No vendors" description="Add your first vendor" />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Orders</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vendors.map((vendor) => (
                      <TableRow key={vendor.id}>
                        <TableCell className="font-medium">{vendor.name}</TableCell>
                        <TableCell>{vendor.email || '-'}</TableCell>
                        <TableCell>{vendor.phone || '-'}</TableCell>
                        <TableCell>{vendor.rating ? `${vendor.rating}/5` : '-'}</TableCell>
                        <TableCell>{vendor._count.purchaseOrders}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* PURCHASE ORDERS TAB */}
        <TabsContent value="purchase-orders">
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            <DataCard title="Total Orders" value={poStats.total} icon={Truck} />
            <DataCard title="Pending" value={poStats.pending || 0} icon={Truck} />
            <DataCard title="Approved" value={poStats.approved || 0} icon={Truck} />
            <DataCard title="Received" value={poStats.received || 0} icon={Truck} />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Purchase Orders</CardTitle>
            </CardHeader>
            <CardContent>
              {purchaseOrders.length === 0 ? (
                <EmptyState icon={Truck} title="No purchase orders" description="Create your first PO" />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {purchaseOrders.map((po) => (
                      <TableRow key={po.id}>
                        <TableCell>{formatDate(po.date)}</TableCell>
                        <TableCell>{po.vendor.name}</TableCell>
                        <TableCell>{po.items.length} items</TableCell>
                        <TableCell>${po.total.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant={
                            po.status === 'RECEIVED' ? 'default' :
                            po.status === 'APPROVED' ? 'secondary' :
                            po.status === 'PENDING' ? 'outline' : 'destructive'
                          }>
                            {po.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ADD ASSET DIALOG */}
      <Dialog open={isAssetDialogOpen} onOpenChange={setIsAssetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Asset</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input value={assetForm.name} onChange={e => setAssetForm({...assetForm, name: e.target.value})} placeholder="e.g., Projector" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={assetForm.assetType} onValueChange={v => setAssetForm({...assetForm, assetType: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FURNITURE">Furniture</SelectItem>
                    <SelectItem value="EQUIPMENT">Equipment</SelectItem>
                    <SelectItem value="TECHNOLOGY">Technology</SelectItem>
                    <SelectItem value="VEHICLE">Vehicle</SelectItem>
                    <SelectItem value="BUILDING">Building</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={assetForm.status} onValueChange={v => setAssetForm({...assetForm, status: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                    <SelectItem value="DISPOSED">Disposed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Serial Number</Label>
              <Input value={assetForm.serialNumber} onChange={e => setAssetForm({...assetForm, serialNumber: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Purchase Price</Label>
                <Input type="number" value={assetForm.purchasePrice} onChange={e => setAssetForm({...assetForm, purchasePrice: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input value={assetForm.location} onChange={e => setAssetForm({...assetForm, location: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={assetForm.description} onChange={e => setAssetForm({...assetForm, description: e.target.value})} />
            </div>
            <Button className="w-full" onClick={async () => {
              try {
                const res = await fetch('/api/assets', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(assetForm) })
                if (res.ok) { setIsAssetDialogOpen(false); setAssetForm({name:'',description:'',assetType:'OTHER',serialNumber:'',purchasePrice:'',location:'',status:'ACTIVE'}); fetchAssets() }
              } catch (e) { console.error(e) }
            }}>Add Asset</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ADD INVENTORY DIALOG */}
      <Dialog open={isInventoryDialogOpen} onOpenChange={setIsInventoryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Inventory Item</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input value={inventoryForm.name} onChange={e => setInventoryForm({...inventoryForm, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>SKU *</Label>
                <Input value={inventoryForm.sku} onChange={e => setInventoryForm({...inventoryForm, sku: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={inventoryForm.category} onValueChange={v => setInventoryForm({...inventoryForm, category: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GENERAL">General</SelectItem>
                    <SelectItem value="OFFICE">Office Supplies</SelectItem>
                    <SelectItem value="TECHNOLOGY">Technology</SelectItem>
                    <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Unit Cost</Label>
                <Input type="number" value={inventoryForm.unitCost} onChange={e => setInventoryForm({...inventoryForm, unitCost: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Quantity</Label>
                <Input type="number" value={inventoryForm.quantity} onChange={e => setInventoryForm({...inventoryForm, quantity: parseInt(e.target.value)})} />
              </div>
              <div className="space-y-2">
                <Label>Min Level (Alert)</Label>
                <Input type="number" value={inventoryForm.minLevel} onChange={e => setInventoryForm({...inventoryForm, minLevel: parseInt(e.target.value)})} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Input value={inventoryForm.location} onChange={e => setInventoryForm({...inventoryForm, location: e.target.value})} />
            </div>
            <Button className="w-full" onClick={async () => {
              try {
                const res = await fetch('/api/inventory', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(inventoryForm) })
                if (res.ok) { setIsInventoryDialogOpen(false); setInventoryForm({name:'',sku:'',category:'GENERAL',description:'',quantity:0,minLevel:5,unitCost:'',location:''}); fetchInventory() }
              } catch (e) { console.error(e) }
            }}>Add Item</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ADD VENDOR DIALOG */}
      <Dialog open={isVendorDialogOpen} onOpenChange={setIsVendorDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Vendor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input value={vendorForm.name} onChange={e => setVendorForm({...vendorForm, name: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Contact Name</Label>
                <Input value={vendorForm.contactName} onChange={e => setVendorForm({...vendorForm, contactName: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={vendorForm.phone} onChange={e => setVendorForm({...vendorForm, phone: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={vendorForm.email} onChange={e => setVendorForm({...vendorForm, email: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Payment Terms</Label>
                <Select value={vendorForm.paymentTerms} onValueChange={v => setVendorForm({...vendorForm, paymentTerms: v})}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NET30">Net 30</SelectItem>
                    <SelectItem value="NET60">Net 60</SelectItem>
                    <SelectItem value="COD">COD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Rating</Label>
                <Select value={vendorForm.rating.toString()} onValueChange={v => setVendorForm({...vendorForm, rating: parseInt(v)})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[1,2,3,4,5].map(r => <SelectItem key={r} value={r.toString()}>{r} Star{r>1?'s':''}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button className="w-full" onClick={async () => {
              try {
                const res = await fetch('/api/vendors', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(vendorForm) })
                if (res.ok) { setIsVendorDialogOpen(false); setVendorForm({name:'',contactName:'',email:'',phone:'',address:'',paymentTerms:'',rating:5}); fetchVendors() }
              } catch (e) { console.error(e) }
            }}>Add Vendor</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* NEW PO DIALOG */}
      <Dialog open={isPODialogOpen} onOpenChange={setIsPODialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>New Purchase Order</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Vendor *</Label>
              <Select value={poForm.vendorId} onValueChange={v => setPoForm({...poForm, vendorId: v})}>
                <SelectTrigger><SelectValue placeholder="Select vendor" /></SelectTrigger>
                <SelectContent>
                  {vendors.map(v => <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Items</Label>
              {poForm.items.map((item, i) => (
                <div key={i} className="flex gap-2">
                  <Input placeholder="Description" className="flex-1" value={item.description} onChange={e => {
                    const items = [...poForm.items]; items[i].description = e.target.value; setPoForm({...poForm, items})
                  }} />
                  <Input type="number" placeholder="Qty" className="w-20" value={item.quantity} onChange={e => {
                    const items = [...poForm.items]; items[i].quantity = parseInt(e.target.value); setPoForm({...poForm, items})
                  }} />
                  <Input type="number" placeholder="Price" className="w-24" value={item.unitPrice} onChange={e => {
                    const items = [...poForm.items]; items[i].unitPrice = parseFloat(e.target.value); setPoForm({...poForm, items})
                  }} />
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => setPoForm({...poForm, items: [...poForm.items, {description:'', quantity:1, unitPrice:0}]})}>+ Add Item</Button>
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea value={poForm.notes} onChange={e => setPoForm({...poForm, notes: e.target.value})} />
            </div>
            <Button className="w-full" onClick={async () => {
              try {
                const res = await fetch('/api/purchase-orders', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(poForm) })
                if (res.ok) { setIsPODialogOpen(false); setPoForm({vendorId:'',notes:'',items:[{description:'',quantity:1,unitPrice:0}]}); fetchPurchaseOrders() }
              } catch (e) { console.error(e) }
            }}>Create Order</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  )
}