// @ts-nocheck
import { formatCurrency, formatDate } from "@/lib/utils";

export function ReceiptTemplate({ sale }: { sale: any }) {
  if (!sale) return null;

  // Assuming sale payload structure from PosLayout
  const total = sale.items.reduce((sum: number, item: any) => sum + (item.unit_price * item.quantity - item.line_discount), 0);

  return (
    <div className="w-[300px] p-4 font-mono text-sm mx-auto text-black bg-white">
      <div className="text-center mb-4 border-b pb-4 border-dashed border-gray-400">
        <h1 className="font-bold text-lg mb-1">MEDSHOP POS</h1>
        <p className="text-xs">Main Branch, City Center</p>
        <p className="text-xs">GSTIN: 29ABCDE1234F1Z5</p>
        <p className="text-xs mt-1">Ph: +91 98765 43210</p>
      </div>

      <div className="flex justify-between text-xs mb-4">
        <div>
          <p>Inv: {sale.id || "PENDING"}</p>
          <p>Cashier: {sale.cashier_id?.substring(0, 8)}</p>
        </div>
        <div className="text-right">
          <p>{formatDate(new Date().toISOString())}</p>
          <p className="uppercase">{sale.payment_method}</p>
        </div>
      </div>

      <table className="w-full text-xs mb-4">
        <thead>
          <tr className="border-b border-gray-400 border-dashed">
            <th className="text-left py-1">Item</th>
            <th className="text-center py-1">Qty</th>
            <th className="text-right py-1">Total</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((item: any, idx: number) => (
            <tr key={idx}>
              <td className="py-1">
                {item.name || `Medicine ${item.medicine_id.substring(0, 4)}`}
                {item.line_discount > 0 && <div className="text-[10px] text-gray-500">Disc: -{formatCurrency(item.line_discount)}</div>}
              </td>
              <td className="text-center py-1 align-top">{item.quantity}</td>
              <td className="text-right py-1 align-top">{formatCurrency(item.unit_price * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t border-gray-400 border-dashed pt-2 space-y-1 text-xs mb-4">
        <div className="flex justify-between font-bold text-sm">
          <span>GRAND TOTAL</span>
          <span>{formatCurrency(total)}</span>
        </div>
      </div>

      <div className="text-center text-xs space-y-1">
        <p>*** GET WELL SOON ***</p>
        <p>Goods once sold cannot be taken back</p>
      </div>
    </div>
  );
}
