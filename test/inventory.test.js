const test = require('node:test');
const assert = require('node:assert/strict');

const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

test('CURRENT BEHAVIOUR: qty equal to one sellable unit is accepted', () => {
  const products = [{ id: 1, name: 'Last unit', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: qty above one sellable unit is rejected', () => {
  const products = [{ id: 1, name: 'Last unit', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Last unit is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: qty zero passes the stock check', () => {
  const products = [{ id: 1, name: 'Available item', stock: 5, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: reserved stock is excluded and the remaining unit is accepted', () => {
  const products = [{ id: 1, name: 'Reserved item', stock: 4, reserved: 3 }];

  assert.equal(inventory.getSellableStock(products[0]), 1);
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: cancelling a pending order restores physical stock exactly once', () => {
  const product = {
    id: 7,
    sku: 'TEST-007',
    name: 'Test item',
    hsn: '1006',
    price: 20,
    stock: 10,
    reserved: 3
  };
  // Match the persisted order line shape assembled in routes/orders.js.
  const item = {
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: product.hsn,
    price: product.price,
    qty: 2
  };
  const order = {
    id: 1001,
    status: 'pending',
    paymentMode: 'cash',
    items: [item],
    total: 40
  };
  const db = { products: [product], orders: [order] };

  const beforeOrder = { stock: product.stock, reserved: product.reserved };
  inventory.reserve(db.products, order.items);
  const afterReserve = { stock: product.stock, reserved: product.reserved };
  const result = orders.cancel(db, order.id, 'Characterization test');
  const afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual(beforeOrder, { stock: 10, reserved: 3 });
  assert.deepEqual(afterReserve, { stock: 8, reserved: 3 });
  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.deepEqual(afterCancel, { stock: 10, reserved: 3 });

  const secondCancel = orders.cancel(db, order.id, 'Repeated cancellation');
  assert.equal(secondCancel.ok, false);
  assert.deepEqual({ stock: product.stock, reserved: product.reserved }, afterCancel);
});

test('REGRESSION: exactly the remaining sellable quantity is accepted, but more is rejected', () => {
  const products = [{ id: 1, name: 'Partly reserved item', stock: 4, reserved: 3 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
});

test('REGRESSION: cancelling a pending order restores stock exactly once', () => {
  const product = {
    id: 7,
    sku: 'TEST-007',
    name: 'Test item',
    hsn: '1006',
    price: 20,
    stock: 10,
    reserved: 3
  };
  const item = {
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: product.hsn,
    price: product.price,
    qty: 2
  };
  const order = {
    id: 1001,
    status: 'pending',
    paymentMode: 'cash',
    items: [item],
    total: 40
  };
  const db = { products: [product], orders: [order] };

  inventory.reserve(db.products, order.items);
  assert.deepEqual({ stock: product.stock, reserved: product.reserved }, { stock: 8, reserved: 3 });

  const result = orders.cancel(db, order.id, 'Regression test');
  assert.equal(result.ok, true);
  assert.deepEqual({ stock: product.stock, reserved: product.reserved }, { stock: 10, reserved: 3 });

  const secondCancel = orders.cancel(db, order.id, 'Repeated cancellation');
  assert.equal(secondCancel.ok, false);
  assert.deepEqual({ stock: product.stock, reserved: product.reserved }, { stock: 10, reserved: 3 });
});
