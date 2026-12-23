const MAX_LIMIT = 50;
const DEFAULT_PAGE_SIZE = 24;
const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { 'rating.stars': -1 },
};

class CatalogQueryError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CatalogQueryError';
  }
}

function readString(query, key, maxLength) {
  const value = query[key];
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || value.length > maxLength) {
    throw new CatalogQueryError(`Invalid ${key}`);
  }
  return value;
}

function parseNumber(query, key, { min, max } = {}) {
  const raw = readString(query, key, 30);
  if (raw === undefined) return undefined;
  if (!raw.trim()) throw new CatalogQueryError(`Invalid ${key}`);

  const value = Number(raw);
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new CatalogQueryError(`Invalid ${key}`);
  }
  return value;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseCatalogQuery(query = {}, { defaultLimit = null } = {}) {
  const pageInput = parseNumber(query, 'page', { min: 1, max: 100000 });
  const requestedLimit = parseNumber(query, 'limit', { min: 1, max: Number.MAX_SAFE_INTEGER });
  const page = pageInput === undefined ? 1 : Math.floor(pageInput);
  const limit = requestedLimit === undefined
    ? pageInput === undefined
      ? defaultLimit
      : defaultLimit || DEFAULT_PAGE_SIZE
    : Math.min(Math.floor(requestedLimit), MAX_LIMIT);

  if (pageInput !== undefined && !Number.isInteger(pageInput)) {
    throw new CatalogQueryError('Invalid page');
  }
  if (requestedLimit !== undefined && !Number.isInteger(requestedLimit)) {
    throw new CatalogQueryError('Invalid limit');
  }
  if (defaultLimit !== null && (!Number.isInteger(defaultLimit) || defaultLimit < 1 || defaultLimit > MAX_LIMIT)) {
    throw new CatalogQueryError('Invalid default limit');
  }

  const conditions = [];
  const category = readString(query, 'category', 100)?.trim();
  const search = readString(query, 'q', 100)?.trim();
  const minPrice = parseNumber(query, 'minPrice', { min: 0, max: Number.MAX_SAFE_INTEGER });
  const maxPrice = parseNumber(query, 'maxPrice', { min: 0, max: Number.MAX_SAFE_INTEGER });
  const minRating = parseNumber(query, 'minRating', { min: 0, max: 5 });
  const stockFilter = readString(query, 'inStock', 5);
  const sortBy = readString(query, 'sort', 20);

  if (query.category !== undefined && !category) {
    throw new CatalogQueryError('Invalid category');
  }
  if (query.q !== undefined && search !== undefined && search.length === 0) {
    throw new CatalogQueryError('Invalid q');
  }
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw new CatalogQueryError('minPrice must not exceed maxPrice');
  }
  if (category) conditions.push({ category: new RegExp(`^${escapeRegex(category)}$`, 'i') });
  if (search) {
    const prefix = new RegExp(`^${escapeRegex(search)}`, 'i');
    conditions.push({ $or: [{ name: prefix }, { category: prefix }] });
  }

  const price = {};
  if (minPrice !== undefined) price.$gte = minPrice;
  if (maxPrice !== undefined) price.$lte = maxPrice;
  if (Object.keys(price).length) conditions.push({ price });
  if (minRating !== undefined) conditions.push({ 'rating.stars': { $gte: minRating } });

  if (stockFilter !== undefined) {
    if (stockFilter !== 'true' && stockFilter !== 'false') {
      throw new CatalogQueryError('Invalid inStock');
    }
    conditions.push({ stock: stockFilter === 'true' ? { $gt: 0 } : { $lte: 0 } });
  }

  if (sortBy !== undefined && !Object.hasOwn(SORTS, sortBy)) {
    throw new CatalogQueryError('Invalid sort');
  }

  return {
    filter: conditions.length > 1 ? { $and: conditions } : conditions[0] || {},
    pagination: limit === null ? null : { page, limit, skip: (page - 1) * limit },
    sort: sortBy ? SORTS[sortBy] : {},
  };
}

module.exports = { CatalogQueryError, parseCatalogQuery };
