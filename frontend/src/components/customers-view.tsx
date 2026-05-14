import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  address: string
  gstin?: string
  totalBilled: string
}

interface CustomersViewProps {
  customers: Customer[]
  invoices: any[]
  onAddCustomer: (c: Customer) => void
  onUpdateCustomer: (c: Customer) => void
  onDeleteCustomer: (id: string) => void
}

export function CustomersView({ customers, invoices, onAddCustomer, onUpdateCustomer, onDeleteCustomer }: CustomersViewProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [sheetMode, setSheetMode] = useState<'add' | 'edit' | 'history'>('add')
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)

  // Form state
  const [formData, setFormData] = useState<Partial<Customer>>({})

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleOpenAdd = () => {
    setSheetMode('add')
    setFormData({ name: '', email: '', phone: '', address: '', gstin: '' })
    setSelectedCustomer(null)
    setIsSheetOpen(true)
  }

  const handleOpenEdit = (c: Customer) => {
    setSheetMode('edit')
    setSelectedCustomer(c)
    setFormData(c)
    setIsSheetOpen(true)
  }

  const handleOpenHistory = (c: Customer) => {
    setSheetMode('history')
    setSelectedCustomer(c)
    setIsSheetOpen(true)
  }

  const handleSave = () => {
    if (sheetMode === 'add') {
      onAddCustomer({
        ...formData,
        id: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
        totalBilled: '$0.00',
      } as Customer)
    } else if (sheetMode === 'edit' && selectedCustomer) {
      onUpdateCustomer({ ...selectedCustomer, ...formData } as Customer)
    }
    setIsSheetOpen(false)
  }

  const customerInvoices = selectedCustomer 
    ? invoices.filter(inv => inv.client === selectedCustomer.name)
    : []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Customers</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage your customer relationships and history.</p>
        </div>
        <Button className="gap-2" size="sm" onClick={handleOpenAdd}>
          <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Customer
        </Button>
      </div>

      <Card>
        <CardHeader className="p-4 border-b">
          <Input 
            placeholder="Search by name or email..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-sm"
          />
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6 text-xs">Customer</TableHead>
                <TableHead className="text-xs hidden md:table-cell">Contact</TableHead>
                <TableHead className="text-xs hidden md:table-cell">GSTIN</TableHead>
                <TableHead className="text-xs hidden lg:table-cell">Location</TableHead>
                <TableHead className="text-xs text-right">Total Billed</TableHead>
                <TableHead className="text-xs text-right pr-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No customers found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredCustomers.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="pl-6">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback className="text-xs">
                            {c.name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium leading-none">{c.name}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{c.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                      {c.phone}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground font-mono">
                      {c.gstin || '-'}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                      {c.address}
                    </TableCell>
                    <TableCell className="text-right text-sm font-semibold">{c.totalBilled || '$0.00'}</TableCell>
                    <TableCell className="text-right pr-6">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                            </svg>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleOpenHistory(c)}>
                            View History
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleOpenEdit(c)}>
                            Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => onDeleteCustomer(c.id)}
                            className="text-destructive focus:text-destructive"
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {sheetMode === 'add' ? 'Add New Customer' : sheetMode === 'edit' ? 'Edit Customer' : 'Customer History'}
            </SheetTitle>
            <SheetDescription>
              {sheetMode === 'history' 
                ? `Viewing invoice history for ${selectedCustomer?.name}`
                : 'Fill in the details below.'}
            </SheetDescription>
          </SheetHeader>

          {sheetMode !== 'history' ? (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Company / Name</Label>
                <Input 
                  id="name" 
                  value={formData.name || ''} 
                  onChange={e => setFormData({ ...formData, name: e.target.value })} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email"
                  value={formData.email || ''} 
                  onChange={e => setFormData({ ...formData, email: e.target.value })} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input 
                  id="phone"
                  placeholder="10-digit mobile number"
                  value={formData.phone || ''} 
                  onChange={e => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
                    setFormData({ ...formData, phone: digits })
                  }}
                  inputMode="numeric"
                  maxLength={10}
                />
                {(formData.phone?.length ?? 0) > 0 && (formData.phone?.length ?? 0) < 10 && (
                  <p className="text-[10px] text-amber-500">{10 - (formData.phone?.length ?? 0)} more digit{10 - (formData.phone?.length ?? 0) !== 1 ? 's' : ''} required</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input 
                  id="address" 
                  value={formData.address || ''} 
                  onChange={e => setFormData({ ...formData, address: e.target.value })} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gstin">GSTIN</Label>
                <Input 
                  id="gstin" 
                  value={formData.gstin || ''} 
                  onChange={e => {
                    const raw = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15)
                    setFormData({ ...formData, gstin: raw })
                  }}
                  maxLength={15}
                  placeholder="e.g. 33AAMCD6062C1ZQ"
                  className="uppercase font-mono tracking-widest text-xs"
                />
                <p className="text-[10px] text-muted-foreground">
                  Format: 2 digits + 10 chars + 1 digit + 1 letter + 1 char &nbsp;·&nbsp; {(formData.gstin?.length ?? 0)}/15
                </p>
                {(formData.gstin?.length ?? 0) === 15 && !/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}\d{1}[Z]{1}[A-Z0-9]{1}$/.test(formData.gstin || '') && (
                  <p className="text-[10px] text-amber-500">⚠ GSTIN format looks incorrect</p>
                )}
              </div>
            </div>
          ) : (
            <div className="py-4 space-y-6">
              <div className="rounded-lg border bg-card p-4 space-y-2">
                <div className="text-sm"><strong>Email:</strong> {selectedCustomer?.email}</div>
                <div className="text-sm"><strong>Phone:</strong> {selectedCustomer?.phone}</div>
                <div className="text-sm"><strong>Address:</strong> {selectedCustomer?.address}</div>
                <div className="text-sm"><strong>GSTIN:</strong> <span className="font-mono">{selectedCustomer?.gstin || 'N/A'}</span></div>
                <div className="text-sm mt-2 pt-2 border-t text-primary font-semibold">
                  Total Billed: {selectedCustomer?.totalBilled}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-sm mb-3">Recent Invoices</h4>
                {customerInvoices.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No invoices found for this customer.</p>
                ) : (
                  <div className="space-y-3">
                    {customerInvoices.map(inv => (
                      <div key={inv.id} className="flex justify-between items-center p-3 border rounded-md">
                        <div>
                          <p className="font-mono text-xs font-semibold">{inv.id}</p>
                          <p className="text-xs text-muted-foreground">{inv.date}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold">{inv.amount}</p>
                          <Badge variant={inv.status === 'Paid' ? 'default' : inv.status === 'Pending' ? 'secondary' : 'destructive'} className="mt-1 text-[10px] px-1 py-0 h-4">
                            {inv.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <SheetFooter className="mt-6">
            <Button variant="outline" onClick={() => setIsSheetOpen(false)}>
              {sheetMode === 'history' ? 'Close' : 'Cancel'}
            </Button>
            {sheetMode !== 'history' && (
              <Button onClick={handleSave}>
                Save Customer
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}
