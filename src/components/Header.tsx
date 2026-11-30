import type { ReactNode, RefObject } from 'react';
import { Clock, Hash, Moon, Search, Star, Sun } from 'lucide-react';
import { routeHref } from '../route.ts';
import type { View } from '../route.ts';
import type { Theme } from '../preferences.ts';

export const views = [
  { id: 'timeline', label: 'Timeline', icon: Clock, hint: 'Image archive' },
  { id: 'tags', label: 'Tags', icon: Hash, hint: 'Browse by subject' },
  { id: 'starred', label: 'Starred', icon: Star, hint: 'Saved in this browser' },
] as const;

export function Header({ title, headingRef, view, theme, onThemeChange, onSearch, children }: {
  title: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
  view: View;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  onSearch: () => void;
  children: ReactNode;
}) {
  const isApple = /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <header className="site-header">
      <div className="header-row">
        <h1 className="view-title" ref={headingRef} tabIndex={-1}>{title}</h1>
        <div className="header-controls">
          <nav className="view-nav" aria-label="Gallery views">
            {views.map(({ id, label, icon: Icon }) => (
              <a className="view-tab" key={id} href={routeHref({ view: id, page: 1 })} aria-current={id === view ? 'page' : undefined}>
                <Icon aria-hidden="true" size={16} />
                {label}
              </a>
            ))}
          </nav>
          <button className="search-launcher" type="button" onClick={onSearch} aria-haspopup="dialog" aria-keyshortcuts="Meta+K Control+K">
            <Search size={16} aria-hidden="true" />
            Search
            <kbd>{isApple ? '⌘ K' : 'Ctrl K'}</kbd>
          </button>
          <div className="theme-switch">
            <button type="button" aria-label="Light theme" title="Light theme" aria-pressed={theme === 'light'} onClick={() => onThemeChange('light')}>
              <Sun size={17} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Dark theme" title="Dark theme" aria-pressed={theme === 'dark'} onClick={() => onThemeChange('dark')}>
              <Moon size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
      {children}
    </header>
  );
}
