import jsPDF from 'jspdf'

// ── Types ─────────────────────────────────────────────────────────────────────
export interface InvoiceItem {
  name: string
  hsnCode?: string
  unit?: string
  qty: number
  price: number
  gstRate: number // e.g. 18 for 18%
}

export interface InvoicePDFData {
  type: 'INVOICE' | 'QUOTATION'
  number: string
  date: string
  paymentMode?: string

  companyName: string
  companyAddress: string
  companyGSTIN: string

  customerName: string
  customerAddress: string
  customerGSTIN?: string

  projectName?: string
  items: InvoiceItem[]

  bankAccountName?: string
  bankAccountNo?: string
  bankIFSC?: string
  bankName?: string
  bankBranch?: string
  authorisedFor?: string
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function numberToWords(amount: number): string {
  const ones = [
    '', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE',
    'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN',
    'SEVENTEEN', 'EIGHTEEN', 'NINETEEN',
  ]
  const tens = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY']

  function convertHundreds(n: number): string {
    let result = ''
    if (n >= 100) { result += ones[Math.floor(n / 100)] + ' HUNDRED '; n %= 100 }
    if (n >= 20)  { result += tens[Math.floor(n / 10)] + ' '; n %= 10 }
    if (n > 0)    { result += ones[n] + ' ' }
    return result
  }

  const rupees = Math.floor(amount)
  const paise  = Math.round((amount - rupees) * 100)
  if (rupees === 0) return 'ZERO ONLY'

  let words = ''
  if (rupees >= 10000000) {
    words += convertHundreds(Math.floor(rupees / 10000000)) + 'CRORE '
    const r = rupees % 10000000
    if (r >= 100000) words += convertHundreds(Math.floor(r / 100000)) + 'LAKH '
    const r2 = r % 100000
    if (r2 >= 1000)  words += convertHundreds(Math.floor(r2 / 1000)) + 'THOUSAND '
    const r3 = r2 % 1000
    if (r3 > 0)      words += convertHundreds(r3)
  } else if (rupees >= 100000) {
    words += convertHundreds(Math.floor(rupees / 100000)) + 'LAKH '
    const r = rupees % 100000
    if (r >= 1000) words += convertHundreds(Math.floor(r / 1000)) + 'THOUSAND '
    const r2 = r % 1000
    if (r2 > 0) words += convertHundreds(r2)
  } else if (rupees >= 1000) {
    words += convertHundreds(Math.floor(rupees / 1000)) + 'THOUSAND '
    const r = rupees % 1000
    if (r > 0) words += convertHundreds(r)
  } else {
    words += convertHundreds(rupees)
  }

  words = words.trim()
  if (paise > 0) words += ` AND ${convertHundreds(paise).trim()} PAISE`
  return words + ' ONLY'
}

function fmt(n: number): string {
  return n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// ── Colors (typed tuples) ─────────────────────────────────────────────────────
type RGB = [number, number, number]
const C = {
  black:      [0, 0, 0]           as RGB,
  white:      [255, 255, 255]     as RGB,
  blue:       [0, 0, 200]         as RGB,   // data value blue (matching image)
  darkText:   [20, 20, 20]        as RGB,
  grayBorder: [160, 160, 160]     as RGB,
  tableHdr:   [238, 238, 238]     as RGB,   // light gray header background
  rowAlt:     [248, 250, 255]     as RGB,   // alternate row tint
  taxBold:    [235, 235, 235]     as RGB,   // total-after-tax row bg
  footerGray: [120, 120, 120]     as RGB,
  logoPurple: [55, 25, 95]        as RGB,   // logo background dark purple
  logoGreen:  [40, 180, 80]       as RGB,   // logo green highlight
}

// ── Draw a bordered rectangle helper ─────────────────────────────────────────
function rect(
  doc: jsPDF,
  x: number, y: number, w: number, h: number,
  fill?: RGB, stroke?: RGB, lineW = 0.3, rounded = 0,
) {
  if (fill)   { doc.setFillColor(...fill);   }
  if (stroke) { doc.setDrawColor(...stroke); doc.setLineWidth(lineW) }
  if (rounded > 0) {
    doc.roundedRect(x, y, w, h, rounded, rounded, fill && stroke ? 'FD' : fill ? 'F' : 'D')
  } else {
    doc.rect(x, y, w, h, fill && stroke ? 'FD' : fill ? 'F' : 'D')
  }
}

// ── Draw bold+normal label-value pair on same line ─────────────────────────--
function labelValue(
  doc: jsPDF,
  lx: number, y: number,
  label: string, value: string,
  labelColor: RGB, valueColor: RGB,
  fontSize = 8.5,
) {
  doc.setFontSize(fontSize)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...labelColor)
  doc.text(label, lx, y)
  const lw = doc.getTextWidth(label)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...valueColor)
  doc.text('  ' + value, lx + lw, y)
}

// ── Main PDF Generator ────────────────────────────────────────────────────────
export function generateInvoicePDF(data: InvoicePDFData) {
  const doc    = new jsPDF({ unit: 'mm', format: 'a4' })
  const PAGE_W = 210
  const PAGE_H = 297
  const OUTER  = 8     // outer border inset
  const M      = 14    // left/right content margin
  const CW     = PAGE_W - M * 2  // content width = 182mm

  // ── Outer document border ─────────────────────────────────────────────────
  doc.setDrawColor(...C.black)
  doc.setLineWidth(0.5)
  doc.rect(OUTER, OUTER, PAGE_W - OUTER * 2, PAGE_H - OUTER * 2, 'D')

  let y = 18

  // ── LOGO (DEO verse oval) ─────────────────────────────────────────────────
  // Outer dark-purple ellipse
  const lx = M, ly = y, lw = 34, lh = 18
  doc.setFillColor(...C.logoPurple)
  doc.ellipse(lx + lw / 2, ly + lh / 2, lw / 2, lh / 2, 'F')

  // Inner green ellipse (left portion shine)
  doc.setFillColor(...C.logoGreen)
  doc.ellipse(lx + lw / 2 - 1, ly + lh / 2 - 1, lw / 2 - 6, lh / 2 - 5, 'F')

  // "DEO" text bold white
  doc.setTextColor(...C.white)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('DEO', lx + lw / 2, ly + lh / 2 + 1.5, { align: 'center' })

  // "verse" text small white below
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(5.5)
  doc.text('verse', lx + lw / 2, ly + lh / 2 + 6, { align: 'center' })

  // ── Document type + meta (right-aligned) ──────────────────────────────────
  const rx = PAGE_W - M

  // "QUOTATION" / "INVOICE" — large bold black
  doc.setTextColor(...C.black)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(22)
  doc.text(data.type, rx, y + 5, { align: 'right' })

  // Sub-lines in blue
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...C.blue)
  doc.text(`${data.type} No: ${data.number}`, rx, y + 12, { align: 'right' })
  doc.text(`Date: ${data.date}`,              rx, y + 18, { align: 'right' })
  if (data.paymentMode) {
    doc.text(`Payment Mode: ${data.paymentMode}`, rx, y + 24, { align: 'right' })
  }

  y += 36

  // ── Company + Customer boxes ──────────────────────────────────────────────
  const BOX_W = (CW - 5) / 2   // two boxes with 5mm gap
  const BOX_H = 48

  // Company box
  rect(doc, M, y, BOX_W, BOX_H, C.white, C.grayBorder, 0.3, 2)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  doc.setTextColor(...C.darkText)
  doc.text('Company Details', M + 4, y + 8)

  labelValue(doc, M + 4, y + 16, 'Name:', data.companyName, C.darkText, C.darkText)

  // Address (wraps)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.setTextColor(...C.darkText)
  doc.text('Address:', M + 4, y + 23)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...C.blue)
  const compAddrLines = doc.splitTextToSize(data.companyAddress, BOX_W - 28)
  doc.text(compAddrLines, M + 22, y + 23)

  // GSTIN
  const gstinY = y + 23 + compAddrLines.length * 4.5 + 1
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...C.darkText)
  doc.text('GSTIN:', M + 4, gstinY)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...C.darkText)
  doc.text('   ' + data.companyGSTIN, M + 4 + doc.getTextWidth('GSTIN:'), gstinY)

  // Customer box
  const CX = M + BOX_W + 5
  rect(doc, CX, y, BOX_W, BOX_H, C.white, C.grayBorder, 0.3, 2)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  doc.setTextColor(...C.darkText)
  doc.text('Customer Details', CX + 4, y + 8)

  // Customer name — bold blue
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.setTextColor(...C.darkText)
  doc.text('Name:', CX + 4, y + 16)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...C.blue)
  doc.text('  ' + data.customerName, CX + 4 + doc.getTextWidth('Name:'), y + 16)

  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...C.darkText)
  doc.text('Address:', CX + 4, y + 23)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...C.blue)
  const custAddrLines = doc.splitTextToSize(data.customerAddress, BOX_W - 28)
  doc.text(custAddrLines, CX + 22, y + 23)

  if (data.customerGSTIN) {
    const cgY = y + 23 + custAddrLines.length * 4.5 + 1
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...C.darkText)
    doc.text('GSTIN:', CX + 4, cgY)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...C.darkText)
    doc.text('   ' + data.customerGSTIN, CX + 4 + doc.getTextWidth('GSTIN:'), cgY)
  }

  y += BOX_H + 8

  // ── Project name ─────────────────────────────────────────────────────────
  if (data.projectName) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    doc.setTextColor(...C.darkText)
    doc.text('Project Name: ', M, y)
    doc.setFont('helvetica', 'normal')
    doc.text(data.projectName, M + doc.getTextWidth('Project Name: '), y)
    y += 7
  }

  // ── Items Table ───────────────────────────────────────────────────────────
  // Column definitions (x offset from M, width)
  type ColDef = { x: number; w: number }
  const COL: Record<string, ColDef> = {
    sno:   { x: M,       w: 12  },
    scope: { x: M + 12,  w: 48  },
    hsn:   { x: M + 60,  w: 26  },
    unit:  { x: M + 86,  w: 18  },
    qty:   { x: M + 104, w: 16  },
    rate:  { x: M + 120, w: 26  },
    gst:   { x: M + 146, w: 16  },
    total: { x: M + 162, w: CW - 162 }, // remaining
  }

  const TH = 9   // table header height
  const TR = 8   // table row height

  // Header row background
  rect(doc, M, y, CW, TH, C.tableHdr, C.grayBorder, 0.3)

  // Draw vertical column separators across header
  const colKeys = ['sno','scope','hsn','unit','qty','rate','gst','total'] as const
  colKeys.slice(0, -1).forEach(k => {
    const c = COL[k]
    doc.setDrawColor(...C.grayBorder)
    doc.setLineWidth(0.2)
    doc.line(c.x + c.w, y, c.x + c.w, y + TH)
  })

  // Header labels
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.setTextColor(...C.darkText)
  const HEADERS: { key: string; label: string; right?: boolean }[] = [
    { key: 'sno',   label: 'S.no'          },
    { key: 'scope', label: 'Project Scope' },
    { key: 'hsn',   label: 'HSN Code'      },
    { key: 'unit',  label: 'Unit'          },
    { key: 'qty',   label: 'Qty'           },
    { key: 'rate',  label: 'Rate'          },
    { key: 'gst',   label: 'GST %'         },
    { key: 'total', label: 'Total', right: true },
  ]
  HEADERS.forEach(h => {
    const c = COL[h.key]
    if (h.right) {
      doc.text(h.label, c.x + c.w - 2, y + 6, { align: 'right' })
    } else {
      doc.text(h.label, c.x + 3, y + 6)
    }
  })

  y += TH

  // Data rows
  let subtotal = 0
  let totalGST = 0

  data.items.forEach((item, i) => {
    const lineAmt = item.qty * item.price
    const gstAmt  = lineAmt * (item.gstRate / 100)
    const rowTotal = lineAmt + gstAmt
    subtotal += lineAmt
    totalGST += gstAmt

    const bg: RGB = i % 2 === 0 ? C.white : C.rowAlt
    rect(doc, M, y, CW, TR, bg, C.grayBorder, 0.2)

    // Column separators in data rows
    colKeys.slice(0, -1).forEach(k => {
      const c = COL[k]
      doc.setDrawColor(...C.grayBorder)
      doc.setLineWidth(0.2)
      doc.line(c.x + c.w, y, c.x + c.w, y + TR)
    })

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...C.blue)

    doc.text(String(i + 1),              COL.sno.x   + 3,                y + 5.5)
    doc.text(item.name || '',            COL.scope.x + 3,                y + 5.5)
    doc.text(item.hsnCode || '',         COL.hsn.x   + 3,                y + 5.5)
    doc.text(item.unit || 'Nos',         COL.unit.x  + 3,                y + 5.5)
    doc.text(String(item.qty),           COL.qty.x   + 3,                y + 5.5)
    doc.text(fmt(item.price),            COL.rate.x  + 3,                y + 5.5)
    doc.text(`${item.gstRate}%`,         COL.gst.x   + 3,                y + 5.5)
    doc.text(fmt(rowTotal),              COL.total.x + COL.total.w - 2,  y + 5.5, { align: 'right' })

    y += TR
  })

  y += 7

  // ── Amount in words + Tax summary table ───────────────────────────────────
  const grand = subtotal + totalGST
  const sgst  = totalGST / 2
  const cgst  = totalGST / 2

  const WORDS_W = CW * 0.52
  const TAX_W   = CW - WORDS_W - 4
  const TAX_X   = M + WORDS_W + 4
  const TAX_RH  = 7.5  // row height in tax table

  // Amount in words label + value
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.setTextColor(...C.darkText)
  doc.text('Total Invoice amount in words:', M, y)

  y += 5.5
  doc.setTextColor(...C.blue)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  const wordsText = doc.splitTextToSize(numberToWords(grand), WORDS_W - 2)
  doc.text(wordsText, M, y)

  // Tax table aligned with the "words" section start (ty = y - 5.5)
  let ty = y - 5.5

  const taxRows: { label: string; value: string; bold?: boolean }[] = [
    { label: 'Total Amount before Tax', value: fmt(subtotal) },
    { label: 'Add: SGST',               value: fmt(sgst) },
    { label: 'Add: CGST',               value: fmt(cgst) },
    { label: 'Total Amount after Tax',   value: fmt(grand), bold: true },
  ]

  taxRows.forEach((row, i) => {
    const isLast = i === taxRows.length - 1
    const bg: RGB = isLast ? C.taxBold : C.white
    rect(doc, TAX_X, ty, TAX_W, TAX_RH, bg, C.grayBorder, 0.3)

    doc.setFont('helvetica', isLast ? 'bold' : 'normal')
    doc.setFontSize(isLast ? 8.5 : 8)
    doc.setTextColor(...C.darkText)
    doc.text(row.label, TAX_X + 3, ty + 5.2)
    doc.text(row.value, TAX_X + TAX_W - 3, ty + 5.2, { align: 'right' })

    ty += TAX_RH
  })

  y = Math.max(y + wordsText.length * 5 + 8, ty + 8)

  // ── Bank Details + Signature boxes ────────────────────────────────────────
  const BANK_W = CW * 0.52
  const SIG_W  = CW - BANK_W - 5
  const SIG_X  = M + BANK_W + 5
  const BANK_H = 40

  rect(doc, M, y, BANK_W, BANK_H, C.white, C.grayBorder, 0.3, 2)
  rect(doc, SIG_X, y, SIG_W, BANK_H, C.white, C.grayBorder, 0.3, 2)

  // Bank Details title
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(...C.darkText)
  doc.text('Bank Details', M + 4, y + 8)

  // Bank detail rows
  const bankRows: [string, string][] = [
    ['Account Name:', data.bankAccountName ?? ''],
    ['Bank A/C:',     data.bankAccountNo   ?? ''],
    ['Bank IFSC:',    data.bankIFSC        ?? ''],
    ['Bank Name:',    data.bankName        ?? ''],
    ['Branch:',       data.bankBranch      ?? ''],
  ]
  let by = y + 16
  bankRows.forEach(([label, val]) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.2)
    doc.setTextColor(...C.darkText)
    doc.text(label, M + 4, by)
    doc.setTextColor(...C.blue)
    doc.text(val, M + 4 + doc.getTextWidth(label) + 2, by)
    by += 5
  })

  // Authorised signatory (bottom-right of signature box)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.setTextColor(...C.darkText)
  doc.text('Authorised signatory', SIG_X + SIG_W / 2, y + BANK_H - 11, { align: 'center' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.text(`For ${data.authorisedFor ?? data.companyName}`, SIG_X + SIG_W / 2, y + BANK_H - 5.5, { align: 'center' })

  // ── Footer ────────────────────────────────────────────────────────────────
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  doc.setTextColor(...C.footerGray)
  doc.text('This is a computer-generated document.', PAGE_W / 2, 290, { align: 'center' })

  doc.save(`${data.number}.pdf`)
}
