import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orderToRows, buildSearch } from '../src/rows.js';
import { cell, toCsv } from '../src/csv.js';

const m = (amount) => ({ shopMoney: { amount } });

const order = {
  name: '#1001',
  createdAt: '2025-01-05T10:00:00Z',
  displayFinancialStatus: 'PAID',
  displayFulfillmentStatus: 'FULFILLED',
  email: 'a@example.com',
  currencyCode: 'PKR',
  shippingAddress: { countryCodeV2: 'PK' },
  totalShippingPriceSet: m('250.0'),
  totalTaxSet: m('0.0'),
  totalPriceSet: m('3250.0'),
  lineItems: {
    nodes: [
      { sku: 'TS-1', title: 'Tee', variantTitle: 'M', quantity: 2, originalUnitPriceSet: m('1000'), discountedTotalSet: m('2000'), totalDiscountSet: m('0') },
      { sku: 'CAP', title: 'Cap', variantTitle: null, quantity: 1, originalUnitPriceSet: m('1000'), discountedTotalSet: m('1000'), totalDiscountSet: m('0') },
    ],
  },
};

test('order totals only on the first row', () => {
  const rows = orderToRows(order);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].order_total, '3250.00');
  assert.equal(rows[1].order_total, '');
  assert.equal(rows[1].order, '#1001');
});

test('order with no line items still gets a row', () => {
  const rows = orderToRows({ ...order, lineItems: { nodes: [] } });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].sku, '');
});

test('search string', () => {
  assert.equal(
    buildSearch({ from: '2025-01-01', to: '2025-01-31', status: 'paid' }),
    'created_at:>=2025-01-01 AND created_at:<=2025-01-31T23:59:59Z AND financial_status:paid'
  );
  assert.equal(buildSearch({ status: 'any' }), '');
});

test('csv escaping and formula guard', () => {
  assert.equal(cell('a,b'), '"a,b"');
  assert.equal(cell('say "hi"'), '"say ""hi"""');
  assert.equal(cell('=SUM(A1)'), "'=SUM(A1)");
  assert.ok(toCsv(['x'], [{ x: 1 }]).startsWith('\uFEFF'));
});
