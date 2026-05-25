import { useEffect, useState } from 'react';
import styles from './OfflineIndicator.module.css';

export function OfflineIndicator() {
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );

  useEffect(() => {
    const onUp = () => setOnline(true);
    const onDown = () => setOnline(false);
    window.addEventListener('online', onUp);
    window.addEventListener('offline', onDown);
    return () => {
      window.removeEventListener('online', onUp);
      window.removeEventListener('offline', onDown);
    };
  }, []);

  if (online) return null;
  return (
    <div className={styles.banner} role="status">
      You are offline — changes will sync when you reconnect.
    </div>
  );
}
