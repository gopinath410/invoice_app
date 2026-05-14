import * as React from 'react'
import { useState, useRef, useCallback, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { CreateInvoiceView } from '@/components/create-invoice-view'
import { CreateQuotationView } from '@/components/create-quotation-view'
import { CustomersView, type Customer } from '@/components/customers-view'
import { InvoiceTemplate } from '@/components/invoice-template'
import { downloadElementAsPDF } from '@/lib/downloadElementAsPDF'
import type { InvoicePDFData } from '@/lib/generateInvoicePDF'

// ── Mock data ──────────────────────────────────────────────────────────────────
const stats = [
  {
    id: 'revenue',
    label: 'Total Revenue',
    value: '₹48,295.00',
    change: '+12.5%',
    positive: true,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
  },
  {
    id: 'pending',
    label: 'Pending Payments',
    value: '₹9,840.00',
    change: '3 invoices',
    positive: false,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
  },
  {
    id: 'invoices',
    label: 'Total Invoices',
    value: '124',
    change: '+8 this month',
    positive: true,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
      </svg>
    ),
  },
  {
    id: 'paid',
    label: 'Paid This Month',
    value: '₹14,320.00',
    change: '+22.4%',
    positive: true,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
  },
]

const initialInvoices = [
  { id: 'INV-2024', client: 'Acme Corp', email: 'billing@acme.com', amount: '₹3,200.00', date: 'Apr 28, 2026', status: 'Paid' },
  { id: 'INV-2023', client: 'Globex Inc', email: 'accounts@globex.io', amount: '₹1,450.00', date: 'Apr 25, 2026', status: 'Pending' },
  { id: 'INV-2022', client: 'Initech LLC', email: 'pay@initech.com', amount: '₹5,800.00', date: 'Apr 22, 2026', status: 'Paid' },
  { id: 'INV-2021', client: 'Umbrella Co', email: 'finance@umbrella.net', amount: '₹920.00', date: 'Apr 18, 2026', status: 'Overdue' },
  { id: 'INV-2020', client: 'Hooli Tech', email: 'admin@hooli.com', amount: '₹2,670.00', date: 'Apr 15, 2026', status: 'Pending' },
  { id: 'INV-2019', client: 'Pied Piper', email: 'richard@pp.com', amount: '₹780.00', date: 'Apr 10, 2026', status: 'Paid' },
  { id: 'INV-2018', client: 'Dunder Mifflin', email: 'michael@dm.com', amount: '₹4,100.00', date: 'Apr 5, 2026', status: 'Overdue' },
]

const initialQuotations = [
  { id: 'QT-9001', client: 'Acme Corp', email: 'billing@acme.com', amount: '₹2,450.00', date: 'May 02, 2026', status: 'Draft', projectName: 'Office Supplies' },
  { id: 'QT-9002', client: 'Globex Inc', email: 'accounts@globex.io', amount: '₹8,200.00', date: 'May 01, 2026', status: 'Sent', projectName: 'Cloud Migration' },
]

const initialCustomers: Customer[] = [
  { id: '1', name: 'Acme Corp', email: 'billing@acme.com', phone: '555-0100', address: '123 Acme St, NY', totalBilled: '₹12,450.00' },
  { id: '2', name: 'Globex Inc', email: 'accounts@globex.io', phone: '555-0101', address: '456 Globex Blvd, CA', totalBilled: '₹8,200.00' },
  { id: '3', name: 'Initech LLC', email: 'pay@initech.com', phone: '555-0102', address: '789 Initech Way, TX', totalBilled: '₹5,800.00' },
  { id: '4', name: 'Umbrella Co', email: 'finance@umbrella.net', phone: '555-0103', address: '321 Umbrella Corp, Raccoon City', totalBilled: '₹920.00' },
]

const navItemsList = [
  {
    label: 'Dashboard',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
      </svg>
    ),
  },
  {
    label: 'Doc',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
      </svg>
    ),
    children: [
      {
        label: 'Quotation',
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
          </svg>
        ),
      },
      {
        label: 'Performance Invoice',
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
          </svg>
        ),
      },
      {
        label: 'Invoices',
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
          </svg>
        ),
      },
    ]
  },
  {
    label: 'Create Invoice',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
    ),
  },
  {
    label: 'Customers',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
      </svg>
    ),
  },
  {
    label: 'Products',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H2.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
      </svg>
    ),
  },
  {
    label: 'Payments',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V4.245c0-.754-.726-1.294-1.453-1.096A60.07 60.07 0 0 1 2.25 5.25m0 13.5v-13.5m0 13.5L19.5 21m-17.25-2.25L19.5 5.25" />
      </svg>
    ),
  },
  {
    label: 'Reports',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
      </svg>
    ),
  },
  {
    label: 'Settings',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
      </svg>
    ),
  },
]

const statusVariant: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  Paid: 'default',
  Pending: 'secondary',
  Overdue: 'destructive',
}

// ── Component ─────────────────────────────────────────────────────────────────
interface DashboardProps {
  onLogout: () => void
  user?: { name: string; email: string } | null
}

export function Dashboard({ onLogout, user }: DashboardProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeTab, setActiveTab] = useState('Dashboard')
  const [expandedFolders, setExpandedFolders] = useState<string[]>(['Doc'])

  const [invoiceList, setInvoiceList] = useState<any[]>([])
  const [quotationList, setQuotationList] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [recentView, setRecentView] = useState<'Invoices' | 'Quotations'>('Invoices')
  const [companyList, setCompanyList] = useState<any[]>([])

  const fetchCompanies = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:3000/api/companies')
      const data = await res.json()
      if (res.ok) setCompanyList(data)
    } catch (err) {
      console.error("Failed to fetch companies:", err)
    }
  }, [])

  const fetchQuotations = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:3000/api/quotations')
      const data = await res.json()
      if (res.ok) {
        const formatted = data.map((q: any) => ({
          ...q,
          id: q.number,
          client: q.customer?.name || '',
          email: q.customer?.email || '',
          clientAddress: q.customer?.address || '',
          customerGSTIN: q.customerGSTIN || q.customer?.gstin || '',
          amount: `₹${q.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          date: new Date(q.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        }))
        setQuotationList(formatted)
      }
    } catch (err) {
      console.error("Failed to fetch quotations:", err)
    }
  }, [])

  const fetchInvoices = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:3000/api/invoices')
      const data = await res.json()
      if (res.ok) {
        const formatted = data.map((inv: any) => ({
          ...inv,
          id: inv.number,
          client: inv.customer?.name || '',
          email: inv.customer?.email || '',
          clientAddress: inv.customer?.address || '',
          customerGSTIN: inv.customerGSTIN || inv.customer?.gstin || '',
          amount: `₹${inv.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          date: new Date(inv.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        }))
        setInvoiceList(formatted)
      }
    } catch (err) {
      console.error("Failed to fetch invoices:", err)
    }
  }, [])

  const fetchCustomers = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:3000/api/customers')
      const data = await res.json()
      if (res.ok) setCustomerList(data)
    } catch (err) {
      console.error("Failed to fetch customers:", err)
    }
  }, [])

  React.useEffect(() => {
    fetchQuotations()
    fetchInvoices()
    fetchCompanies()
    fetchCustomers()
  }, [fetchQuotations, fetchInvoices, fetchCompanies, fetchCustomers])

  const [customerList, setCustomerList] = useState<any[]>([])
  const [reviewInvoice, setReviewInvoice] = useState<any | null>(null)
  const [editingQuotation, setEditingQuotation] = useState<any | null>(null)
  const [downloading, setDownloading] = useState(false)

  // Hidden ref for html2canvas capture
  const invoiceTemplateRef = useRef<HTMLDivElement>(null)
  const [pdfData, setPdfData] = useState<InvoicePDFData | null>(null)

  const buildPDFData = useCallback((invoice: any): InvoicePDFData => {
    const rawAmount = parseFloat((invoice.amount || '0').replace(/[^0-9.]/g, '')) || 0
    const gstRate   = invoice.gstRate ?? 18
    const baseAmt   = rawAmount / (1 + gstRate / 100)
    const customer  = customerList.find(c => c.name === invoice.client)
    const isQuotation = invoice.id.startsWith('QT-')
    
    const company = companyList.find(c => c.name === invoice.companyName)
    let bankDetails;
    if (company && company.bankAccountName) {
      bankDetails = {
        bankAccountName: company.bankAccountName,
        bankAccountNo: company.bankAccountNo || '',
        bankIFSC: company.bankIFSC || '',
        bankName: company.bankName || '',
        bankBranch: company.bankBranch || ''
      }
    } else {
      const isDeoverse = (invoice.companyName || '').toLowerCase().includes('deo verse')
      bankDetails = isDeoverse
        ? {
            bankAccountName: 'Deo verse',
            bankAccountNo: '058921010000158',
            bankIFSC: 'UBIN0905895',
            bankName: 'Union Bank of India',
            bankBranch: 'EGMORE'
          }
        : {
            bankAccountName: 'Deo Verse',
            bankAccountNo: '924020023235550',
            bankIFSC: 'UTIB0000074',
            bankName: 'Axis Bank',
            bankBranch: 'Ramapuram'
          }
    }

    return {
      type: isQuotation ? 'QUOTATION' : 'INVOICE',
      number: invoice.id,
      date: invoice.date,
      paymentMode: '50% advance 50% instaltation',
      companyName: invoice.companyName || 'Deoverse',
      companyAddress: invoice.companyAddress || '40, Samayapuram Main Rd, Karambakkam, Samayapuram Nagar, Porur, Chennai, Tamilnadu - 600116',
      companyGSTIN: invoice.companyGSTIN || '33AAUFD7078H1ZY',
      customerName: invoice.client,
      customerAddress: invoice.clientAddress || customer?.address || '',
      customerGSTIN: invoice.customerGSTIN || customer?.gstin || '',
      projectName: invoice.projectName || '',
      items: invoice.items ?? [{ name: 'Services', hsnCode: '', unit: 'Nos', qty: 1, price: baseAmt, gstRate }],
      ...bankDetails,
      authorisedFor: invoice.companyName || 'Deoverse',
    }
  }, [customerList, companyList])

  const handleDownload = useCallback(async (invoice: any, action: 'save' | 'preview' = 'save') => {
    setDownloading(true)
    const data = buildPDFData(invoice)
    setPdfData(data)
    // Wait for next paint so the template is in the DOM and rendered
    await new Promise(r => setTimeout(r, 400))
    if (invoiceTemplateRef.current) {
      await downloadElementAsPDF(invoiceTemplateRef.current, `${invoice.id}.pdf`, action)
    }
    setDownloading(false)
  }, [buildPDFData])

  const handleAddCustomer = async (c: Customer) => {
    try {
      const res = await fetch('http://localhost:3000/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: c.name, email: c.email, phone: c.phone, address: c.address, gstin: c.gstin })
      })
      if (res.ok) fetchCustomers()
    } catch (err) {
      console.error(err)
    }
  }
  const handleUpdateCustomer = async (c: Customer) => {
    try {
      const res = await fetch('http://localhost:3000/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: c.name, email: c.email, phone: c.phone, address: c.address, gstin: c.gstin })
      })
      if (res.ok) fetchCustomers()
    } catch (err) {
      console.error(err)
    }
  }
  const handleDeleteCustomer = (id: string) => {
    setCustomerList(customerList.filter(cust => cust.id !== id))
  }

  const handleDelete = (id: string) => {
    setInvoiceList(prev => prev.filter(inv => inv.id !== id))
  }

  const handleAddInvoice = async (newInvoice: any) => {
    try {
      // First save customer
      const custRes = await fetch('http://localhost:3000/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: newInvoice.client,
          email: newInvoice.email,
          phone: newInvoice.phone || '',
          address: newInvoice.clientAddress || '',
          gstin: newInvoice.customerGSTIN || ''
        })
      })
      const customer = await custRes.json()

      // Then save invoice
      const res = await fetch('http://localhost:3000/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newInvoice, clientId: customer.id })
      })
      if (res.ok) {
        fetchInvoices()
        setActiveTab('Invoices')
      }
    } catch (err) {
      console.error("Failed to save invoice:", err)
      setInvoiceList(prev => [newInvoice, ...prev])
      setActiveTab('Invoices')
    }
  }

  const handleAddQuotation = async (newQuotation: any) => {
    try {
      // First save customer
      const custRes = await fetch('http://localhost:3000/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: newQuotation.client,
          email: newQuotation.email,
          phone: newQuotation.phone,
          address: newQuotation.clientAddress,
          gstin: newQuotation.customerGSTIN || ''
        })
      })
      const customer = await custRes.json()

      // Then save quotation
      const res = await fetch('http://localhost:3000/api/quotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newQuotation, clientId: customer.id })
      })
      if (res.ok) {
        fetchQuotations()
        setActiveTab('Quotation')
      }
    } catch (err) {
      console.error("Failed to save quotation:", err)
      // Fallback to local state if API fails
      setQuotationList(prev => [newQuotation, ...prev])
      setActiveTab('Quotation')
    }
  }

  const handleEdit = (id: string) => {
    console.log('Edit invoice', id)
    // Placeholder for edit functionality
  }

  const filteredInvoices = invoiceList.filter(inv => {
    const matchesSearch = inv.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'All'
      ? true
      : statusFilter === 'Paid'
        ? inv.status === 'Paid'
        : (inv.status === 'Pending' || inv.status === 'Overdue')
    return matchesSearch && matchesStatus
  })

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Page title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Good morning, {user?.name || 'User'} 👋</h2>
        <p className="text-sm text-muted-foreground mt-1">Here's what's happening with your business today.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.id} className="relative overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-medium uppercase tracking-wide">
                  {stat.label}
                </CardDescription>
                <span className="text-muted-foreground">{stat.icon}</span>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className={`text-xs mt-1 ${stat.positive ? 'text-emerald-500' : 'text-amber-500'}`}>
                {stat.change} {stat.positive ? '↑' : ''}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div className="flex items-center gap-4">
            <div>
              <CardTitle className="text-base">Recent {recentView}</CardTitle>
              <CardDescription className="text-xs mt-0.5">Your latest 7 {recentView.toLowerCase()}</CardDescription>
            </div>
            <Select value={recentView} onValueChange={(v: any) => setRecentView(v)}>
              <SelectTrigger className="w-[140px] h-8 text-xs">
                <SelectValue placeholder="View type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Invoices">Invoices</SelectItem>
                <SelectItem value="Quotations">Quotations</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 gap-1")}>
                <svg xmlns="http://www.w3.org/2000/svg" className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                New
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setActiveTab('Create Invoice')}>
                  New Invoice
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setActiveTab('Create Quotation')}>
                  New Quotation
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="sm" onClick={() => setActiveTab(recentView === 'Invoices' ? 'Invoices' : 'Quotation')} className="h-8 text-xs">
              View all
            </Button>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6 text-xs">{recentView.slice(0, -1)}</TableHead>
                <TableHead className="text-xs">Client</TableHead>
                <TableHead className="text-xs hidden md:table-cell">Date</TableHead>
                <TableHead className="text-xs text-right">Amount</TableHead>
                <TableHead className="text-xs text-right pr-6">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(recentView === 'Invoices' ? invoiceList : quotationList).slice(0, 7).map((item) => (
                <TableRow key={item.id} className="cursor-pointer group hover:bg-muted/50 transition-colors" onClick={() => setReviewInvoice(item)}>
                  <TableCell className="pl-6 font-mono text-xs font-medium">{item.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-7">
                        <AvatarFallback className="text-[10px]">
                          {item.client.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium leading-none group-hover:text-primary transition-colors">{item.client}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 hidden sm:block">{item.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground hidden md:table-cell">{item.date}</TableCell>
                  <TableCell className="text-right text-sm font-semibold">{item.amount}</TableCell>
                  <TableCell className="text-right pr-6">
                    <Badge variant={statusVariant[item.status] ?? (item.status === 'Accepted' ? 'default' : 'secondary')} className="text-xs">
                      {item.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {(recentView === 'Invoices' ? invoiceList : quotationList).length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                    No {recentView.toLowerCase()} found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )

  const renderInvoices = () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Invoices</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage your invoices and track payments.</p>
        </div>
        <Button className="gap-2" size="sm" onClick={() => setActiveTab('Create Invoice')}>
          <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Invoice
        </Button>
      </div>

      <Card>
        <CardHeader className="p-4 border-b">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <Input
              placeholder="Search by client, ID, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Invoices</SelectItem>
                <SelectItem value="Paid">Paid</SelectItem>
                <SelectItem value="Unpaid">Unpaid (Pending/Overdue)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6 text-xs">Invoice</TableHead>
                <TableHead className="text-xs">Client</TableHead>
                <TableHead className="text-xs hidden md:table-cell">Date</TableHead>
                <TableHead className="text-xs text-right">Amount</TableHead>
                <TableHead className="text-xs text-center">Status</TableHead>
                <TableHead className="text-xs text-right pr-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No invoices found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredInvoices.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="pl-6 font-mono text-xs font-medium">{inv.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-7">
                          <AvatarFallback className="text-[10px]">
                            {inv.client.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium leading-none">{inv.client}</p>
                          <p className="text-xs text-muted-foreground mt-0.5 hidden sm:block">{inv.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground hidden md:table-cell">{inv.date}</TableCell>
                    <TableCell className="text-right text-sm font-semibold">{inv.amount}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={statusVariant[inv.status] ?? 'outline'} className="text-xs">
                        {inv.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <DropdownMenu>
                        <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "h-8 w-8 p-0")}>
                          <span className="sr-only">Open menu</span>
                          <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                          </svg>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setReviewInvoice(inv)}>
                            Review
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDownload(inv)}>
                            Download
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEdit(inv.id)}>
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete(inv.id)}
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
    </div>
  )

  const renderQuotations = () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Quotations</h2>
          <p className="text-sm text-muted-foreground mt-1">Create and manage your professional estimates.</p>
        </div>
        <Button className="gap-2" size="sm" onClick={() => setActiveTab('Create Quotation')}>
          <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Quotation
        </Button>
      </div>

      <Card>
        <CardHeader className="p-4 border-b">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <Input
              placeholder="Search by client, ID, or project..."
              className="max-w-sm"
            />
            <Select defaultValue="All">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Quotations</SelectItem>
                <SelectItem value="Draft">Draft</SelectItem>
                <SelectItem value="Sent">Sent</SelectItem>
                <SelectItem value="Accepted">Accepted</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6 text-xs">Quotation</TableHead>
                <TableHead className="text-xs">Client</TableHead>
                <TableHead className="text-xs">Project</TableHead>
                <TableHead className="text-xs hidden md:table-cell">Date</TableHead>
                <TableHead className="text-xs text-right">Amount</TableHead>
                <TableHead className="text-xs text-center">Status</TableHead>
                <TableHead className="text-xs text-right pr-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quotationList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No quotations found.
                  </TableCell>
                </TableRow>
              ) : (
                quotationList.map((qt) => (
                  <TableRow key={qt.id}>
                    <TableCell className="pl-6 font-mono text-xs font-medium">{qt.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-7">
                          <AvatarFallback className="text-[10px]">
                            {qt.client.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium leading-none">{qt.client}</p>
                          <p className="text-xs text-muted-foreground mt-0.5 hidden sm:block">{qt.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{qt.projectName || '-'}</TableCell>
                    <TableCell className="text-xs text-muted-foreground hidden md:table-cell">{qt.date}</TableCell>
                    <TableCell className="text-right text-sm font-semibold">{qt.amount}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={qt.status === 'Accepted' ? 'default' : 'secondary'} className="text-xs">
                        {qt.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <DropdownMenu>
                        <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "h-8 w-8 p-0")}>
                          <span className="sr-only">Open menu</span>
                          <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                          </svg>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setReviewInvoice(qt)}>
                            Review
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDownload(qt)}>
                            Download PDF
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            setEditingQuotation(qt)
                            setActiveTab('Create Quotation')
                          }}>
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setQuotationList(prev => prev.filter(q => q.id !== qt.id))}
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
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">

      {/* ── Sidebar ── */}
      <aside
        className={`flex flex-col border-r border-border bg-card transition-all duration-300 ${sidebarOpen ? 'w-56' : 'w-16'} flex-shrink-0`}
      >
        {/* Logo */}
        <div className="flex h-14 items-center gap-2 px-4 border-b border-border">
          <svg xmlns="http://www.w3.org/2000/svg" className="size-6 flex-shrink-0 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
          </svg>
          {sidebarOpen && <span className="font-semibold text-sm tracking-tight truncate">InvoiceApp</span>}
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1 p-2 flex-1 overflow-y-auto">
          {(navItemsList as any[]).map((item) => {
            const hasChildren = item.children && item.children.length > 0;
            const isExpanded = expandedFolders.includes(item.label);

            if (hasChildren) {
              return (
                <div key={item.label} className="flex flex-col gap-1">
                  <button
                    onClick={() => {
                      if (!sidebarOpen) setSidebarOpen(true);
                      setExpandedFolders(prev => 
                        prev.includes(item.label) 
                          ? prev.filter(f => f !== item.label) 
                          : [...prev, item.label]
                      );
                    }}
                    className={`flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors w-full text-left
                      text-muted-foreground hover:bg-accent hover:text-accent-foreground`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex-shrink-0">{item.icon}</span>
                      {sidebarOpen && <span className="truncate">{item.label}</span>}
                    </div>
                    {sidebarOpen && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`size-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                      </svg>
                    )}
                  </button>
                  {isExpanded && sidebarOpen && (
                    <div className="flex flex-col gap-1 ml-4 pl-3 border-l border-border/50">
                      {item.children.map((child: any) => (
                        <button
                          key={child.label}
                          onClick={() => setActiveTab(child.label)}
                          className={`flex items-center gap-3 rounded-md px-3 py-1.5 text-xs font-medium transition-colors w-full text-left
                            ${activeTab === child.label
                              ? 'bg-primary text-primary-foreground'
                              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                            }`}
                        >
                          <span className="flex-shrink-0">{child.icon}</span>
                          <span className="truncate">{child.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <button
                key={item.label}
                onClick={() => setActiveTab(item.label)}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors w-full text-left
                  ${activeTab === item.label
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  }`}
              >
                <span className="flex-shrink-0">{item.icon}</span>
                {sidebarOpen && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* User */}
        <div className="border-t border-border p-2">
          <button
            onClick={onLogout}
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors w-full text-left"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="size-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 9V5.25A2.25 2.25 0 0 1 10.5 3h6a2.25 2.25 0 0 1 2.25 2.25v13.5A2.25 2.25 0 0 1 16.5 21h-6a2.25 2.25 0 0 1-2.25-2.25V15M12 9l3 3m0 0-3 3m3-3H2.25" />
            </svg>
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex flex-1 flex-col overflow-hidden">

        {/* Header */}
        <header className="flex h-14 items-center justify-between border-b border-border bg-card px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
              aria-label="Toggle sidebar"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
            <h1 className="text-sm font-semibold">{activeTab}</h1>
          </div>

          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger className={cn(buttonVariants({ size: "sm" }), "gap-2 bg-primary shadow-md hover:shadow-lg transition-all")}>
                <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                New
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => setActiveTab('Create Invoice')} className="gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="size-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                  </svg>
                  New Invoice
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setActiveTab('Create Quotation')} className="gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="size-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                  </svg>
                  New Quotation
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Avatar className="size-8 border border-border">
              <AvatarFallback className="text-xs bg-muted">
                {user?.name ? user.name.slice(0, 2).toUpperCase() : 'JD'}
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-muted/10">
          {activeTab === 'Dashboard' && renderOverview()}
          {activeTab === 'Invoices' && renderInvoices()}
          {activeTab === 'Quotation' && renderQuotations()}
          {activeTab === 'Create Invoice' && (
            <CreateInvoiceView
              customers={customerList}
              onSave={handleAddInvoice}
              onCancel={() => setActiveTab('Invoices')}
            />
          )}
          {activeTab === 'Create Quotation' && (
            <CreateQuotationView 
              customers={customerList}
              initialData={editingQuotation}
              onSave={(q) => {
                if (editingQuotation) {
                  setQuotationList(prev => prev.map(item => item.id === q.id ? q : item))
                } else {
                  handleAddQuotation(q)
                }
                setEditingQuotation(null)
              } }
              onCancel={() => {
                setActiveTab('Quotation')
                setEditingQuotation(null)
              }}
            />
          )}
          {activeTab === 'Customers' && (
            <CustomersView
              customers={customerList}
              invoices={invoiceList}
              onAddCustomer={handleAddCustomer}
              onUpdateCustomer={handleUpdateCustomer}
              onDeleteCustomer={handleDeleteCustomer}
            />
          )}
          {activeTab !== 'Dashboard' && activeTab !== 'Invoices' && activeTab !== 'Quotation' && activeTab !== 'Create Invoice' && activeTab !== 'Create Quotation' && activeTab !== 'Customers' && (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <p>{activeTab} module coming soon.</p>
            </div>
          )}
        </main>
      </div>

      <Dialog open={!!reviewInvoice} onOpenChange={(open) => !open && setReviewInvoice(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Invoice</DialogTitle>
            <DialogDescription>Invoice details for {reviewInvoice?.id}</DialogDescription>
          </DialogHeader>
          {reviewInvoice && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Client</p>
                  <p className="font-medium">{reviewInvoice.client}</p>
                  <p className="text-sm text-muted-foreground mt-1">{reviewInvoice.email}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="text-2xl font-bold">{reviewInvoice.amount}</p>
                  <Badge variant={statusVariant[reviewInvoice.status] ?? 'outline'} className="mt-1">
                    {reviewInvoice.status}
                  </Badge>
                </div>
              </div>
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Issue Date</span>
                <span>{reviewInvoice.date}</span>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setReviewInvoice(null)}>Close</Button>
            <Button
              variant="secondary"
              disabled={downloading}
              onClick={async () => {
                await handleDownload(reviewInvoice, 'preview')
              }}
            >
              {downloading ? 'Preparing…' : 'Preview PDF'}
            </Button>
            <Button
              disabled={downloading}
              onClick={async () => {
                await handleDownload(reviewInvoice, 'save')
                setReviewInvoice(null)
              }}
            >
              {downloading ? 'Generating…' : 'Download PDF'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Hidden invoice template for PDF capture ── */}
      {pdfData && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: '-9999px',
            zIndex: -1,
            background: '#fff',
          }}
        >
          <InvoiceTemplate ref={invoiceTemplateRef} data={pdfData} />
        </div>
      )}
    </div>
  )
}
