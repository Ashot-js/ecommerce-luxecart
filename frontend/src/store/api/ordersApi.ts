import { api, waitForServer } from './baseApi';
import type { Order, ShippingInfo } from '../../types';

export const ordersApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getOrders: builder.query<{ data: Order[] }, void>({
      query: () => '/orders',
      extraOptions: waitForServer,
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({ type: 'Orders' as const, id })),
              { type: 'Orders', id: 'LIST' },
            ]
          : [{ type: 'Orders', id: 'LIST' }],
    }),

    getOrder: builder.query<{ data: Order }, string>({
      query: (orderId) => `/orders/${orderId}`,
      providesTags: (_result, _error, orderId) => [{ type: 'Order', id: orderId }],
    }),

    createOrder: builder.mutation<{ data: Order }, ShippingInfo>({
      query: (body) => ({
        url: '/orders',
        method: 'POST',
        body,
      }),
      // The server empties the cart together with the order.
      invalidatesTags: [{ type: 'Orders', id: 'LIST' }, 'Cart'],
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useGetOrderQuery,
  useCreateOrderMutation,
} = ordersApi;
