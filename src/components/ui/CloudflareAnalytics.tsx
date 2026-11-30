'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';

const STORAGE_KEY = 'cf_analytics_ignore';
const BEACON_CONFIG = '{"token":"c4b4aca69faa427193bbd33b0ee38c18"}';

export function CloudflareAnalytics() {
  const [shouldTrack, setShouldTrack] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let timer: number | undefined;

    try {
      const { hostname, pathname, search, hash } = window.location;

      // Automatically exclude local development previews
      if (
        hostname === 'localhost' ||
        hostname === '127.0.0.1' ||
        hostname === '[::1]' ||
        hostname.endsWith('.local')
      ) {
        return;
      }

      // Allow owner to toggle exclusion via ?analytics=off / ?analytics=on
      const params = new URLSearchParams(search);
      const toggle = params.get('analytics');

      if (toggle === 'off' || toggle === 'ignore') {
        localStorage.setItem(STORAGE_KEY, '1');
        params.delete('analytics');
        const nextQuery = params.toString();
        const cleanUrl = `${pathname}${nextQuery ? `?${nextQuery}` : ''}${hash}`;
        window.history.replaceState(null, '', cleanUrl);
        setNotice('已在此浏览器排除站长访问统计（Cloudflare Web Analytics 已停用）');
        timer = window.setTimeout(() => setNotice(null), 4500);
        return () => {
          if (timer !== undefined) window.clearTimeout(timer);
        };
      }

      if (toggle === 'on') {
        localStorage.removeItem(STORAGE_KEY);
        params.delete('analytics');
        const nextQuery = params.toString();
        const cleanUrl = `${pathname}${nextQuery ? `?${nextQuery}` : ''}${hash}`;
        window.history.replaceState(null, '', cleanUrl);
        setNotice('已在此浏览器恢复访问统计');
        timer = window.setTimeout(() => setNotice(null), 4500);
      }

      if (localStorage.getItem(STORAGE_KEY) === '1') {
        return () => {
          if (timer !== undefined) window.clearTimeout(timer);
        };
      }

      setShouldTrack(true);
    } catch {
      // Fallback to normal tracking if storage access is restricted
      setShouldTrack(true);
    }

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  return (
    <>
      {shouldTrack && (
        <Script
          id="cloudflare-web-analytics"
          src="https://static.cloudflareinsights.com/beacon.min.js"
          type="module"
          data-cf-beacon={BEACON_CONFIG}
          strategy="afterInteractive"
        />
      )}
      {notice && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 rounded-lg bg-neutral-900/90 px-4 py-2.5 text-xs font-medium text-white shadow-lg backdrop-blur dark:bg-neutral-100/90 dark:text-neutral-900"
        >
          {notice}
        </div>
      )}
    </>
  );
}
