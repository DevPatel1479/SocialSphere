/**
 * Lightweight client-side validation for instant UX feedback.
 * The backend Zod schemas remain the authoritative security boundary.
 */
export const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const mapFieldErrors = (errors = []) => {
  const map = {};
  if (!Array.isArray(errors)) return map;
  for (const item of errors) {
    if (item?.field && item?.message && !map[item.field]) {
      map[item.field] = item.message;
    }
  }
  return map;
};
