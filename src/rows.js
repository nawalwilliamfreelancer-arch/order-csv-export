const money = (set) => (set ? Number(set.shopMoney.amount).toFixed(2) : '');

export const COLUMNS = [
  'order', 'created_at', 'financial_status', 'fulfillment_status', 'customer_email',
  'shipping_country', 'sku', 'product', 'variant', 'qty', 'unit_price', 'line_total',
  'line_discount', 'order_shipping', 'order_tax', 'order_total', 'currency',
];

export function orderToRows(order) {
  const base = {
    order: order.name,
    created_at: order.createdAt,
    financial_status: order.displayFinancialStatus,
    fulfillment_status: order.displayFulfillmentStatus,
    customer_email: order.email,
    shipping_country: order.shippingAddress?.countryCodeV2 ?? '',
    currency: order.currencyCode,
  };

  const items = order.lineItems.nodes.length ? order.lineItems.nodes : [null];

  return items.map((item, i) => ({
    ...base,
    sku: item?.sku ?? '',
    product: item?.title ?? '',
    variant: item?.variantTitle ?? '',
    qty: item?.quantity ?? '',
    unit_price: item ? money(item.originalUnitPriceSet) : '',
    line_total: item ? money(item.discountedTotalSet) : '',
    line_discount: item ? money(item.totalDiscountSet) : '',
    order_shipping: i === 0 ? money(order.totalShippingPriceSet) : '',
    order_tax: i === 0 ? money(order.totalTaxSet) : '',
    order_total: i === 0 ? money(order.totalPriceSet) : '',
  }));
}

export function buildSearch({ from, to, status }) {
  const parts = [];
  if (from) parts.push(`created_at:>=${from}`);
  if (to) parts.push(`created_at:<=${to}T23:59:59Z`);
  if (status && status !== 'any') parts.push(`financial_status:${status}`);
  return parts.join(' AND ');
}
