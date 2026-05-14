import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

/**
 * Captures a DOM element as a high-resolution canvas and saves it as a PDF.
 *
 * Uses onclone to strip ALL page stylesheets before html2canvas reads
 * computed styles. This prevents html2canvas v1 from choking on modern
 * CSS color functions (oklch, lab, lch …) that Tailwind v4 emits.
 * The InvoiceTemplate is 100% inline-styled, so removing page CSS has
 * zero visual effect on the captured output.
 */
export async function downloadElementAsPDF(
  element: HTMLElement,
  filename = 'invoice.pdf',
  action: 'save' | 'preview' = 'save',
): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
    // ── Strip every external/internal stylesheet from the cloned document ──
    onclone: (clonedDoc: Document) => {
      // Remove <link rel="stylesheet"> tags
      clonedDoc
        .querySelectorAll('link[rel="stylesheet"]')
        .forEach((el) => el.remove())

      // Remove <style> tags (Tailwind injects its CSS here in dev mode)
      clonedDoc
        .querySelectorAll('style')
        .forEach((el) => el.remove())

      // Guarantee a plain white root so there's no inherited oklch bg
      clonedDoc.documentElement.style.cssText = 'background:#fff;color:#111;'
      clonedDoc.body.style.cssText          = 'background:#fff;margin:0;padding:0;'
    },
  })

  const imgData = canvas.toDataURL('image/png')

  // A4 dimensions in mm
  const A4_W = 210
  const A4_H = 297

  // Scale so the captured template fills the A4 page width exactly
  const elemW = element.offsetWidth
  const elemH = element.offsetHeight
  const scale = A4_W / elemW
  const pdfH  = elemH * scale

  const doc = new jsPDF({
    unit: 'mm',
    format: pdfH > A4_H ? [A4_W, pdfH] : 'a4',
    orientation: 'portrait',
  })

  doc.addImage(imgData, 'PNG', 0, 0, A4_W, pdfH)

  if (action === 'preview') {
    window.open(doc.output('bloburl'), '_blank')
  } else {
    doc.save(filename)
  }
}
