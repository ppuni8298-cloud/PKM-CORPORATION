import type { DiscountTypeEnum } from "@/lib/supabase/types";

export interface LineItemInput {
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
}

export interface CalculatedLineItem extends LineItemInput {
  lineTotal: number;
}

export interface QuotationTotals {
  lines: CalculatedLineItem[];
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  grandTotal: number;
}

/** Round to exact 2 decimal places (paise/cents) avoiding float drift. */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Deterministic quotation calculation engine.
 * Always recompute server-side; NEVER trust client-supplied totals.
 */
export function calculateQuotationTotals(
  items: readonly LineItemInput[],
  discountType: DiscountTypeEnum = "none",
  discountValue = 0,
  taxRatePercent = 0
): QuotationTotals {
  const lines: CalculatedLineItem[] = items.map((item) => {
    const qty = Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : 0;
    const price = Number.isFinite(item.unitPrice) && item.unitPrice >= 0 ? item.unitPrice : 0;
    return {
      ...item,
      quantity: roundMoney(qty),
      unitPrice: roundMoney(price),
      lineTotal: roundMoney(qty * price),
    };
  });

  const subtotal = roundMoney(lines.reduce((acc, row) => acc + row.lineTotal, 0));

  let rawDiscount = 0;
  if (discountType === "fixed") {
    rawDiscount = Math.max(0, discountValue);
  } else if (discountType === "percent") {
    const clampedPct = Math.min(100, Math.max(0, discountValue));
    rawDiscount = (subtotal * clampedPct) / 100;
  }

  // Discount can never exceed subtotal.
  const discountAmount = roundMoney(Math.min(subtotal, rawDiscount));
  const taxableAmount = roundMoney(Math.max(0, subtotal - discountAmount));

  const clampedTaxPct = Math.min(100, Math.max(0, taxRatePercent));
  const taxAmount = roundMoney((taxableAmount * clampedTaxPct) / 100);
  const grandTotal = roundMoney(taxableAmount + taxAmount);

  return {
    lines,
    subtotal,
    discountAmount,
    taxableAmount,
    taxAmount,
    grandTotal,
  };
}

export function formatCurrency(amount: number, currency = "INR"): string {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}
