# GeekDex

GeekDex is a Node.js/Express point of sale app with a business overview, inventory, customer credit (khata), GST invoices, and reconciliation reports. The source package retains the `shopledger` name.

## Run locally

```sh
npm install
npm start
```

Open `http://localhost:3000`. Set `PORT` to use another port. The app stores data in `data/db.json`; the repository includes anonymized demonstration data. Running the app can change that file, so keep a backup before experimenting with orders or settlements.

## Project layout

- `server.js` mounts the API and serves `public/`.
- `routes/` handles orders, products, customers, and reports.
- `lib/` contains pricing, tax, invoice, inventory, ledger, and storage logic.
- `test/inventory.test.js` covers stock checks and cancellation.
- `docs/architecture.svg` diagrams the app and order flow.

Run `node --test` for the inventory tests. The `npm test` script is a placeholder.
