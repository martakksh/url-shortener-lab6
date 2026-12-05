import crypto from 'node:crypto';

const ALIAS_REGEX = /^[a-zA-Z0-9_-]{3,20}$/;
const RESERVED_CODES = new Set(['api', 'api-docs', 'health']);
const BASE62_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function generateRandomCode(length = 6) {
  const bytes = crypto.randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += BASE62_CHARS[bytes[i] % BASE62_CHARS.length];
  }
  return result;
}

export function isValidHttpUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateAlias(alias) {
  if (typeof alias !== 'string' || !ALIAS_REGEX.test(alias)) {
    return {
      valid: false,
      message: 'Alias має містити від 3 до 20 символів (латинські літери, цифри, "-" або "_")',
    };
  }
  if (RESERVED_CODES.has(alias.toLowerCase())) {
    return {
      valid: false,
      message: `Alias "${alias}" є зарезервованим системним шляхом`,
    };
  }
  return { valid: true };
}
