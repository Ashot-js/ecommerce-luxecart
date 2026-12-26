import { createApi, fetchBaseQuery, retry } from '@reduxjs/toolkit/query/react';
import type { FetchBaseQueryError, RetryOptions } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../index';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const RETRY_EVERY_MS = 3000;
const MAX_RETRIES = 25;

/**
 * extraOptions for reads that wait for a sleeping server. While the free Render server wakes up
 * (about a minute), it usually holds the request but can also refuse it. A refusal arrives as a
 * network error, so ask again.
 */
export const waitForServer: RetryOptions = {
  backoff: () => new Promise((resolve) => setTimeout(resolve, RETRY_EVERY_MS)),
  retryCondition: (error, _args, { attempt }) =>
    (error as FetchBaseQueryError).status === 'FETCH_ERROR' && attempt <= MAX_RETRIES,
};

/** Seconds the shop's public data stays in memory, so Back shows a page at once and at the old place. */
export const KEEP_FOR_BACK = 600;

const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

export const api = createApi({
  reducerPath: 'api',
  // No retries unless an endpoint asks for them, so an order is never sent twice.
  baseQuery: retry(baseQuery, { maxRetries: 0 }),
  // Kept data older than a minute is shown at once and asked for again in the background.
  refetchOnMountOrArgChange: 60,
  tagTypes: ['Products', 'Product', 'Cart', 'Orders', 'Order', 'User', 'Categories', 'AdminStats'],
  endpoints: () => ({}),
});
