const test = require('node:test');
const assert = require('node:assert/strict');
const { isDeepStrictEqual } = require('node:util');
const { parseCatalogQuery } = require('../utils/catalogQuery');
const Product = require('../model/product');
const Order = require('../model/order');

test('declares indexes for catalog and user-order access paths', () => {
  const productIndexes = Product.schema.indexes().map(([fields]) => fields);
  const orderIndexes = Order.schema.indexes().map(([fields]) => fields);

  for (const expected of [
    { category: 1, createdAt: -1 },
    { seller: 1, createdAt: -1 },
    { createdAt: -1 },
    { price: 1 },
    { 'rating.stars': -1 },
  ]) {
    assert.ok(productIndexes.some((index) => isDeepStrictEqual(index, expected)));
  }
  assert.ok(orderIndexes.some((index) => isDeepStrictEqual(index, { user: 1, createdAt: -1 })));
});

test('parses bounded catalog filters, pagination, and allowlisted sorting', () => {
  const parsed = parseCatalogQuery({
    page: '3',
    limit: '12',
    minPrice: '10.5',
    maxPrice: '50',
    minRating: '4',
    inStock: 'true',
    sort: 'price_asc',
    category: 'Kitchen',
    q: 'glass',
  });

  assert.deepEqual(parsed.pagination, { page: 3, limit: 12, skip: 24 });
  assert.deepEqual(parsed.sort, { price: 1 });
  assert.deepEqual(parsed.filter, {
    $and: [
      { category: /^Kitchen$/i },
      { $or: [{ name: /^glass/i }, { category: /^glass/i }] },
      { price: { $gte: 10.5, $lte: 50 } },
      { 'rating.stars': { $gte: 4 } },
      { stock: { $gt: 0 } },
    ],
  });
});

test('keeps legacy list calls unpaginated and applies a bounded default for search', () => {
  assert.equal(parseCatalogQuery({}).pagination, null);
  assert.deepEqual(parseCatalogQuery({ page: '2' }, { defaultLimit: 20 }).pagination, {
    page: 2,
    limit: 20,
    skip: 20,
  });
  assert.deepEqual(parseCatalogQuery({ page: '2' }).pagination, {
    page: 2,
    limit: 24,
    skip: 24,
  });
});

test('caps explicit page sizes at 50', () => {
  assert.deepEqual(parseCatalogQuery({ limit: '500' }).pagination, {
    page: 1,
    limit: 50,
    skip: 0,
  });
});

test('rejects invalid ranges, numeric inputs, booleans, and sort keys', () => {
  for (const query of [
    { minPrice: '-1' },
    { minPrice: '20', maxPrice: '10' },
    { minRating: '6' },
    { page: '0' },
    { page: '1.5' },
    { limit: '0' },
    { category: '' },
    { inStock: 'sometimes' },
    { sort: 'random' },
  ]) {
    assert.throws(() => parseCatalogQuery(query), { name: 'CatalogQueryError' });
  }
});

test('escapes search text before constructing prefix expressions', () => {
  const { filter } = parseCatalogQuery({ q: 'C++' });
  assert.equal(filter.$or[0].name.test('C++ mug'), true);
  assert.equal(filter.$or[0].name.test('C mug'), false);
});
