import { Suspense } from 'react';
import { createBrowserRouter, ScrollRestoration } from 'react-router';
import Layout from './components/layout/Layout';
import { AuthInit, AuthGuard, AdminGuard, PageLoader } from './components/auth/Guards';
import ErrorPage from './pages/ErrorPage'; // not lazy: it opens when page files do not
import { lazyPage } from './utils/lazyPage';

const Home = lazyPage(() => import('./pages/Home'));
const Products = lazyPage(() => import('./pages/Products'));
const ProductDetail = lazyPage(() => import('./pages/ProductDetail'));
const Cart = lazyPage(() => import('./pages/Cart'));
const Checkout = lazyPage(() => import('./pages/Checkout'));
const Login = lazyPage(() => import('./pages/Login'));
const Register = lazyPage(() => import('./pages/Register'));
const Profile = lazyPage(() => import('./pages/Profile'));
const Orders = lazyPage(() => import('./pages/Orders'));

const AdminLayout = lazyPage(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazyPage(() => import('./pages/admin/Dashboard'));
const AdminProducts = lazyPage(() => import('./pages/admin/Products'));
const AdminOrders = lazyPage(() => import('./pages/admin/Orders'));

const page = (el: React.ReactNode) => <Suspense fallback={<PageLoader />}>{el}</Suspense>;

// New pages open at the top, Back and Forward return to the old place. A reload starts from the top too:
// the products load anew, and the page is too short at first for the browser or the router to go back.
window.history.scrollRestoration = 'manual';
const openedAt = Date.now();
const placeKey = ({ key }: { key: string }) => `${openedAt}-${key}`;
const scrollPosition = <ScrollRestoration getKey={placeKey} />;

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <AuthInit>
        <Layout />
        {scrollPosition}
      </AuthInit>
    ),
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: page(<Home />) },
      { path: 'products', element: page(<Products />) },
      { path: 'products/:slugOrId', element: page(<ProductDetail />) },
      { path: 'login', element: page(<Login />) },
      { path: 'register', element: page(<Register />) },
      {
        element: <AuthGuard />,
        children: [
          { path: 'cart', element: page(<Cart />) },
          { path: 'checkout', element: page(<Checkout />) },
          { path: 'profile', element: page(<Profile />) },
          { path: 'orders', element: page(<Orders />) },
        ],
      },
    ],
  },
  {
    path: '/admin',
    element: (
      <AuthInit>
        <AdminGuard />
        {scrollPosition}
      </AuthInit>
    ),
    errorElement: <ErrorPage />,
    children: [
      {
        element: page(<AdminLayout />),
        children: [
          { index: true, element: page(<AdminDashboard />) },
          { path: 'products', element: page(<AdminProducts />) },
          { path: 'orders', element: page(<AdminOrders />) },
        ],
      },
    ],
  },
]);
