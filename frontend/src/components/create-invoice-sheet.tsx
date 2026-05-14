import { useState } from 'react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetClose
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

interface InvoiceItem {
  id: string
  name: string
  qty: number
  price: number
}

interface CreateInvoiceSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (invoice: any) => void
}

const mockClients = [
  { id: '1', name: 'Acme Corp', email: 'billing@acme.com' },
  { id: '2', name: 'Globex Inc', email: 'accounts@globex.io' },
  { id: '3', name: 'Initech LLC', email: 'pay@initech.com' },
  { id: '4', name: 'Umbrella Co', email: 'finance@umbrella.net' },
]

export function CreateInvoiceSheet({ open, onOpenChange, onSave }: CreateInvoiceSheetProps) {
  const [clientId, setClientId] = useState('')
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: '1', name: '', qty: 1, price: 0 }
  ])
  const [gstRate, setGstRate] = useState(10) // 10% default GST

  const addItem = () => {
    setItems([...items, { id: Math.random().toString(), name: '', qty: 1, price: 0 }])
  }

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id))
    }
  }

  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item))
  }

  const subtotal = items.reduce((acc, item) => acc + (item.qty * item.price), 0)
  const gstAmount = subtotal * (gstRate / 100)
  const total = subtotal + gstAmount

  const handleSave = () => {
    const client = mockClients.find(c => c.id === clientId)
    if (!client) {
      alert("Please select a client")
      return
    }

    const newInvoice = {
      id: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
      client: client.name,
      email: client.email,
      amount: `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: 'Pending',
    }

    onSave(newInvoice)
    onOpenChange(false)
    // reset form
    setClientId('')
    setItems([{ id: '1', name: '', qty: 1, price: 0 }])
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Create New Invoice</SheetTitle>
          <SheetDescription>
            Fill out the details to generate a new invoice. Total and GST are calculated automatically.
          </SheetDescription>
        </SheetHeader>

        <div className="py-6 space-y-6">
          {/* Customer Selection */}
          <div className="space-y-2">
            <Label>Customer</Label>
            <Select value={clientId} onValueChange={setClientId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a customer" />
              </SelectTrigger>
              <SelectContent>
                {mockClients.map(client => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name} ({client.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Items */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Line Items</Label>
              <Button type="button" variant="outline" size="sm" onClick={addItem} className="h-8">
                <svg xmlns="http://www.w3.org/2000/svg" className="size-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Add Item
              </Button>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={item.id} className="flex gap-2 items-start relative p-3 border rounded-md bg-muted/40">
                  <div className="flex-1 space-y-3">
                    <Input 
                      placeholder="Item description" 
                      value={item.name} 
                      onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                    />
                    <div className="flex gap-2">
                      <div className="w-1/3">
                        <Input 
                          type="number" 
                          min="1" 
                          placeholder="Qty" 
                          value={item.qty || ''} 
                          onChange={(e) => updateItem(item.id, 'qty', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      <div className="w-2/3 relative">
                        <span className="absolute left-3 top-2.5 text-muted-foreground text-sm">$</span>
                        <Input 
                          type="number" 
                          min="0" 
                          step="0.01" 
                          placeholder="Price" 
                          className="pl-7"
                          value={item.price === 0 ? '' : item.price} 
                          onChange={(e) => updateItem(item.id, 'price', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                    </div>
                  </div>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon" 
                    className="h-9 w-9 text-destructive hover:text-destructive shrink-0" 
                    onClick={() => removeItem(item.id)}
                    disabled={items.length === 1}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Totals */}
          <div className="space-y-3 bg-muted p-4 rounded-lg">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground flex items-center gap-2">
                GST 
                <Input 
                  type="number" 
                  value={gstRate} 
                  onChange={(e) => setGstRate(parseFloat(e.target.value) || 0)} 
                  className="h-6 w-16 px-1 text-xs" 
                />%
              </span>
              <span>${gstAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <Separator className="bg-border/50" />
            <div className="flex justify-between font-semibold text-lg">
              <span>Total</span>
              <span>${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>

        <SheetFooter className="mt-6">
          <SheetClose asChild>
            <Button variant="outline">Cancel</Button>
          </SheetClose>
          <Button onClick={handleSave}>Create Invoice</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
