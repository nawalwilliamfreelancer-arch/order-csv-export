# Shopify Order Export

Exports orders from the Admin GraphQL API to a CSV, one row per line item. Shopify's built-in export works, but it puts discounts and shipping on the first line only and leaves the rest of the order's rows half empty, which makes the sheet hard to filter. Here every row carries the order details, and order-level amounts appear once so a SUM still adds up.

## Usage

```bash
npm install
cp .env.example .env

node src/cli.js --from 2025-01-01 --to 2025-01-31
node src/cli.js --from 2025-01-01 --status paid --out exports/jan-paid.csv
node src/cli.js --last 7
```

| Flag | Meaning |
|---|---|
| `--from`, `--to` | Date range, YYYY-MM-DD (UTC) |
| `--last N` | Shortcut for the last N days |
| `--status` | `paid`, `pending`, `refunded`, `partially_refunded` or `any` (default) |
| `--out` | Output path. Default `exports/orders-<from>-<to>.csv` |

Token scopes: `read_orders`. For orders older than 60 days you also need `read_all_orders`, which Shopify has to approve for custom apps.

## Columns

`order`, `created_at`, `financial_status`, `fulfillment_status`, `customer_email`, `shipping_country`, `sku`, `product`, `variant`, `qty`, `unit_price`, `line_total`, `line_discount`, `order_shipping`, `order_tax`, `order_total`, `currency`

`order_shipping`, `order_tax` and `order_total` are only filled on the first line of each order.

The file has a UTF-8 BOM so Excel opens Urdu, Arabic and accented names correctly.

## Tests

```bash
npm test
```

## License

MIT
