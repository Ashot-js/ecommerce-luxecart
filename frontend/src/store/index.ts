import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { api } from './api/baseApi';
import authReducer, { logout, setCredentials, suspendSession } from './slices/authSlice';
import cartReducer from './slices/cartSlice';
import uiReducer from './slices/uiSlice';

// Orders and the cart stay in memory for a while. When somebody signs out, or another person signs in
// after an expired session, all loaded data goes, so the next person never sees it.
const session = createListenerMiddleware();
session.startListening({
  matcher: isAnyOf(logout, suspendSession, setCredentials),
  effect: (_action, { dispatch, getOriginalState }) => {
    const wasSignedIn = (getOriginalState() as RootState).auth.user !== null;
    if (wasSignedIn) dispatch(api.util.resetApiState());
  },
});

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
    auth: authReducer,
    cart: cartReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(session.middleware).concat(api.middleware),
  devTools: import.meta.env.DEV,
});

// Enable refetchOnFocus/refetchOnReconnect
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
