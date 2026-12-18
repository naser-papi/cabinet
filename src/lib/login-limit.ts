const windowMs = 15 * 60 * 1000;
const maxAttempts = 8;

const attempts = new Map<string, { count: number; reset: number }>();

function slot(key: string) {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.reset <= now) {
    const next = { count: 0, reset: now + windowMs };
    attempts.set(key, next);
    return next;
  }
  return current;
}

export function loginLimited(key: string) {
  return slot(key).count >= maxAttempts;
}

export function recordLoginFailure(key: string) {
  const current = slot(key);
  current.count += 1;
}

export function clearLoginFailures(key: string) {
  attempts.delete(key);
}
