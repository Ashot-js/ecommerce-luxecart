import fs from 'node:fs';
import tls from 'node:tls';

/**
 * TLS options for a database address. Supabase signs its servers with its own certificate authority
 * (public file from their dashboard, valid until April 2031), other hosts use the ordinary ones.
 */
export function databaseTls(url: string): false | tls.ConnectionOptions {
  if (/@(localhost|127\.0\.0\.1)[:/]/.test(url)) return false; // a local dev database usually has no TLS
  const supabase = fs.readFileSync(new URL('../../certs/supabase-ca.crt', import.meta.url), 'utf8');
  return { rejectUnauthorized: true, ca: [...tls.rootCertificates, supabase] };
}
