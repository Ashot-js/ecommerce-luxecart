import { lazy, type ComponentType } from 'react';

const RELOADED_KEY = 'luxecart-reloaded';
// This code is part of the main bundle, and the name of that file changes with every release.
const version = import.meta.url;

/**
 * Asks for the page files once more and tells whether the site answers. This also clears failed preloads:
 * Safari keeps them even after a reload (https://bugs.webkit.org/show_bug.cgi?id=270357).
 */
function siteAnswers(): Promise<boolean> {
  const files = [...document.querySelectorAll<HTMLLinkElement>('link[rel="modulepreload"]')];
  const requests = files.map(({ href }) => fetch(href, { method: 'HEAD', signal: AbortSignal.timeout(5000) }));
  return Promise.all(requests).then(() => true, () => false);
}

let isReloading = false;

/** Only one reload per version: if it did not help, the file is really broken and the error page is shown. */
async function reloadOnce(error: unknown): Promise<never> {
  const willHelp = sessionStorage.getItem(RELOADED_KEY) !== version && (await siteAnswers());
  // The visitor may open one more page while the reload is on its way: it goes on, and the last page wins.
  if (!willHelp && !isReloading) throw error;
  isReloading = true;
  sessionStorage.setItem(RELOADED_KEY, version);
  window.location.reload();
  return new Promise<never>(() => {}); // never settles: no error on the screen while the page is being reloaded
}

/**
 * A lazy page that survives a release. Every release renames the page files, so a tab opened before it
 * asks for a file that is gone. The address is already right by then, and a reload opens it in the new version.
 */
export const lazyPage = (load: () => Promise<{ default: ComponentType }>) =>
  lazy(() => load().catch(reloadOnce));

/** The visitor's own reload, from the error page. */
export async function reloadPage() {
  await siteAnswers();
  window.location.reload();
}
