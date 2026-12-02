'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';

const OWNER_KEY = 'site_owner_mode';
const LEGACY_OWNER_KEY = 'cf_analytics_ignore';
const BEACON_CONFIG = '{"token":"c4b4aca69faa427193bbd33b0ee38c18"}';
const META_ENDPOINT = 'https://edge.jiahao116.workers.dev/v1/meta';

function isLocalHostname(hostname: string): boolean {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]' ||
    hostname.endsWith('.local')
  );
}

function generateVisitToken(): string {
  try {
    const bytes = new Uint8Array(12);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return '';
  }
}

export function SiteMeta() {
  const pathname = usePathname();
  const [shouldTrack, setShouldTrack] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const lastSentPathRef = useRef<string | null>(null);

  useEffect(() => {
    let timer: number | undefined;

    try {
      const { hostname, pathname: rawPath, search, hash } = window.location;

      if (isLocalHostname(hostname)) {
        return;
      }

      const params = new URLSearchParams(search);
      const toggle = params.get('analytics') ?? params.get('owner');

      if (toggle === 'off' || toggle === 'ignore' || toggle === '1') {
        localStorage.setItem(OWNER_KEY, '1');
        localStorage.setItem(LEGACY_OWNER_KEY, '1');
        params.delete('analytics');
        params.delete('owner');
        const nextQuery = params.toString();
        const cleanUrl = `${rawPath}${nextQuery ? `?${nextQuery}` : ''}${hash}`;
        window.history.replaceState(null, '', cleanUrl);
        setNotice('已在此浏览器开启站长免统计模式');
        timer = window.setTimeout(() => setNotice(null), 4500);
        return () => {
          if (timer !== undefined) window.clearTimeout(timer);
        };
      }

      if (toggle === 'on' || toggle === '0') {
        localStorage.removeItem(OWNER_KEY);
        localStorage.removeItem(LEGACY_OWNER_KEY);
        params.delete('analytics');
        params.delete('owner');
        const nextQuery = params.toString();
        const cleanUrl = `${rawPath}${nextQuery ? `?${nextQuery}` : ''}${hash}`;
        window.history.replaceState(null, '', cleanUrl);
        setNotice('已在此浏览器恢复访问记录');
        timer = window.setTimeout(() => setNotice(null), 4500);
      }

      if (
        localStorage.getItem(OWNER_KEY) === '1' ||
        localStorage.getItem(LEGACY_OWNER_KEY) === '1'
      ) {
        return () => {
          if (timer !== undefined) window.clearTimeout(timer);
        };
      }

      setShouldTrack(true);
    } catch {
      setShouldTrack(true);
    }

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!shouldTrack) return;
    const currentPath = pathname || window.location.pathname || '/';
    if (lastSentPathRef.current === currentPath) return;
    lastSentPathRef.current = currentPath;

    let visitToken = '';
    let enterAt = 0;
    let lastSentDur = -1;

    const startVisit = () => {
      visitToken = generateVisitToken();
      enterAt = Date.now();
      lastSentDur = -1;

      try {
        const z = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        const s =
          typeof window.screen !== 'undefined'
            ? `${window.screen.width}x${window.screen.height}`
            : '';

        void fetch(META_ENDPOINT, {
          method: 'POST',
          mode: 'cors',
          keepalive: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            k: visitToken,
            p: currentPath,
            t: document.title || '',
            r: document.referrer || '',
            l: navigator.language || '',
            z,
            s,
          }),
        }).catch(() => {
          // Silent fallback
        });
      } catch {
        // Silent fallback
      }
    };

    const sendLeave = () => {
      if (!visitToken || !enterAt) return;
      const dur = Math.max(0, Math.round((Date.now() - enterAt) / 1000));
      if (dur === lastSentDur) return;
      lastSentDur = dur;

      const body = JSON.stringify({
        a: 'u',
        k: visitToken,
        d: dur,
      });

      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        try {
          if (navigator.sendBeacon(META_ENDPOINT, body)) return;
        } catch {
          // Fallback to keepalive fetch
        }
      }

      try {
        void fetch(META_ENDPOINT, {
          method: 'POST',
          mode: 'cors',
          credentials: 'omit',
          keepalive: true,
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body,
        }).catch(() => {
          // Silent fallback
        });
      } catch {
        // Silent fallback
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        sendLeave();
      }
    };

    const onPageShow = (ev: PageTransitionEvent) => {
      if (ev.persisted) {
        startVisit();
      }
    };

    startVisit();

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', sendLeave);
    window.addEventListener('pageshow', onPageShow);

    return () => {
      sendLeave();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', sendLeave);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, [shouldTrack, pathname]);

  return (
    <>
      {shouldTrack && (
        <Script
          id="cf-site-beacon"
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
