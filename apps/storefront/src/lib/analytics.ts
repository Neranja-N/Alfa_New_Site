import type { CartSummary, Product } from "@/types";

export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-5NZB28FW";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function isProductionAnalyticsHost(): boolean {
  if (typeof window === "undefined") return false;
  if (process.env.NODE_ENV !== "production") return false;
  const host = window.location.hostname.toLowerCase();
  return host !== "localhost" && host !== "127.0.0.1" && host !== "0.0.0.0";
}

function generateEventId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function pushDataLayer(payload: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  if (!isProductionAnalyticsHost()) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

export function trackPageView(pagePath: string, pageTitle?: string): void {
  pushDataLayer({
    event: "page_view",
    event_id: generateEventId("pv"),
    page_path: pagePath,
    page_title: pageTitle || (typeof document !== "undefined" ? document.title : ""),
    page_location: typeof window !== "undefined" ? window.location.href : "",
  });
}

export function trackViewItem(product: Product): void {
  const itemId = product.sku || String(product.legacy_wp_id ?? product.id);
  const value = Number(product.effective_price || product.price || 0);

  pushDataLayer({ ecommerce: null });
  pushDataLayer({
    event: "view_item",
    event_id: generateEventId("vi"),
    currency: "LKR",
    value,
    ecommerce: {
      currency: "LKR",
      value,
      items: [
        {
          item_id: itemId,
          item_name: product.name,
          item_brand: product.brand?.name || "Alfa Energy Tech",
          item_category: product.category?.name || undefined,
          price: value,
          quantity: 1,
        },
      ],
    },
  });
}

export function trackAddToCart(
  item: { id: string | number; name: string; price: number; sku?: string | null; category?: string | null },
  quantity = 1
): void {
  const unitPrice = Number(item.price || 0);
  const value = unitPrice * quantity;
  const itemId = item.sku || String(item.id);

  pushDataLayer({ ecommerce: null });
  pushDataLayer({
    event: "add_to_cart",
    event_id: generateEventId("atc"),
    currency: "LKR",
    value,
    ecommerce: {
      currency: "LKR",
      value,
      items: [
        {
          item_id: itemId,
          item_name: item.name,
          item_brand: "Alfa Energy Tech",
          item_category: item.category || undefined,
          price: unitPrice,
          quantity,
        },
      ],
    },
  });
}

export function trackBeginCheckout(cart: CartSummary): void {
  if (!cart.items.length) return;
  const value = Number(cart.total_amount || cart.subtotal || 0);

  pushDataLayer({ ecommerce: null });
  pushDataLayer({
    event: "begin_checkout",
    event_id: generateEventId("bc"),
    currency: "LKR",
    value,
    ecommerce: {
      currency: "LKR",
      value,
      coupon: cart.coupon?.code || undefined,
      items: cart.items.map((item) => ({
        item_id: item.sku || String(item.product_id),
        item_name: item.name,
        price: Number(item.effective_price || item.price || 0),
        quantity: item.quantity,
      })),
    },
  });
}

export function trackPurchase(
  orderNumber: string,
  totalAmount: number,
  items: Array<{ id: string | number; sku?: string | null; name: string; price: number; quantity: number }>,
  coupon?: string
): void {
  const value = Number(totalAmount || 0);

  pushDataLayer({ ecommerce: null });
  pushDataLayer({
    event: "purchase",
    event_id: `purchase_${orderNumber}`,
    transaction_id: orderNumber,
    currency: "LKR",
    value,
    ecommerce: {
      transaction_id: orderNumber,
      currency: "LKR",
      value,
      coupon: coupon || undefined,
      items: items.map((item) => ({
        item_id: item.sku || String(item.id),
        item_name: item.name,
        price: Number(item.price || 0),
        quantity: item.quantity,
      })),
    },
  });
}

export function trackGenerateLead(source: "whatsapp_chat" | "contact_form" | "quotation_pdf", value = 0, label?: string): void {
  pushDataLayer({
    event: "generate_lead",
    event_id: generateEventId("lead"),
    lead_source: source,
    lead_label: label || source,
    currency: "LKR",
    value: Number(value || 0),
  });
}
