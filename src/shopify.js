const { SHOP, ADMIN_TOKEN, API_VERSION = '2025-07' } = process.env;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function gql(query, variables) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(`https://${SHOP}/admin/api/${API_VERSION}/graphql.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': ADMIN_TOKEN },
      body: JSON.stringify({ query, variables }),
    });

    const body = await res.json();
    const throttled = body.errors?.some((e) => e.extensions?.code === 'THROTTLED');

    if (throttled) {
      const cost = body.extensions?.cost;
      const wait = cost
        ? Math.ceil((cost.requestedQueryCost - cost.throttleStatus.currentlyAvailable) / cost.throttleStatus.restoreRate) * 1000
        : 2000;
      await sleep(Math.max(wait, 1000));
      continue;
    }

    if (body.errors) throw new Error(JSON.stringify(body.errors, null, 2));
    return body.data;
  }
  throw new Error('Gave up after 5 throttled attempts');
}

const ORDERS = `
  query Orders($cursor: String, $query: String) {
    orders(first: 50, after: $cursor, query: $query, sortKey: CREATED_AT) {
      pageInfo { hasNextPage endCursor }
      nodes {
        name
        createdAt
        displayFinancialStatus
        displayFulfillmentStatus
        email
        currencyCode
        shippingAddress { countryCodeV2 }
        totalShippingPriceSet { shopMoney { amount } }
        totalTaxSet { shopMoney { amount } }
        totalPriceSet { shopMoney { amount } }
        lineItems(first: 100) {
          nodes {
            sku
            title
            variantTitle
            quantity
            originalUnitPriceSet { shopMoney { amount } }
            discountedTotalSet { shopMoney { amount } }
            totalDiscountSet { shopMoney { amount } }
          }
        }
      }
    }
  }
`;

export async function* orders(search) {
  let cursor = null;
  do {
    const data = await gql(ORDERS, { cursor, query: search });
    yield* data.orders.nodes;
    cursor = data.orders.pageInfo.hasNextPage ? data.orders.pageInfo.endCursor : null;
  } while (cursor);
}
