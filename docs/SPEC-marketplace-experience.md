# Spec: Marketplace Experience — V1

## Objective

Improve product discovery and the shopper-facing experience in the existing MERN marketplace without changing established authentication, cart, checkout, order, chat, review, wishlist, moderation, or admin contracts.

## Tech Stack

Keep the current Express 5, Mongoose, MongoDB, React 19, React Router 7, Tailwind CSS 4, shadcn/ui, and native Node test tooling. Do not add a dependency for this work.

## Commands

- Frontend lint: `npm --prefix ecommerce-frontend run lint`
- Frontend build: `npm --prefix ecommerce-frontend run build`
- Backend tests: `npm --prefix ecommerce-backend test`
- Backend start: `npm --prefix ecommerce-backend start`
- Frontend dev: `npm --prefix ecommerce-frontend run dev`

## Project Structure

- `ecommerce-backend/controller`, `routes`, and `model`: REST behavior and persistence.
- `ecommerce-backend/utils` and `test`: pure query/validation logic and its tests.
- `ecommerce-frontend/src/pages` and `components`: routed screens and reusable UI.
- `ecommerce-frontend/src/services`: frontend HTTP contracts.
- `docs`: capability boundaries and implementation notes.

## Code Style

Follow the existing CommonJS backend and ES module React conventions. Validate query inputs at the HTTP boundary, allowlist sort keys, and preserve the existing `{ data: [...] }` response while adding optional pagination metadata.

## Catalog API

The existing `GET /api/products`, `/api/products/search`, and `/api/products/category/:cat` routes accept additive `page`, `limit`, `category`, `q`, `minPrice`, `maxPrice`, `minRating`, `inStock`, and `sort` query parameters. Supported sort values are `newest`, `price_asc`, `price_desc`, and `rating`. Paginated responses keep `data` and add `pagination` (`page`, `limit`, `totalItems`, and `totalPages`); callers that do not request pagination keep their existing unpaginated behavior.

## Testing Strategy

Use Node's built-in `node:test` for backend query parsing and input edge cases; use the Vite production build and ESLint for the frontend. Verify browser layouts and keyboard-accessible controls at 375px, 768px, and 1024px where the browser runner is available. The repository currently has no frontend test runner. Repo-wide lint currently reports pre-existing findings in unchanged files; record targeted results separately rather than presenting the full lint run as clean.

## Boundaries

- Always: preserve existing route names and response fields; validate new query inputs; cap page sizes; retain existing session authorization and Cloudinary upload behavior.
- Ask first: add dependencies, change checkout money calculations, or change auth/session behavior.
- Never: modify deployment configuration or `.env` files; hardcode secrets; remove existing marketplace features.

## Success Criteria

- Existing product-list, category, and search callers continue to receive `data` arrays.
- Catalog clients can request bounded pages and filter/sort by price, rating, category, and stock.
- New query parsing is tested for invalid, boundary, and safe-sort inputs.
- Core marketplace layouts remain usable and legible at the specified mobile/tablet breakpoints.
- The frontend production build and backend tests pass; lint findings are reported accurately.

## Out of Scope (Deferred)

- Coupon/discount administration and checkout calculation: defer until discount precedence, stacking, tax/shipping order, and refund semantics can be tested end to end.
- Seller order status management and sales aggregation: defer until the existing order ownership/state-transition contract is verified.
- Stock reservation and checkout validation: defer until order creation can safely prevent overselling under concurrent checkouts; catalog stock badges are present, but this does not guarantee availability at purchase time.
- Chat typing presence: defer until event lifecycle and unauthorized room-join behavior are covered by socket tests.
- Recently viewed persistence and related-product ranking: defer pending data-retention and ranking requirements.
- Additional product image uploads beyond the existing three-image limit: defer pending upload-cost and storage policy.
- Full admin, tracking, checkout, and product-page redesign: separate screen-level slices after the shared visual system is established.
- Compression middleware and API caching headers: defer until deployment compression and data freshness policies are verified; no additional dependency or cache behavior is introduced in this slice.
- `ui-ux-pro-max`: not available in the repository's or session's skill catalog; use the existing Market Hall palette and current Tailwind/shadcn tokens instead.

## Open Questions

None block this compatibility-preserving V1 slice.
