import { ipKeyGenerator, rateLimit, type Options } from 'express-rate-limit';

/**
 * Counts requests per visitor. On Render every request comes through Cloudflare, so req.ip is a proxy
 * shared by many visitors. Cloudflare puts the visitor's address into CF-Connecting-IP and refuses
 * requests that try to send this header themselves.
 */
export function limitPerVisitor(options: Partial<Options>) {
  return rateLimit({
    ...options,
    keyGenerator: (req) => ipKeyGenerator(req.get('cf-connecting-ip') ?? req.ip ?? ''),
  });
}
