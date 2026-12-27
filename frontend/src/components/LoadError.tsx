import { CloudOff } from 'lucide-react';
import './LoadError.scss';

interface LoadErrorProps {
  title: string;
  error: unknown;
  onRetry: () => void;
}

/** Shown when the server failed to answer, so that a failure never looks like an empty cart or list. */
export default function LoadError({ title, error, onRetry }: LoadErrorProps) {
  const signedOut = (error as { status?: number | string } | undefined)?.status === 401;

  return (
    <div className="load-error" role="alert">
      <CloudOff size={48} strokeWidth={1.5} className="load-error__icon" />
      <h2 className="load-error__title">{title}</h2>
      <p className="load-error__text">
        {signedOut ? 'Please sign in to continue.' : 'The store server is unavailable right now. Please try again in a minute.'}
      </p>
      <button type="button" className="load-error__button" onClick={onRetry}>Try again</button>
    </div>
  );
}
