import { useNavigate } from 'react-router';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import type { RootState } from '../store';
import { useAddToCartMutation } from '../store/slices/cartSlice';
import type { Product } from '../types';
import { apiErrorText } from '../utils/apiError';

/** Adds a product to the cart. The cart belongs to an account, so a signed-out visitor signs in first. */
export function useAddToCart() {
  const [addToCart, { isLoading: isAdding }] = useAddToCartMutation();
  const token = useSelector((s: RootState) => s.auth.token);
  const navigate = useNavigate();

  const add = async (product: Product, quantity = 1) => {
    // The login and registration pages read `from` and bring the visitor back to this product.
    const signIn = () => navigate('/login', { state: { from: `/products/${product.slug}` } });

    if (!token) {
      signIn();
      return;
    }
    try {
      await addToCart({ product_id: product.id, quantity }).unwrap();
      toast.success(`${product.name} added to cart`);
    } catch (err) {
      if ((err as { status?: number | string }).status === 401) signIn();
      else toast.error(apiErrorText(err));
    }
  };

  return { add, isAdding };
}
