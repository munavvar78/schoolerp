'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Menu, X } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { logout } from '@/lib/api';
import { beginNavigationLoading } from '@/lib/navigation-loading';
import { PAGE_TITLES, navForRole, pathAllowed, GraduationCap } from '@/lib/nav';
import type { SessionPayload } from '@/lib/session';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { LoadingState } from './ui/alert';
import { NavigationLoadingWatcher, NavigationProgressBar } from './navigation-progress';

export function AppShell({
  session,
  children,
}: {
  session: SessionPayload;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const items = useMemo(
    () => navForRole(session.role, session.enabledModules),
    [session.role, session.enabledModules],
  );
  const allowed = pathAllowed(session.role, session.enabledModules, pathname);
  const title = PAGE_TITLES[pathname] ?? 'School ERP';

  useEffect(() => {
    const home = items[0]?.href;
    if (!allowed && home && home !== pathname) router.replace(home);
  }, [allowed, items, pathname, router]);

  async function onLogout() {
    await logout();
    router.replace('/login');
  }

  return (
    <div className="min-h-screen bg-slate-100 print:bg-white">
      <div className="flex min-h-screen">
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 flex h-full w-64 flex-col border-r border-slate-800 bg-slate-950 text-slate-100 transition-transform duration-200 ease-in-out print:hidden lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
            open ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          {/* Brand header */}
          <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-white/10 px-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600/20 text-brand-300 ring-1 ring-brand-500/30">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold tracking-wide text-white">BharatVidya ERP</div>
              <div className="truncate text-[10px] uppercase tracking-wider text-slate-400">School Operations</div>
            </div>
            <button
              className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable Navigation */}
          <nav className="custom-scrollbar flex-1 space-y-1 overflow-y-auto p-3 overscroll-contain">
            {items.map((item) => {
              const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(`${item.href}/`));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onMouseEnter={() => router.prefetch(item.href)}
                  onFocus={() => router.prefetch(item.href)}
                  onClick={() => {
                    setOpen(false);
                    if (pathname !== item.href) {
                      beginNavigationLoading({ restart: true });
                    }
                  }}
                  className={cn(
                    'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all',
                    active
                      ? 'bg-brand-600 text-white shadow-sm shadow-brand-900/40'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white',
                  )}
                >
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0 transition-colors',
                      active ? 'text-white' : 'text-slate-400 group-hover:text-slate-200',
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Sticky user & logout footer */}
          <div className="shrink-0 border-t border-white/10 bg-slate-950 p-3">
            <div className="mb-2 flex items-center gap-2.5 px-1">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-slate-300">
                {(session.user.name || session.user.email || 'U').slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-medium text-slate-200">{session.user.name || 'User'}</div>
                <div className="truncate text-[11px] text-slate-400">{session.user.email}</div>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full justify-center border-slate-700 bg-transparent text-slate-200 hover:bg-white/10 hover:text-white"
              onClick={onLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </aside>

        {open ? (
          <div
            className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm transition-opacity print:hidden lg:hidden"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <NavigationLoadingWatcher />
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur print:static print:border-0">
            <NavigationProgressBar />
            <button
              className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold text-slate-900">{title}</h1>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Badge tone="indigo">{session.role.replaceAll('_', ' ')}</Badge>
              <span className="hidden text-sm text-slate-600 sm:inline">{session.user.name}</span>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6 print:p-0">
            {allowed ? children : <LoadingState label="Opening your home…" />}
          </main>
        </div>
      </div>
    </div>
  );
}
