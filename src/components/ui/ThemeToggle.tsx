'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { SunIcon, MoonIcon, ComputerDesktopIcon } from '@heroicons/react/24/outline';
import { useThemeStore, type Theme } from '@/lib/stores/themeStore';
import { useMessages } from '@/lib/i18n/useMessages';
import { cn } from '@/lib/utils';

interface ThemeOption {
  value: Theme;
  label: string;
  icon: ReactNode;
}

function useThemeOptions(): ThemeOption[] {
  const messages = useMessages();

  return [
    {
      value: 'system',
      label: messages.theme.system,
      icon: <ComputerDesktopIcon className="h-4 w-4" />,
    },
    {
      value: 'light',
      label: messages.theme.light,
      icon: <SunIcon className="h-4 w-4" />,
    },
    {
      value: 'dark',
      label: messages.theme.dark,
      icon: <MoonIcon className="h-4 w-4" />,
    },
  ];
}

export function ThemeToggle() {
  const { theme, setTheme } = useThemeStore();
  const [mounted, setMounted] = useState(false);
  const messages = useMessages();
  const themes = useThemeOptions();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-9 h-9 rounded-md" aria-hidden="true" />;
  }

  const currentTheme = themes.find((t) => t.value === theme) || themes[0];

  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => {
        const order: Theme[] = ['system', 'light', 'dark'];
        const index = order.indexOf(theme);
        const next = order[(index + 1) % order.length];
        setTheme(next);
      }}
      className={cn(
        'flex items-center justify-center w-9 h-9 rounded-md cursor-pointer',
        'border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700',
        'bg-transparent hover:bg-neutral-100/80 dark:hover:bg-neutral-800/90',
        'text-neutral-500 hover:text-primary dark:text-neutral-400 dark:hover:text-neutral-100',
        'transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40'
      )}
      title={`${messages.theme.currentTheme}: ${currentTheme.label}. ${messages.theme.cycleTheme}.`}
      aria-label={`${messages.theme.currentTheme}: ${currentTheme.label}`}
    >
      {theme === 'system' ? (
        <ComputerDesktopIcon className="h-4 w-4" />
      ) : theme === 'dark' ? (
        <MoonIcon className="h-4 w-4" />
      ) : (
        <SunIcon className="h-4 w-4" />
      )}
    </button>
  );
}

export function ThemeToggleDropdown() {
  return <ThemeToggle />;
}
