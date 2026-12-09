import { useEffect, type ReactNode } from "react";
import { Icon } from "../../icons";

export interface PrintPreviewProps {
  title?: string;
  /** El comprobante a imprimir (ej. <Receipt ... />) */
  children: ReactNode;
  /** Se llama al imprimir (además de window.print) */
  onPrint?: () => void;
  /** Acciones extra al lado del botón Imprimir */
  actions?: ReactNode;
}

const PRINT_STYLES = `
@page { margin: 10mm; }
@media print {
  body { background: #fff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body * { visibility: hidden !important; }
  [data-kst-print-root], [data-kst-print-root] * { visibility: visible !important; }
  [data-kst-print-root] { position: absolute !important; left: 0; top: 0; width: 100%; margin: 0; padding: 0; background: #fff !important; }
  [data-kst-no-print] { display: none !important; }
  [data-kst-print="receipt"] { box-shadow: none !important; border: 0 !important; margin: 0 auto !important; }
  [data-kst-print="receipt"][data-format="ticket"] { width: 80mm !important; max-width: 80mm !important; padding: 0 !important; }
  [data-kst-print="receipt"][data-format="a4"] { width: 100% !important; max-width: none !important; }
}
`;

export function PrintPreview({ title = "Vista previa", children, onPrint, actions }: PrintPreviewProps) {
  useEffect(() => {
    const id = "kst-print-styles";
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id;
    style.textContent = PRINT_STYLES;
    document.head.appendChild(style);
  }, []);

  const handlePrint = () => {
    onPrint?.();
    window.print();
  };

  return (
    <div className="space-y-4">
      <div data-kst-no-print className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-neutral-400">{title}</p>
        <div className="flex items-center gap-2">
          {actions}
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-700 focus:ring-offset-2 focus:ring-offset-neutral-950"
          >
            <Icon name="print" size={18} />
            Imprimir
          </button>
        </div>
      </div>

      <div className="overflow-auto rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-6">
        <div data-kst-print-root className="mx-auto w-fit bg-white">
          {children}
        </div>
      </div>
    </div>
  );
}
