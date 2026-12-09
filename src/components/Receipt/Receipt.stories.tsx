import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Receipt, type ReceiptData } from "./Receipt";

const data: ReceiptData = {
  company: "KST-DEVs",
  companyDetail: "RUC 20123456789 · Lima, Perú",
  documentTitle: "Boleta de venta",
  number: "B001-000123",
  date: "09/12/2026",
  customer: "Acme SAC",
  customerDetail: "RUC 20555555551",
  items: [
    { description: "Servicio de diseño", quantity: 1, unitPrice: 250 },
    { description: "Soporte mensual", quantity: 2, unitPrice: 80 },
  ],
  note: "Gracias por su preferencia.",
  footer: "Documento generado por el sistema.",
};

const meta: Meta<typeof Receipt> = {
  title: "Componentes/Receipt",
  component: Receipt,
  args: {
    format: "a4",
    data,
  },
  decorators: [
    (Story) => (
      <div className="min-h-screen bg-page p-6 text-neutral-100">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Receipt>;

export const A4: Story = {
  args: { format: "a4" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("KST-DEVs")).toBeInTheDocument();
    await expect(canvas.getByText("Boleta de venta")).toBeInTheDocument();
    await expect(canvas.getByText("Servicio de diseño")).toBeInTheDocument();
    await expect(canvas.getByText("Total")).toBeInTheDocument();
    const receipt = canvasElement.querySelector('[data-kst-print="receipt"]');
    await expect(receipt).toHaveAttribute("data-format", "a4");
  },
};

export const Ticket80mm: Story = {
  args: { format: "ticket" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("KST-DEVs")).toBeInTheDocument();
    await expect(canvas.getByText("Gracias por su preferencia.")).toBeInTheDocument();
    const receipt = canvasElement.querySelector('[data-kst-print="receipt"]');
    await expect(receipt).toHaveAttribute("data-format", "ticket");
  },
};
