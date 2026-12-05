# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a small Node.js/Express POS and khata ledger. `server.js` configures the HTTP app; `routes/` handles API requests; `lib/` contains pricing, tax, coupon, inventory, order, ledger, report, storage, date, and invoice logic. `config.js` holds shop and business settings. The browser app is in `public/` (`index.html`, `js/app.js`, and `css/style.css`). `data/db.json` is the local data store. Architecture documentation is in `docs/`. No test directory is currently present.

## Build, Test, and Development Commands

- `npm install` installs dependencies declared in `package.json`.
- `npm start` runs `node server.js` and serves the app at `http://localhost:3000` (or the configured `PORT`).
- `npm test` is currently a placeholder that exits with an error; do not treat it as a test suite.

There is no build, lint, or formatting script configured. For changes, inspect the affected route and library together; checkout calculations, for example, involve `routes/orders.js`, `lib/pricing.js`, `lib/coupons.js`, and `lib/tax.js`.

## Coding Style & Naming Conventions

Follow the existing CommonJS and ES5-style JavaScript in this repository: `require()` imports, `module.exports`/`exports`, `var`, callback-based Express handlers, and two-space indentation. Use lowercase filenames such as `orders.js`; name exported functions for their action, such as `computeTotals` or `recordSettlement`. Keep business rules in `lib/` and request parsing/HTTP responses in `routes/`.

## Testing Guidelines

No test framework or coverage requirement is configured. If adding tests, establish the framework and scripts explicitly, keep test names tied to observable behavior, and cover calculation boundaries (rounding, HSN fallback, coupon limits, stock limits, and settlement amounts). Until then, describe any manual checks performed; do not claim `npm test` passes.

## Commit & Pull Request Guidelines

Git history is not available in this checkout, so no repository-specific commit convention could be verified. Use short imperative subjects (for example, `Fix invoice GST calculation`). PRs should explain the behavior change, list validation performed, link related work when available, and include screenshots for visible UI changes.

## Security & Data Handling

Keep secrets and environment-specific values out of source control. `data/db.json` is mutable application data; preserve it when developing and avoid committing local customer/order changes. Validate request data at route boundaries and be careful with changes that write to this file.
