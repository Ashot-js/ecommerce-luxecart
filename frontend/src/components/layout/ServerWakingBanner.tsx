import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

const SHOW_AFTER_MS = 3000;

/**
 * Render while products are loading. The free Render server sleeps without visitors and needs
 * up to a minute to wake up; a normal load finishes before the delay, so the banner never shows.
 */
export default function ServerWakingBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setVisible(true), SHOW_AFTER_MS);
    return () => clearTimeout(id);
  }, []);

  if (!visible) return null;

  return (
    <div className="offline-banner offline-banner--waking" role="status">
      <Clock size={16} /> Our free server is waking up — products will appear within a minute.
    </div>
  );
}
