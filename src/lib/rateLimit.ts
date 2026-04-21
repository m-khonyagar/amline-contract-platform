type RateConfig = {
  windowMs: number;
  max: number;
};

type Bucket = {
  count: number;
  resetAt: number;
};

const store = new Map<string, Bucket>();

function now() {
  return Date.now();
}

export function hitRateLimit(key: string, config: RateConfig) {
  const ts = now();
  const existing = store.get(key);

  if (!existing || ts >= existing.resetAt) {
    const resetAt = ts + config.windowMs;
    const fresh: Bucket = { count: 1, resetAt };
    store.set(key, fresh);
    return {
      blocked: false,
      remaining: Math.max(0, config.max - fresh.count),
      retryAfterSec: Math.ceil(config.windowMs / 1000),
    };
  }

  existing.count += 1;
  if (existing.count > config.max) {
    return {
      blocked: true,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - ts) / 1000)),
    };
  }

  return {
    blocked: false,
    remaining: Math.max(0, config.max - existing.count),
    retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - ts) / 1000)),
  };
}

export function buildRateKey(parts: Array<string | undefined | null>) {
  return parts.filter(Boolean).join(':');
}

