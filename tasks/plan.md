# Implementation Plan: Marketplace Experience

Source spec: `docs/SPEC-marketplace-experience.md`

## Overview

Audit the current MERN marketplace, then improve catalog discovery and its shared storefront experience in small verified increments. Existing backend product, session, and order contracts remain intact.

## Audit

- Structure: `ecommerce-backend` owns Express routes/controllers/Mongoose models; `ecommerce-frontend/src` owns routed React pages, shared components, and fetch services.
- Query pressure: product list and category handlers return unbounded Mongoose documents; list reads do not use `.lean()` or request-controlled pagination. The product model has name/category indexes, but lacked seller/creation-time compound indexes; order lookups lacked a user/creation-time compound index.
- UI: the storefront already has a coherent cream/forest/copper palette and a hero, but filter chips are client-only, loading feedback is plain text, the navigation lacks a theme control, and many colors are hard-coded instead of using semantic tokens. The original copper accent also falls below AA contrast for small text and white-on-copper button labels.
- Constraints: backend `npm test` is a placeholder that always fails; use Node's built-in test runner without installing packages. Checkout money flow and socket lifecycle need deeper integration tests before changes.

## Architecture Decisions

- Keep all existing product routes and the `data` response field; add optional `pagination` metadata.
- Share query parsing between list/search/category handlers and allowlist sort options.
- Preserve unpaginated behavior for legacy calls that omit pagination parameters; the storefront opts into bounded pages.
- Add only additive compound indexes; use `.lean()` for read-only catalog results.
- Avoid new dependencies and defer checkout/socket changes that lack test coverage.

## Task List

### Phase 1: Foundation and Catalog
- [x] Audit existing product/search/category contracts and preserve behavior without pagination parameters.
- [x] Add tested catalog query parsing, input bounds, filter/sort handling, pagination, lean reads, and seller/time indexes.
- [x] Connect storefront search/category/filter controls and pagination to the additive query contract.

### Checkpoint: Catalog
- [x] Backend tests and frontend production build pass; full frontend lint reports 37 errors and 5 warnings, including pre-existing findings in unchanged code and untouched sections of modified files. Targeted ESLint passes for the modified home/category/header/layout/image-helper files; `service.js` and `ProductPage.jsx` retain baseline findings outside these changes.
- [x] Legacy response fields remain available.

### Phase 2: Storefront Polish
- [x] Add persistent light/dark mode, accessible autocomplete controls, and catalog loading/error/empty states.
- [x] Verify keyboard-accessible controls and 375px, 768px, and 1024px layouts in a browser; fix observed horizontal overflow.
- [x] Debounce price filters and darken low-contrast copper text/button colors for WCAG AA.

### Checkpoint: Storefront
- [x] Browser shows no horizontal overflow at requested widths; contrast calculations pass AA for updated copper text and button states. Product data/API and external font requests were unavailable in this environment, so those network errors remain unverified.

### Phase 3: Follow-up Modules
- [ ] Implement recently viewed/related products, seller sales/order management, coupons, concurrency-safe stock checkout validation, and chat typing indicators only with feature-specific tests/contracts.
- [ ] Complete remaining product, cart, checkout, tracking, and admin screen redesigns in separate reviewable changes.
- [ ] Add compression/cache policy only after the deployment and catalog freshness requirements are confirmed.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Existing consumers rely on full catalog lists | Missing items if defaults change | Keep full results for calls without explicit pagination; update only the storefront to request pages |
| Invalid numeric filters or arbitrary sort keys | Query errors or unsafe/slow reads | Validate and bound values, escape text search, and allowlist sorts |
| Legacy products lack `createdAt` | Unstable newest ordering | Use schema timestamps additively and `_id` ordering for the newest sort |
| Checkout/coupon changes affect money totals | Financial inconsistency | Defer until calculation precedence and end-to-end tests are defined |

## Open Questions

None block the catalog and storefront slices.
