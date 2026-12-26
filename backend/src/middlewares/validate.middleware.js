import { ValidationError } from '../errors/app.error.js';

/**
 * Validates req.body, req.query, and req.params against Zod schemas.
 * Stores parsed, coerced, stripped output back onto the request object.
 */
export const validate = (schemas) => (req, _res, next) => {
  const details = [];

  for (const target of ['params', 'query', 'body']) {
    const schema = schemas[target];
    if (!schema) continue;

    const result = schema.safeParse(req[target]);
    if (!result.success) {
      for (const issue of result.error.issues) {
        details.push({
          field: issue.path.length > 0 ? issue.path.join('.') : target,
          message: issue.message,
        });
      }
    } else {
      req[target] = result.data;
    }
  }

  if (details.length > 0) {
    return next(new ValidationError(details[0].message, details));
  }

  return next();
};
