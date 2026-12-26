/**
 * Recursively removes keys starting with "$" or containing "." to block
 * MongoDB operator injection inside request bodies, query params, and URL params.
 */
const stripUnsafeKeys = (value) => {
  if (Array.isArray(value)) {
    return value.map(stripUnsafeKeys);
  }

  if (value !== null && typeof value === 'object') {
    const cleaned = {};
    for (const [key, nested] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      cleaned[key] = stripUnsafeKeys(nested);
    }
    return cleaned;
  }

  return value;
};

export const sanitizeRequest = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = stripUnsafeKeys(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = stripUnsafeKeys(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = stripUnsafeKeys(req.params);
  }
  next();
};
