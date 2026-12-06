/** Validates a user-supplied URL. Never fetches it. Returns { valid, url?, message? }. */
function validateUrl(input) {
  if (typeof input !== 'string' || !input.trim()) {
    return { valid: false, message: 'Enter a website URL.' };
  }
  const value = input.trim();
  if (value.length > 2048) return { valid: false, message: 'URL is too long (max 2048 characters).' };
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return { valid: false, message: 'Enter a full URL such as https://www.example.com.' };
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return { valid: false, message: 'Only http:// and https:// URLs are supported.' };
  }
  const host = parsed.hostname;
  if (!host.includes('.') && host !== 'localhost') {
    return { valid: false, message: 'The URL needs a valid domain, for example example.com.' };
  }
  return { valid: true, url: value };
}

module.exports = validateUrl;
