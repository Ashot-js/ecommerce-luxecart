import { isRouteErrorResponse, useRouteError } from 'react-router';
import { reloadPage } from '../utils/lazyPage';
import './ErrorPage.scss';

/** Replaces the router's technical error screen: a page crashed, could not be loaded or does not exist. */
export default function ErrorPage() {
  const error = useRouteError();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <div className="error-page" role="alert">
      <h1 className="error-page__title">{isNotFound ? 'Page not found' : 'Something went wrong'}</h1>
      <p className="error-page__text">
        {isNotFound
          ? 'There is no page at this address.'
          : 'Please reload the page. If that does not help, check your internet connection or try again later.'}
      </p>
      <div className="error-page__actions">
        {!isNotFound && (
          <button type="button" className="error-page__reload" onClick={reloadPage}>
            Reload page
          </button>
        )}
        {/* Not a router link: the whole site loads anew */}
        <a href="/" className="error-page__home">Go to home page</a>
      </div>
    </div>
  );
}
