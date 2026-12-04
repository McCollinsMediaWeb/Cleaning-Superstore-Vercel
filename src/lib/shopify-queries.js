/* GraphQL documents for the Storefront API.
   Kept apart from the client so they are easy to read and change.
   Prepared by McCollins Media. */

export const PRODUCT_FIELDS = /* GraphQL */ `
  fragment ProductFields on Product {
    id
    handle
    title
    vendor
    productType
    description
    tags
    availableForSale
    images(first: 5) { nodes { url altText } }
    priceRange { minVariantPrice { amount currencyCode } }
    variants(first: 1) {
      nodes {
        id
        sku
        availableForSale
        price { amount currencyCode }
        compareAtPrice { amount currencyCode }
      }
    }
  }
`;

export const QUERY_PRODUCT = /* GraphQL */ `
  ${PRODUCT_FIELDS}
  query Product($handle: String!) {
    product(handle: $handle) { ...ProductFields }
  }
`;

export const QUERY_PRODUCTS = /* GraphQL */ `
  ${PRODUCT_FIELDS}
  query Products($first: Int!, $after: String, $query: String) {
    products(first: $first, after: $after, query: $query) {
      nodes { ...ProductFields }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

export const QUERY_COLLECTION = /* GraphQL */ `
  ${PRODUCT_FIELDS}
  query Collection($handle: String!, $first: Int!) {
    collection(handle: $handle) {
      handle
      title
      description
      products(first: $first) { nodes { ...ProductFields } }
    }
  }
`;

export const QUERY_COLLECTIONS = /* GraphQL */ `
  query Collections($first: Int!, $after: String) {
    collections(first: $first, after: $after) {
      nodes { handle title description }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

export const QUERY_SEARCH = /* GraphQL */ `
  ${PRODUCT_FIELDS}
  query Search($query: String!, $first: Int!) {
    search(query: $query, first: $first, types: PRODUCT) {
      nodes { ... on Product { ...ProductFields } }
    }
  }
`;

export const QUERY_PRODUCTS_BY_IDS = /* GraphQL */ `
  ${PRODUCT_FIELDS}
  query ProductsByIds($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on Product { ...ProductFields }
    }
  }
`;

/* ---------------------------------------------------------------------------
   CUSTOMER ACCOUNT API
   Authenticated via OAuth 2.0 + PKCE (src/lib/customer-account.js).
   --------------------------------------------------------------------------- */

export const QUERY_CUSTOMER_PROFILE = /* GraphQL */ `
  query CustomerProfile {
    customer {
      id
      firstName
      lastName
      displayName
      emailAddress { emailAddress }
      phoneNumber { phoneNumber }
    }
  }
`;

export const QUERY_CUSTOMER_ORDERS = /* GraphQL */ `
  query CustomerOrders($first: Int!) {
    customer {
      id
      firstName
      lastName
      displayName
      emailAddress { emailAddress }
      orders(first: $first, sortKey: PROCESSED_AT, reverse: true) {
        nodes {
          id
          name
          processedAt
          financialStatus
          fulfillmentStatus
          totalPrice { amount currencyCode }
          lineItems(first: 20) {
            nodes {
              id
              title
              quantity
              sku
              productId
              variantId
              price { amount currencyCode }
              image { url altText }
            }
          }
        }
      }
    }
  }
`;

/* ---------------------------------------------------------------------------
   CART
   The flow Shopify supports is: build a cart, then send the shopper to
   cart.checkoutUrl as a full-page redirect. Checkout cannot be embedded.
   --------------------------------------------------------------------------- */

export const CART_FIELDS = /* GraphQL */ `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount { amount currencyCode }
      totalAmount { amount currencyCode }
    }
    lines(first: 100) {
      nodes {
        id
        quantity
        merchandise {
          ... on ProductVariant {
            id
            title
            product { handle title }
            price { amount currencyCode }
            image { url }
          }
        }
      }
    }
  }
`;

export const MUTATION_CART_CREATE = /* GraphQL */ `
  ${CART_FIELDS}
  mutation CartCreate($lines: [CartLineInput!]!, $discountCodes: [String!]) {
    cartCreate(input: { lines: $lines, discountCodes: $discountCodes }) {
      cart { ...CartFields }
      userErrors { field message }
    }
  }
`;

export const MUTATION_CART_LINES_ADD = /* GraphQL */ `
  ${CART_FIELDS}
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart { ...CartFields }
      userErrors { field message }
    }
  }
`;

export const MUTATION_CART_DISCOUNT = /* GraphQL */ `
  ${CART_FIELDS}
  mutation CartDiscount($cartId: ID!, $discountCodes: [String!]) {
    cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
      cart { ...CartFields }
      userErrors { field message }
    }
  }
`;
