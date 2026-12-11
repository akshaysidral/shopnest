# ShopNest DynamoDB Data Model

## Scope and design

ShopNest uses one DynamoDB table with string partition and sort keys named
`pk` and `sk`. One global secondary index, `GSI1`, serves product listing and
order lookup. Product slugs use a base-table pointer item so they do not
consume another index.

The design follows the access patterns in Phase 1.1. The catalog listing is
sorted by product name. Names and slugs are normalized for keys, and product
IDs are appended to name sort keys to make them unique and deterministic.

## Table and index

| Structure | Partition key | Sort key | Purpose |
|---|---|---|---|
| `ShopNestTable` | `pk` (String) | `sk` (String) | Stores all entity and lookup items |
| `GSI1` | `gsi1pk` (String) | `gsi1sk` (String) | Lists products by name and finds an order by ID |

`GSI1` currently projects all attributes. Order lookup uses the index to find
the base-table `pk` and `sk`, then reads the full order from the table. The
index is eventually consistent; use a base-table read when a strongly
consistent read is required.

## Access patterns

| Access pattern | Operation | Key condition | Result |
|---|---|---|---|
| Get a product by ID | Table `GetItem` | `pk = PRODUCT#<product-id>` and `sk = META` | One product |
| List products by name | `GSI1` `Query` | `gsi1pk = PRODUCTS` and `begins_with(gsi1sk, NAME#)` | Products in ascending name order; paginate with `LastEvaluatedKey` |
| Find a product by slug | Two table `GetItem` operations | First `pk = SLUG#<normalized-slug>` and `sk = META`; then use the pointer's `productId` to get the product | One slug pointer and its product |
| Get a user's cart | Table `Query` | `pk = USER#<cognito-sub>` and `begins_with(sk, CART#ACTIVE#)` | Active cart metadata and its items |
| List a user's orders, newest first | Table `Query` | `pk = USER#<cognito-sub>` and `begins_with(sk, ORDER#)`; set `ScanIndexForward` to `false` | Orders in descending ULID order |
| Get one order by ID | `GSI1` `Query` | `gsi1pk = ORDER#<order-id>` and `gsi1sk = META` | The order's base-table keys, followed by a table `GetItem` for its full record |

## Item key layouts

| Item type | `pk` | `sk` | `GSI1` keys / relevant attributes |
|---|---|---|---|
| Product | `PRODUCT#<product-id>` | `META` | `gsi1pk = PRODUCTS`; `gsi1sk = NAME#<normalized-name>#<product-id>` |
| Product slug pointer | `SLUG#<normalized-slug>` | `META` | None; stores `entityType = ProductSlug` and `productId` |
| Active cart metadata | `USER#<cognito-sub>` | `CART#ACTIVE#META` | None |
| Active cart item | `USER#<cognito-sub>` | `CART#ACTIVE#ITEM#<product-id>` | None |
| Order | `USER#<cognito-sub>` | `ORDER#<ulid>` | `gsi1pk = ORDER#<order-id>`; `gsi1sk = META` |

`<...>` denotes a value substituted into the key, not literal angle brackets.
IDs used in composite keys must not contain `#`. The order ULID is part of the
sort key so reverse query order returns recent orders first.

## Write and query notes

- Create a product and its slug pointer together with a DynamoDB transaction.
  Use a conditional write on the pointer so two products cannot claim the same
  normalized slug.
- When a product slug changes, update the product and replace the old pointer
  with the new pointer atomically. Keep the product ID as the stable identity.
- Query `GSI1` for the catalog with a page limit and carry
  `LastEvaluatedKey` between pages. The product ID suffix gives products with
  equal normalized names a stable order.
- Keep each cart item separate so the user's cart can be queried as a
  collection using the `CART#ACTIVE#` sort-key prefix.
- Use the authenticated Cognito `sub` as the user partition-key value; do not
  use an email address as the ownership key.

## Phase 1.1 completion

- [x] Record the six required access patterns before implementing the table.
- [x] Define the `pk`/`sk` layouts and the single `GSI1`.
- [x] Choose the guide's slug-pointer alternative and name-sorted product
  listing.

This document designs the keys only. CDK resources and application
read/write code are subsequent Phase 1 tasks.
