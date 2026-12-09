import type { ReactNode } from "react";

export type ReceiptFormat = "a4" | "ticket";

export interface ReceiptItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface ReceiptData {
  company: string;
  companyDetail?: string;
  documentTitle?: string;
  number?: string;
  date?: string;
  customer?: string;
  customerDetail?: string;
  items: ReceiptItem[];
  note?: string;
  footer?: string;
}

export interface ReceiptProps {
  format: ReceiptFormat;
  data: ReceiptData;
  /** Contenido extra bajo el encabezado (opcional) */
  headerExtra?: ReactNode;
  className?: string;
}

function money(value: number) {
  return value.toLocaleString("es-PE", { style: "currency", currency: "PEN" });
}

export function Receipt({ format, data, headerExtra, className = "" }: ReceiptProps) {
  const total = data.items.reduce((acc, it) => acc + it.quantity * it.unitPrice, 0);
  const isTicket = format === "ticket";

  return (
    <article
      data-kst-print="receipt"
      data-format={format}
      className={`bg-white text-neutral-900 shadow-sm print:shadow-none ${isTicket ? "w-[80mm] p-4 text-[11px]" : "w-full max-w-[210mm] p-10 text-sm"} ${className}`}
    >
      <header className={`${isTicket ? "space-y-1 text-center" : "flex items-start justify-between gap-6 border-b border-neutral-200 pb-5"}`}>
        <div className={isTicket ? "space-y-1" : "space-y-1"}>
          <p className={`${isTicket ? "text-sm font-bold" : "text-xl font-bold"} tracking-wide`}>{data.company}</p>
          {data.companyDetail && <p className="text-neutral-600">{data.companyDetail}</p>}
          {headerExtra}
        </div>
        <div className={isTicket ? "mt-2 space-y-0.5 border-y border-dashed border-neutral-300 py-2" : "space-y-1 text-right"}>
          <p className="font-semibold uppercase tracking-wide text-neutral-700">{data.documentTitle ?? "Comprobante"}</p>
          {data.number && <p className="text-neutral-600">N° {data.number}</p>}
          {data.date && <p className="text-neutral-600">{data.date}</p>}
        </div>
      </header>

      {(data.customer || data.customerDetail) && (
        <section className={`${isTicket ? "mt-3 space-y-0.5 border-b border-dashed border-neutral-300 pb-2" : "mt-5 space-y-1"}`}>
          {data.customer && (
            <p>
              <span className="font-semibold text-neutral-700">Cliente: </span>
              <span>{data.customer}</span>
            </p>
          )}
          {data.customerDetail && <p className="text-neutral-600">{data.customerDetail}</p>}
        </section>
      )}

      <div className={isTicket ? "mt-3" : "mt-6"}>
        {isTicket ? (
          <ul className="space-y-2 border-b border-dashed border-neutral-300 pb-3">
            {data.items.map((item, i) => {
              const lineTotal = item.quantity * item.unitPrice;
              return (
                <li key={`${item.description}-${i}`} className="space-y-0.5">
                  <p className="font-medium">{item.description}</p>
                  <div className="flex items-center justify-between gap-3 text-neutral-700">
                    <span>{item.quantity} x {money(item.unitPrice)}</span>
                    <span className="font-medium text-neutral-900">{money(lineTotal)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-neutral-300 text-left text-neutral-600">
                <th className="py-2 pr-3 font-semibold">Descripción</th>
                <th className="py-2 pr-3 text-right font-semibold">Cant.</th>
                <th className="py-2 pr-3 text-right font-semibold">P. unit.</th>
                <th className="py-2 text-right font-semibold">Importe</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item, i) => {
                const lineTotal = item.quantity * item.unitPrice;
                return (
                  <tr key={`${item.description}-${i}`} className="border-b border-neutral-100">
                    <td className="py-2 pr-3">{item.description}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{item.quantity}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{money(item.unitPrice)}</td>
                    <td className="py-2 text-right font-medium tabular-nums">{money(lineTotal)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className={`${isTicket ? "mt-3 space-y-1" : "mt-5 flex justify-end"}`}>
        <div className={isTicket ? "space-y-1" : "w-full max-w-xs space-y-2"}>
          <div className="flex items-center justify-between gap-6 border-t border-neutral-300 pt-2 text-base font-bold">
            <span>Total</span>
            <span className="tabular-nums">{money(total)}</span>
          </div>
        </div>
      </div>

      {(data.note || data.footer) && (
        <footer className={`${isTicket ? "mt-4 space-y-1 border-t border-dashed border-neutral-300 pt-3 text-center" : "mt-8 space-y-1 border-t border-neutral-200 pt-4 text-center"} text-neutral-600`}>
          {data.note && <p>{data.note}</p>}
          {data.footer && <p>{data.footer}</p>}
        </footer>
      )}
    </article>
  );
}
