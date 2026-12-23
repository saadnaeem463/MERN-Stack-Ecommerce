# Capability Map: Marketplace Experience

| Module | Responsibility | Depends on |
|---|---|---|
| `catalog-discovery` | Search, filtering, sorting, and pagination across product listings | — |
| `market-experience` | Shared visual system, responsive layout, theme, and accessible states | — |
| `product-engagement` | Product galleries, related items, and recently viewed products | `catalog-discovery` |
| `seller-operations` | Seller listings, sales summaries, and incoming-order updates | Existing order and product contracts |
| `checkout-promotions` | Coupon administration, discount calculation, and stock validation | Existing checkout and order contracts |
| `chat-presence` | Unread counts and typing indicators | Existing Socket.IO session/chat contracts |
| `platform-performance` | Query indexes, bounded list reads, image delivery, and route loading | `catalog-discovery`, `market-experience` |

Build order: `catalog-discovery` and `market-experience` → `product-engagement` and `seller-operations` → `checkout-promotions` and `chat-presence` → `platform-performance`.

The existing session, product, order, notification, and Socket.IO routes remain the compatibility boundary. New query parameters, schema fields, and response metadata must be additive.
