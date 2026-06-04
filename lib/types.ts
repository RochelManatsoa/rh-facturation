export type InvoiceStatus = 'TO_INVOICE' | 'INVOICED' | 'LATE' | 'CANCELLED'

export const STATUS_LABELS: Record<InvoiceStatus, string> = {
  TO_INVOICE: 'À facturer',
  INVOICED: 'Facturé',
  LATE: 'En retard',
  CANCELLED: 'Annulé',
}

export const STATUS_COLORS: Record<InvoiceStatus, string> = {
  TO_INVOICE: 'bg-blue-50 text-blue-700 border border-blue-100',
  INVOICED:   'bg-emerald-50 text-emerald-700 border border-emerald-100',
  LATE:       'bg-red-50 text-red-600 border border-red-100',
  CANCELLED:  'bg-slate-100 text-slate-500 border border-slate-200',
}

export const STATUS_DOT: Record<InvoiceStatus, string> = {
  TO_INVOICE: 'bg-blue-500',
  INVOICED:   'bg-emerald-500',
  LATE:       'bg-red-500',
  CANCELLED:  'bg-slate-400',
}
