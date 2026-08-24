import type { NextFunction, Request, Response } from 'express';

/**
 * Fixed-window per-IP limiter. Single-process only — behind several instances use a
 * shared limiter (Redis) or the load balancer's own throttling in front of this.
 */
export function rateLimiter(perMinute: number) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  const sweeper = setInterval(() => {
    const now = Date.now();
    for (const [key, w] of windows) if (w.resetAt < now) windows.delete(key);
  }, 60_000);
  sweeper.unref(); // never keep the process alive just for cleanup

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip ?? req.socket.remoteAddress ?? 'unknown';
    const now = Date.now();
    const current = windows.get(ip);

    if (!current || current.resetAt < now) {
      windows.set(ip, { count: 1, resetAt: now + 60_000 });
      next();
      return;
    }
    if (current.count >= perMinute) {
      res.setHeader('Retry-After', Math.ceil((current.resetAt - now) / 1000));
      res.status(429).json({ error: 'rate_limited' });
      return;
    }
    current.count += 1;
    next();
  };
}
