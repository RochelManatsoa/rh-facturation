export type InvoiceStatus = 'TO_INVOICE' | 'INVOICED' | 'LATE' | 'CANCELLED'

export const STATUS_LABELS: Record<InvoiceStatus, string> = {
  TO_INVOICE: 'À facturer',
  INVOICED: 'Facturé',
  LATE: 'En retard',
  CANCELLED: 'Annulé',
}

export const STATUS_COLORS: Record<InvoiceStatus, string> = {
  TO_INVOICE: 'bg-blue-100 text-blue-800',
  INVOICED: 'bg-green-100 text-green-800',
  LATE: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-gray-100 text-gray-600',
}
