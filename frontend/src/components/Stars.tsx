import { Star } from 'lucide-react';
import './Stars.scss';

/** Five stars, filled up to the rating. */
export default function Stars({ rating, size }: { rating: number | null; size: number }) {
  return [1, 2, 3, 4, 5].map((star) => (
    <Star key={star} size={size} className={`star${star <= (rating ?? 0) ? ' star--filled' : ''}`} />
  ));
}
