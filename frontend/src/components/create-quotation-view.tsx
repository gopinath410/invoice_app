import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

interface QuotationItem {
  id: string
  name: string
  qty: number
  price: number
}

interface CreateQuotationViewProps {
  customers: any[]
  onSave: (quotation: any) => void
  onCancel: () => void
  initialData?: any
}

export function CreateQuotationView({ customers, onSave, onCancel, initialData }: CreateQuotationViewProps) {
  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [clientAddress, setClientAddress] = useState('')
  const [clientGst, setClientGst] = useState('')
  const [projectName, setProjectName] = useState('')
  const [items, setItems] = useState<QuotationItem[]>([
    { id: '1', name: '', qty: 1, price: 0 }
  ])
  const [companyName, setCompanyName] = useState('')
  const [companyAddress, setCompanyAddress] = useState('')
  const [companyGst, setCompanyGst] = useState('')
  const [gstRate, setGstRate] = useState(18) // 18% default GST for Quotations
  const [companyOptions, setCompanyOptions] = useState<any[]>([])

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await fetch('http://localhost:3000/api/companies')
        const data = await res.json()
        if (res.ok) {
          setCompanyOptions(data)
        }
      } catch (err) {
        console.error("Failed to fetch companies:", err)
      }
    }
    fetchCompanies()
  }, [])

  useEffect(() => {
    if (initialData) {
      setCompanyName(initialData.companyName || '')
      setCompanyAddress(initialData.companyAddress || '')
      setCompanyGst(initialData.companyGSTIN || '')
      setProjectName(initialData.projectName || '')
      setGstRate(initialData.gstRate || 18)
      
      const client = customers.find(c => c.name === initialData.client)
      if (client) {
        setClientName(client.name)
        setClientEmail(client.email || '')
        setClientPhone(client.phone || '')
        setClientAddress(client.address || '')
        setClientGst(initialData.customerGSTIN || client.gstin || '')
      } else {
        setClientName(initialData.client || '')
        setClientEmail(initialData.email || '')
        setClientPhone('')
        setClientAddress('')
        setClientGst(initialData.customerGSTIN || '')
      }
      
      if (initialData.items && initialData.items.length > 0) {
        setItems(initialData.items.map((item: any, i: number) => ({
          id: Math.random().toString(),
          name: item.name,
          qty: item.qty,
          price: item.price
        })))
      }
    }
  }, [initialData, customers])

  const handleCompanyChange = (name: string) => {
    setCompanyName(name)
    
    // Find the first matching company entry to get the GST number
    const companyData = companyOptions.find(c => c.name === name)
    
    if (companyData) {
      setCompanyGst(companyData.gstin)
      
      // Also auto-select the address if there's only one
      const options = companyOptions.filter(c => c.name === name)
      if (options.length === 1) {
        setCompanyAddress(options[0].address)
      } else {
        setCompanyAddress('')
      }
    } else {
      setCompanyGst('')
      setCompanyAddress('')
    }
  }

  const handleAddressChange = (addressValue: string) => {
    setCompanyAddress(addressValue)
    // We already have the GST from the company selection, 
    // but we can update it if the specific address has a different GST
    const match = companyOptions.find(c => 
      c.name === companyName && 
      c.address.trim() === addressValue.trim()
    )
    if (match) {
      setCompanyGst(match.gstin)
    }
  }

  // Auto-fill client details from existing customers when name is selected
  const handleClientNameChange = (value: string) => {
    setClientName(value)
    const existing = customers.find(c => c.name.toLowerCase() === value.toLowerCase())
    if (existing) {
      setClientEmail(existing.email || '')
      setClientPhone(existing.phone || '')
      setClientAddress(existing.address || '')
      setClientGst(existing.gstin || '')
    }
  }

  const addItem = () => {
    setItems([...items, { id: Math.random().toString(), name: '', qty: 1, price: 0 }])
  }

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id))
    }
  }

  const updateItem = (id: string, field: keyof QuotationItem, value: string | number) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item))
  }

  const subtotal = items.reduce((acc, item) => acc + (item.qty * item.price), 0)
  const gstAmount = subtotal * (gstRate / 100)
  const total = subtotal + gstAmount

  const handleSave = async () => {
    if (!clientName) {
      alert("Please enter a customer name")
      return
    }

    // Save/Update customer in DB
    try {
      await fetch('http://localhost:3000/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: clientName,
          email: clientEmail,
          phone: clientPhone,
          address: clientAddress,
          gstin: clientGst
        })
      })
    } catch (err) {
      console.error("Failed to save customer:", err)
    }

    const newQuotation = {
      ...initialData,
      id: initialData?.id || `QT-${Math.floor(1000 + Math.random() * 9000)}`,
      companyName,
      companyAddress,
      companyGSTIN: companyGst,
      client: clientName,
      email: clientEmail,
      phone: clientPhone,
      clientAddress: clientAddress,
      customerGSTIN: clientGst,
      projectName,
      amount: `₹${total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      date: initialData?.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: initialData?.status || 'Draft',
      gstRate,
      items: items.map(item => ({
        name: item.name,
        hsnCode: '',
        unit: 'Nos',
        qty: item.qty,
        price: item.price,
        gstRate,
      })),
    }

    onSave(newQuotation)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            {initialData ? 'Edit Quotation' : 'Create Quotation'}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {initialData ? `Updating quotation ${initialData.id}` : 'Generate a professional estimate for your client.'}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
            {initialData ? 'Update & Save' : 'Create & Save'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card className="border-primary/40 shadow-2xl overflow-hidden">
            <CardHeader className="bg-primary/5 pb-6 border-b border-primary/10">
              <CardTitle className="text-xl">Quotation Details</CardTitle>
              <CardDescription>Customer and project information.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              {/* Company Details Section */}
              <div className="bg-muted/30 p-6 rounded-xl border border-primary/10 space-y-5">
                <h3 className="text-sm font-bold text-primary uppercase tracking-widest">Company Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">Select Company Name</Label>
                    <Select value={companyName} onValueChange={handleCompanyChange}>
                      <SelectTrigger className="w-full bg-background border-primary/20">
                        <SelectValue placeholder="Choose Company" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from(new Set(companyOptions.map(c => c.name))).map(name => (
                          <SelectItem key={name} value={name}>{name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">Company GST Number</Label>
                    <Input 
                      value={companyGst} 
                      disabled 
                      className="bg-muted/50 border-primary/10 font-mono text-xs cursor-not-allowed"
                      placeholder="GST automatically populated"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Company Address</Label>
                  <Input 
                    value={companyAddress} 
                    disabled 
                    className="bg-muted/50 border-primary/10 cursor-not-allowed"
                    placeholder="Address automatically populated"
                  />
                </div>
              </div>

              <Separator className="bg-primary/10" />

              <div className="bg-muted/30 p-6 rounded-xl border border-primary/10 space-y-5">
                <h3 className="text-sm font-bold text-primary uppercase tracking-widest">Client Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">Customer Name</Label>
                    <Input 
                      placeholder="Enter or select customer name" 
                      value={clientName}
                      onChange={(e) => handleClientNameChange(e.target.value)}
                      list="customer-suggestions"
                      className="bg-background border-primary/10"
                    />
                    <datalist id="customer-suggestions">
                      {customers.map(c => (
                        <option key={c.id} value={c.name} />
                      ))}
                    </datalist>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">Email</Label>
                    <Input 
                      placeholder="Enter email" 
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      className="bg-background border-primary/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">Phone</Label>
                    <Input 
                      placeholder="10-digit mobile number" 
                      value={clientPhone}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
                        setClientPhone(digits)
                      }}
                      inputMode="numeric"
                      maxLength={10}
                      className="bg-background border-primary/10"
                    />
                    {clientPhone.length > 0 && clientPhone.length < 10 && (
                      <p className="text-[10px] text-amber-500">{10 - clientPhone.length} more digit{10 - clientPhone.length !== 1 ? 's' : ''} required</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">Project Name</Label>
                    <Input 
                      id="projectName"
                      placeholder="e.g. Website Redesign" 
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      className="bg-background border-primary/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">Customer GSTIN</Label>
                    <Input 
                      placeholder="e.g. 33AAMCD6062C1ZQ" 
                      value={clientGst}
                      onChange={(e) => {
                        const raw = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15)
                        setClientGst(raw)
                      }}
                      maxLength={15}
                      className="bg-background border-primary/10 font-mono text-xs uppercase tracking-widest"
                    />
                    <p className="text-[10px] text-muted-foreground">
                      Format: 2 digits + 10 chars + 1 digit + 1 letter + 1 char &nbsp;·&nbsp; {clientGst.length}/15
                    </p>
                    {clientGst.length === 15 && !/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}\d{1}[Z]{1}[A-Z0-9]{1}$/.test(clientGst) && (
                      <p className="text-[10px] text-amber-500">⚠ GSTIN format looks incorrect</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Address</Label>
                  <Input 
                    placeholder="Enter full address" 
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    className="bg-background border-primary/10"
                  />
                </div>
              </div>

            <Separator />

              {/* Items */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Line Items</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addItem} className="h-8 gap-1 border-primary/30 text-primary hover:bg-primary/10">
                    <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    Add Item
                  </Button>
                </div>

                <div className="space-y-3">
                  {items.map((item, index) => (
                    <div key={item.id} className="flex gap-3 items-start relative p-4 border rounded-xl bg-muted/30 backdrop-blur-sm transition-all hover:border-primary/30 group">
                      <div className="flex-1 space-y-3">
                        <Input 
                          placeholder="Item description" 
                          value={item.name} 
                          onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                          className="bg-background border-none shadow-none focus-visible:ring-1 focus-visible:ring-primary/30"
                        />
                        <div className="flex gap-3">
                          <div className="w-1/3">
                            <Label className="text-[10px] uppercase text-muted-foreground ml-1">Qty</Label>
                            <Input 
                              type="number" 
                              min="1" 
                              value={item.qty || ''} 
                              onChange={(e) => updateItem(item.id, 'qty', parseFloat(e.target.value) || 0)}
                              className="bg-background h-8 mt-1"
                            />
                          </div>
                          <div className="w-2/3">
                            <Label className="text-[10px] uppercase text-muted-foreground ml-1">Unit Price</Label>
                            <div className="relative mt-1">
                              <span className="absolute left-3 top-1.5 text-muted-foreground text-sm">₹</span>
                              <Input 
                                type="number" 
                                min="0" 
                                step="0.01" 
                                className="pl-7 bg-background h-8"
                                value={item.price === 0 ? '' : item.price} 
                                onChange={(e) => updateItem(item.id, 'price', parseFloat(e.target.value) || 0)}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 mt-6" 
                        onClick={() => removeItem(item.id)}
                        disabled={items.length === 1}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                        </svg>
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Totals */}
        <div className="md:col-span-1 space-y-6">
          <Card className="sticky top-6 border-primary/20 shadow-xl bg-card/50 backdrop-blur-md">
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  GST 
                  <Input 
                    type="number" 
                    value={gstRate} 
                    onChange={(e) => setGstRate(parseFloat(e.target.value) || 0)} 
                    className="h-7 w-16 px-2 py-0 text-xs text-right bg-background border-primary/20" 
                  />%
                </span>
                <span className="font-medium">₹{gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <Separator className="bg-primary/10" />
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Total Amount</p>
                  <p className="text-3xl font-bold text-primary">₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
              </div>
              
              <Button className="w-full mt-6 h-12 text-lg font-semibold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95" onClick={handleSave}>
                {initialData ? 'Update Quotation' : 'Create Quotation'}
              </Button>
              <p className="text-[10px] text-center text-muted-foreground px-4">
                Clicking create will generate a quotation number and save it to your records.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
