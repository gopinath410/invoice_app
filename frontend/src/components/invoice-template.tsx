import React from 'react'
import type { InvoicePDFData } from '@/lib/generateInvoicePDF'
import logoImg from '@/assets/4K logo png.png'

// ── helpers ──────────────────────────────────────────────────────────────────
function fmt(n: number) {
  return '₹ ' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function numberToWords(amount: number): string {
  const ones = [
    '', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE',
    'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN',
    'SEVENTEEN', 'EIGHTEEN', 'NINETEEN',
  ]
  const tens = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY']

  function convertHundreds(n: number): string {
    let r = ''
    if (n >= 100) { r += ones[Math.floor(n / 100)] + ' HUNDRED '; n %= 100 }
    if (n >= 20)  { r += tens[Math.floor(n / 10)] + ' '; n %= 10 }
    if (n > 0)    { r += ones[n] + ' ' }
    return r
  }

  const rupees = Math.floor(amount)
  const paise  = Math.round((amount - rupees) * 100)
  if (rupees === 0) return 'ZERO ONLY'

  let w = ''
  if (rupees >= 10000000) {
    w += convertHundreds(Math.floor(rupees / 10000000)) + 'CRORE '
    const r = rupees % 10000000
    if (r >= 100000) w += convertHundreds(Math.floor(r / 100000)) + 'LAKH '
    const r2 = r % 100000
    if (r2 >= 1000) w += convertHundreds(Math.floor(r2 / 1000)) + 'THOUSAND '
    const r3 = r2 % 1000
    if (r3 > 0) w += convertHundreds(r3)
  } else if (rupees >= 100000) {
    w += convertHundreds(Math.floor(rupees / 100000)) + 'LAKH '
    const r = rupees % 100000
    if (r >= 1000) w += convertHundreds(Math.floor(r / 1000)) + 'THOUSAND '
    const r2 = r % 1000
    if (r2 > 0) w += convertHundreds(r2)
  } else if (rupees >= 1000) {
    w += convertHundreds(Math.floor(rupees / 1000)) + 'THOUSAND '
    const r = rupees % 1000
    if (r > 0) w += convertHundreds(r)
  } else {
    w += convertHundreds(rupees)
  }

  w = w.trim()
  if (paise > 0) w += ` AND ${convertHundreds(paise).trim()} PAISE`
  return w + ' ONLY'
}

// ── Template ──────────────────────────────────────────────────────────────────
export const InvoiceTemplate = React.forwardRef<HTMLDivElement, { data: InvoicePDFData }>(
  ({ data }, ref) => {
    const subtotal = data.items.reduce((acc, i) => acc + i.qty * i.price, 0)
    const totalGST = data.items.reduce((acc, i) => acc + i.qty * i.price * (i.gstRate / 100), 0)
    const grand    = subtotal + totalGST
    const sgst     = totalGST / 2
    const cgst     = totalGST / 2

    return (
      <div
        ref={ref}
        style={{
          fontFamily: 'Arial, Helvetica, sans-serif',
          background: '#fff',
          width: '814px', // Increased from 794px to accommodate buffer padding
          margin: '0 auto',
          color: '#111',
          padding: '20px', // Buffer to prevent border clipping
        }}
      >
        {/* ── Outer border ── */}
        <div style={{
          border: '2px solid #000',
          padding: '35px 40px',
          minHeight: '1120px',
          boxSizing: 'border-box',
          background: '#fff',
        }}>

          {/* ── Header ── */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '35px' }}>

            {/* Logo */}
            <div style={{ width: '200px', marginBottom: '10px' }}>
              <img 
                src={logoImg} 
                alt="Logo" 
                style={{ width: '100%', height: 'auto', display: 'block' }} 
              />
            </div>

            {/* Title block */}
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '30px', fontWeight: 'bold', color: '#000', lineHeight: 1, textTransform: 'uppercase' }}>
                {data.type}
              </div>
              <div style={{ fontSize: '13px', fontWeight: 'bold', marginTop: '12px' }}>
                {data.type} No: <span style={{ fontWeight: 'normal', color: '#111' }}>{data.number}</span>
              </div>
              <div style={{ fontSize: '13px', fontWeight: 'bold', marginTop: '3px' }}>
                Date: <span style={{ fontWeight: 'normal', color: '#111' }}>{data.date}</span>
              </div>
              {data.paymentMode && (
                <div style={{ fontSize: '12px', marginTop: '6px', color: '#444' }}>
                  Payment Mode: {data.paymentMode}
                </div>
              )}
            </div>
          </div>

          {/* ── Company + Customer boxes ── */}
          <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>

            {/* Company box */}
            <div style={{ flex: 1, border: '1px solid #bbb', padding: '20px 25px' }}>
              <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: '10px', color: '#111' }}>
                Company Details
              </div>
              <Row label="Name:" value={data.companyName} />
              <RowMultiLine label="Address:" value={data.companyAddress} />
              <Row label="GSTIN:" value={data.companyGSTIN} />
            </div>

            {/* Customer box */}
            <div style={{ flex: 1, border: '1px solid #bbb', padding: '20px 25px' }}>
              <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: '10px', color: '#111' }}>
                Customer Details
              </div>
              <Row label="Name:" value={data.customerName} valueBlue boldValue />
              <RowMultiLine label="Address:" value={data.customerAddress} valueBlue />
              {data.customerGSTIN && (
                <Row label="GSTIN:" value={data.customerGSTIN} valueBlue />
              )}
            </div>
          </div>

          {/* ── Project Name ── */}
          {data.projectName && (
            <div style={{ fontSize: '12px', fontWeight: 'bold', marginBottom: '12px', color: '#111' }}>
              Project Name: <span style={{ fontWeight: 'normal' }}>{data.projectName}</span>
            </div>
          )}

          {/* ── Table ── */}
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '11px',
            marginBottom: '20px',
          }}>
            <thead>
              <tr style={{ backgroundColor: '#eeeeee' }}>
                {[
                  { label: 'S.no',          w: '45px',  align: 'center' },
                  { label: 'Project Scope', w: '',      align: 'center' },
                  { label: 'HSN Code',      w: '90px',  align: 'center' },
                  { label: 'Unit',          w: '60px',  align: 'center' },
                  { label: 'Qty',           w: '55px',  align: 'center' },
                  { label: 'Rate',          w: '90px',  align: 'center' },
                  { label: 'GST %',         w: '65px',  align: 'center' },
                  { label: 'Total',         w: '95px',  align: 'center' },
                ].map(col => (
                  <th
                    key={col.label}
                    style={{
                      border: '1px solid #bbb',
                      padding: '8px',
                      textAlign: col.align as React.CSSProperties['textAlign'],
                      fontWeight: 'bold',
                      color: '#111',
                      width: col.w || undefined,
                    }}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.items.map((item, i) => {
                const lineAmt  = item.qty * item.price
                const rowTotal = lineAmt * (1 + item.gstRate / 100)
                const tdBase: React.CSSProperties = {
                  border: '1px solid #bbb',
                  padding: '7px 8px',
                  color: '#111',
                  textAlign: 'center',
                }
                return (
                  <tr key={i}>
                    <td style={{...tdBase, color: '#111'}}>{i + 1}</td>
                    <td style={{...tdBase, textAlign: 'center', color: '#111'}}>{item.name}</td>
                    <td style={{...tdBase, color: '#111'}}>{item.hsnCode || ''}</td>
                    <td style={{...tdBase, color: '#111'}}>{item.unit || 'Nos'}</td>
                    <td style={{...tdBase, color: '#111'}}>{item.qty}</td>
                    <td style={{...tdBase, textAlign: 'center'}}>{fmt(item.price)}</td>
                    <td style={{...tdBase, color: '#111'}}>{item.gstRate}%</td>
                    <td style={{...tdBase, textAlign: 'center'}}>{fmt(rowTotal)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* ── Amount in words + Tax table ── */}
          <div style={{ display: 'flex', gap: '20px', marginBottom: '25px', alignItems: 'flex-start' }}>

            {/* Words */}
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 'bold', fontSize: '12px', color: '#111', marginBottom: '5px' }}>
                Total Invoice amount in words:
              </div>
              <div style={{ fontWeight: 'bold', fontSize: '12px' }}>
                {numberToWords(grand)}
              </div>
            </div>

            {/* Tax summary */}
            <div style={{ width: '300px', border: '1px solid #bbb', fontSize: '11.5px' }}>
              {[
                { label: 'Total Amount before Tax', value: fmt(subtotal) },
                { label: 'Add: SGST',               value: fmt(sgst)    },
                { label: 'Add: CGST',               value: fmt(cgst)    },
              ].map((row, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '7px 10px',
                    borderBottom: '1px solid #bbb',
                    backgroundColor: '#fff',
                  }}
                >
                  <span>{row.label}</span>
                  <span style={{ color: '#111' }}>{row.value}</span>
                </div>
              ))}
              {/* Total row */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 10px',
                backgroundColor: '#eeeeee',
                fontWeight: 'bold',
                fontSize: '12px',
              }}>
                <span>Total Amount after Tax</span>
                <span style={{ color: '#111' }}>{fmt(grand)}</span>
              </div>
            </div>
          </div>

          {/* ── Unified Bank Details + Signature Block ── */}
          <div style={{ display: 'flex', border: '1px solid #bbb' }}>

            {/* Bank Side */}
            <div style={{ flex: 1, padding: '15px', borderRight: '1px solid #bbb' }}>
              <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: '10px', color: '#111' }}>
                Bank Details
              </div>
              {[
                ['Account Name:', data.bankAccountName ?? ''],
                ['Bank A/C:',     data.bankAccountNo   ?? ''],
                ['Bank IFSC:',    data.bankIFSC        ?? ''],
                ['Bank Name:',    data.bankName        ?? ''],
                ['Branch:',       data.bankBranch      ?? ''],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', fontSize: '11.5px', marginBottom: '5px', color: '#111' }}>
                  <span style={{ fontWeight: 'bold', minWidth: '100px' }}>{label}</span>
                  <span style={{ color: '#111' }}>{val}</span>
                </div>
              ))}
            </div>

            {/* Signature Side */}
            <div style={{
              flex: 1,
              padding: '15px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              alignItems: 'center',
            }}>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#111' }}>
                Authorised signatory
              </div>
              <div style={{ fontSize: '11px', color: '#111', marginTop: '2px' }}>
                For {data.authorisedFor ?? data.companyName}
              </div>
            </div>
          </div>

        </div>{/* /outer border */}
      </div>
    )
  }
)
InvoiceTemplate.displayName = 'InvoiceTemplate'

// ── Sub-components ─────────────────────────────────────────────────────────────
function Row({
  label, value, valueBlue, boldValue,
}: {
  label: string
  value: string
  valueBlue?: boolean
  boldValue?: boolean
}) {
  return (
    <div style={{ display: 'flex', fontSize: '11.5px', marginBottom: '6px', alignItems: 'flex-start' }}>
      <span style={{ fontWeight: 'bold', minWidth: '65px', color: '#111' }}>{label}</span>
      <span style={{ color: valueBlue ? '#111' : '#111', fontWeight: boldValue ? 'bold' : 'normal' }}>
        {value}
      </span>
    </div>
  )
}

function RowMultiLine({
  label, value, valueBlue,
}: {
  label: string
  value: string
  valueBlue?: boolean
}) {
  return (
    <div style={{ display: 'flex', fontSize: '11.5px', marginBottom: '6px', alignItems: 'flex-start' }}>
      <span style={{ fontWeight: 'bold', minWidth: '65px', color: '#111', flexShrink: 0 }}>{label}</span>
      <span style={{ color: '#111' }}>{value}</span>
    </div>
  )
}
