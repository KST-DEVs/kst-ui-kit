import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { PrintPreview } from "./PrintPreview";
import { Receipt, type ReceiptData, type ReceiptFormat } from "../Receipt";

const data: ReceiptData = {
  company: "KST-DEVs",
  companyDetail: "RUC 20123456789 · Lima, Perú",
  documentTitle: "Boleta de venta",
  number: "B001-000123",
  date: "09/12/2026",
  customer: "Acme SAC",
  items: [
    { description: "Servicio de diseño", quantity: 1, unitPrice: 250 },
    { description: "Soporte mensual", quantity: 2, unitPrice: 80 },
  ],
  note: "Gracias por su preferencia.",
};

const meta: Meta<typeof PrintPreview> = {
  title: "Componentes/PrintPreview",
  component: PrintPreview,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="min-h-screen bg-page p-6 text-neutral-100">
        <div className="mx-auto max-w-5xl">
          <Story />
        </div>
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof PrintPreview>;

function Demo({ onPrint }: { onPrint?: () => void }) {
  const [format, setFormat] = useState<ReceiptFormat>("a4");
  return (
    <PrintPreview
      title="Vista previa del comprobante"
      onPrint={onPrint}
      actions={
        <div className="flex items-center gap-2" data-kst-no-print>
          <button
            type="button"
            aria-pressed={format === "a4"}
            onClick={() => setFormat("a4")}
            className={`h-10 rounded-lg border px-3 text-sm font-medium ${format === "a4" ? "border-red-700 bg-red-700 text-white" : "border-neutral-700 text-neutral-200 hover:bg-neutral-800"}`}
          >
            A4
          </button>
          <button
            type="button"
            aria-pressed={format === "ticket"}
            onClick={() => setFormat("ticket")}
            className={`h-10 rounded-lg border px-3 text-sm font-medium ${format === "ticket" ? "border-red-700 bg-red-700 text-white" : "border-neutral-700 text-neutral-200 hover:bg-neutral-800"}`}
          >
            Ticket 80 mm
          </button>
        </div>
      }
    >
      <Receipt format={format} data={data} />
    </PrintPreview>
  );
}

export const VistaPrevia: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Imprimir" })).toBeInTheDocument();
    await expect(canvas.getByText("Vista previa del comprobante")).toBeInTheDocument();

    const receipt = canvasElement.querySelector('[data-kst-print="receipt"]');
    await expect(receipt).toHaveAttribute("data-format", "a4");

    await userEvent.click(canvas.getByRole("button", { name: "Ticket 80 mm" }));
    await expect(receipt).toHaveAttribute("data-format", "ticket");

    await userEvent.click(canvas.getByRole("button", { name: "A4" }));
    await expect(receipt).toHaveAttribute("data-format", "a4");

    const root = canvasElement.querySelector("[data-kst-print-root]");
    await expect(root).not.toBeNull();
  },
};

export const Imprimir: Story = {
  args: {
    onPrint: fn(),
  },
  render: (args) => <Demo onPrint={args.onPrint} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const originalPrint = window.print;
    const printMock = fn();
    window.print = printMock as unknown as typeof window.print;
    try {
      await userEvent.click(canvas.getByRole("button", { name: "Imprimir" }));
      await expect(args.onPrint).toHaveBeenCalled();
      await expect(printMock).toHaveBeenCalled();
    } finally {
      window.print = originalPrint;
    }
  },
};
