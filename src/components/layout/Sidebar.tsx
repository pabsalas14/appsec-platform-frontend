"use client";

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

import type { NavItem } from '@/config/sidebar-sections';
import { SIDEBAR_SECTIONS } from '@/config/sidebar-sections';
import { CollapsibleNavSection, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useSidebarState } from '@/hooks/useSidebarState';
import { isBackofficeUser } from '@/lib/roles';
import { cn } from '@/lib/utils';

function SidebarLink({
  item,
  active,
  collapsed,
}: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
}) {
  const Icon = item.icon;
  const content = (
    <Link
      href={item.href}
      prefetch={true}
      className={cn(
        'group flex items-center gap-3 rounded-lg border border-transparent px-2.5 py-2 text-sm transition-all duration-150',
        'text-muted-foreground hover:border-white/[0.06] hover:bg-white/[0.04] hover:text-foreground',
        active &&
          'border-primary/25 bg-primary/[0.12] text-foreground shadow-sm shadow-primary/5 dark:bg-primary/15',
        collapsed && 'justify-center px-2',
      )}
    >
      <Icon
        className={cn(
          'h-4 w-4 shrink-0 opacity-80 group-hover:opacity-100',
          active && 'text-primary opacity-100',
        )}
      />
      {!collapsed && <span className="truncate font-medium tracking-tight">{item.label}</span>}
    </Link>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent side="right">{item.label}</TooltipContent>
      </Tooltip>
    );
  }
  return content;
}

/** Activo si coincide path; si `href` incluye query, también deben coincidir los params en la URL actual. */
function isItemActive(pathname: string, search: string, href: string) {
  const [pathPart, queryPart] = href.split('?');
  const base = pathPart || '/';
  const normSearch = search.startsWith('?') ? search.slice(1) : search;
  const have = new URLSearchParams(normSearch);

  if (base === '/') return pathname === '/';

  if (pathname !== base && !pathname.startsWith(`${base}/`)) return false;
  if (pathname !== base) return true;

  if (!queryPart) {
    const motor = have.get('motor');
    return motor == null || motor === '';
  }

  const want = new URLSearchParams(queryPart);
  for (const [k, v] of want.entries()) {
    if (have.get(k) !== v) return false;
  }
  return true;
}

export function Sidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString() ? `?${searchParams.toString()}` : '';
  const { collapsed, toggle } = useSidebarState();
  const { data: user } = useCurrentUser();
  const isAdmin = isBackofficeUser(user?.role);

  const canSeeItem = (item: NavItem): boolean => {
    // Fail-open para no ocultar módulos funcionales por desalineación temporal
    // entre catálogo de permisos y rutas del sidebar.
    if (item.adminOnly) return isAdmin;
    return true;
  };

  const renderItems = (items: NavItem[]) =>
    items
      .filter(canSeeItem)
      .map((item) => (
        <SidebarLink
          key={item.href}
          item={item}
          collapsed={collapsed}
          active={isItemActive(pathname, search, item.href)}
        />
      ));

  return (
    <aside
      className={cn(
        'relative flex h-full shrink-0 flex-col border-r border-border bg-card/40 backdrop-blur',
        'transition-[width] duration-200 ease-out print:hidden',
        collapsed ? 'w-16' : 'w-60',
      )}
      aria-label="Main navigation"
    >
      <div
        className={cn(
          'flex h-14 items-center gap-2 border-b border-border px-4',
          collapsed && 'justify-center px-2',
        )}
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <span className="text-sm font-bold">F</span>
        </div>
        {!collapsed && (
          <span className="truncate text-sm font-semibold text-foreground">Plataforma AppSec</span>
        )}
      </div>

      <nav className="flex-1 space-y-3 overflow-y-auto px-2.5 py-4">
        {SIDEBAR_SECTIONS.map((section) => {
          if (section.adminOnly && !isAdmin) return null;

          if (section.groups) {
            const visibleGroups = section.groups
              .map((g) => ({
                ...g,
                items: g.items.filter(canSeeItem),
              }))
              .filter((g) => g.items.length > 0);
            if (visibleGroups.length === 0) return null;

            return (
              <div key={section.title}>
                {collapsed ? (
                  <div className="space-y-0.5">
                    {visibleGroups.flatMap((g) => g.items).map((item) => (
                      <SidebarLink
                        key={item.href}
                        item={item}
                        collapsed={collapsed}
                        active={isItemActive(pathname, search, item.href)}
                      />
                    ))}
                  </div>
                ) : (
                  <CollapsibleNavSection title={section.title} defaultOpen>
                    <div className="space-y-1 border-l border-white/[0.06] pl-2">
                      {visibleGroups.map((g) => (
                        <CollapsibleNavSection
                          key={`${section.title}-${g.title}`}
                          title={g.title}
                          defaultOpen
                          triggerClassName="py-1 text-[10px] font-semibold normal-case tracking-normal text-muted-foreground"
                        >
                          {renderItems(g.items)}
                        </CollapsibleNavSection>
                      ))}
                    </div>
                  </CollapsibleNavSection>
                )}
              </div>
            );
          }

          const visibleItems = section.items!.filter(canSeeItem);
          if (visibleItems.length === 0) return null;

          return (
            <div key={section.title}>
              {collapsed ? (
                <div className="space-y-1">{renderItems(visibleItems)}</div>
              ) : (
                <CollapsibleNavSection title={section.title} defaultOpen>
                  <div className="space-y-1">{renderItems(visibleItems)}</div>
                </CollapsibleNavSection>
              )}
            </div>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={toggle}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className={cn(
          'absolute -right-3 top-16 flex h-6 w-6 items-center justify-center rounded-full',
          'border border-border bg-background text-muted-foreground shadow-sm',
          'hover:text-foreground hover:bg-accent transition-colors',
        )}
      >
        {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
      </button>
    </aside>
  );
}
