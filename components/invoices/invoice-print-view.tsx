import { Badge } from "@/components/ui/badge";
import {
  INVOICE_STATUS_LABELS,
  INVOICE_STATUS_VARIANT,
} from "@/lib/invoices/constants";
import { formatCurrency, formatDate } from "@/lib/transactions/format";
import type { InvoiceDetail } from "@/lib/invoices/queries";

export function InvoicePrintView({
  invoice,
  businessName,
  currency,
}: {
  invoice: InvoiceDetail;
  businessName: string;
  currency: string;
}) {
  const isReceipt = invoice.status === "paid";

  return (
    <div className="mx-auto w-full max-w-2xl rounded-md border bg-background p-6 print:border-0 print:bg-white print:p-0 print:text-black md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground print:text-black">
            {businessName}
          </p>
          <h2 className="text-2xl font-semibold tracking-tight">
            {isReceipt ? "Receipt" : "Invoice"}
          </h2>
          <p className="text-sm text-muted-foreground print:text-black">
            {invoice.invoiceNumber}
          </p>
        </div>
        <Badge variant={INVOICE_STATUS_VARIANT[invoice.status] ?? "outline"}>
          {INVOICE_STATUS_LABELS[invoice.status]}
        </Badge>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-muted-foreground print:text-black">Billed to</p>
          <p className="font-medium">{invoice.customer.name}</p>
          {invoice.customer.email && <p>{invoice.customer.email}</p>}
          {invoice.customer.phone && <p>{invoice.customer.phone}</p>}
        </div>
        <div className="text-right">
          <p className="text-muted-foreground print:text-black">Issue date</p>
          <p className="font-medium">{formatDate(invoice.issuedDate)}</p>
          {!isReceipt && (
            <>
              <p className="mt-2 text-muted-foreground print:text-black">
                Due date
              </p>
              <p className="font-medium">{formatDate(invoice.dueDate)}</p>
            </>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="mt-6 w-full min-w-[420px] text-sm">
          <thead>
            <tr className="border-b text-left text-muted-foreground print:text-black">
              <th className="py-2 font-medium">Description</th>
              <th className="py-2 text-right font-medium">Qty</th>
              <th className="py-2 text-right font-medium">Unit price</th>
              <th className="py-2 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr key={item.id} className="border-b">
                <td className="py-2">{item.description}</td>
                <td className="py-2 text-right tabular-nums">{item.quantity}</td>
                <td className="py-2 text-right tabular-nums">
                  {formatCurrency(item.unitPrice, currency)}
                </td>
                <td className="py-2 text-right tabular-nums">
                  {formatCurrency(item.lineTotal, currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-col items-end gap-1 text-sm">
        <div className="flex w-48 justify-between">
          <span className="text-muted-foreground print:text-black">
            Subtotal
          </span>
          <span className="tabular-nums">
            {formatCurrency(invoice.subtotal, currency)}
          </span>
        </div>
        <div className="flex w-48 justify-between">
          <span className="text-muted-foreground print:text-black">Tax</span>
          <span className="tabular-nums">
            {formatCurrency(invoice.tax, currency)}
          </span>
        </div>
        <div className="flex w-48 justify-between text-base font-semibold">
          <span>Total</span>
          <span className="tabular-nums">
            {formatCurrency(invoice.total, currency)}
          </span>
        </div>
      </div>
    </div>
  );
}
