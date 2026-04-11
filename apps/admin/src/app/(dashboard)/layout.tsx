'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { toast } from 'sonner';
import { api } from '@/shared/api/client';
import { authService } from '@/shared/api/auth';
import { getPrimaryColorHsl } from '@market/shared-utils';
import { useSettingsQuery } from '@/entities/settings';
import { PasswordInput } from '@/shared/ui/shadcn/password-input';
import { Label } from '@/shared/ui/shadcn/label';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/shadcn/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/shared/ui/shadcn/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/shadcn/tooltip';
import { LayoutDashboard, Package, Grid3X3, SlidersHorizontal, ShoppingCart, Ticket, Image, HelpCircle, Info, Truck, CreditCard, Users, Settings, LogOut, Menu, Sun, Moon, Monitor, PanelLeftClose, PanelLeft, ShieldAlert, BarChart3, KeyRound } from 'lucide-react';
import { Badge } from '@/shared/ui/shadcn/badge';
import { Logo } from '@/shared/ui/logo';

import { hasAccess, type Role } from '@/shared/lib/roles';

type NavItem = { href: string; icon: React.ComponentType<{ className?: string }>; label: string; access?: Role | Role[]; badge?: React.ReactNode };
type NavGroup = { title: string; items: NavItem[]; access?: Role | Role[] };

const navGroups: NavGroup[] = [
  {
    title: '',
    items: [
      { href: '/', icon: LayoutDashboard, label: 'Главная' },
      { href: '/orders', icon: ShoppingCart, label: 'Заказы', access: 'SELLER' },
      { href: '/reports', icon: BarChart3, label: 'Отчёты', access: 'ADMIN' },
    ],
  },
  {
    title: 'Каталог',
    access: 'EDITOR',
    items: [
      { href: '/products', icon: Package, label: 'Товары' },
      { href: '/categories', icon: Grid3X3, label: 'Категории' },
      { href: '/specs', icon: SlidersHorizontal, label: 'Характеристики' },
    ],
  },
  {
    title: 'Маркетинг',
    access: 'EDITOR',
    items: [
      { href: '/promotions/promo-codes', icon: Ticket, label: 'Промокоды' },
      { href: '/banners', icon: Image, label: 'Баннеры' },
    ],
  },
  {
    title: 'Настройки',
    access: 'EDITOR',
    items: [
      { href: '/delivery-methods', icon: Truck, label: 'Доставка' },
      { href: '/payment-methods', icon: CreditCard, label: 'Оплата' },
      { href: '/faq', icon: HelpCircle, label: 'FAQ' },
      { href: '/about', icon: Info, label: 'О компании' },
    ],
  },
  {
    title: 'Администрирование',
    access: 'ADMIN',
    items: [
      { href: '/users', icon: Users, label: 'Пользователи' },
      { href: '/settings', icon: Settings, label: 'Настройки' },
    ],
  },
];

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <Button variant="ghost" size="icon" className="h-9 w-9"><Sun className="h-4 w-4" /></Button>;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9">
          {theme === 'dark' ? <Moon className="h-4 w-4" /> : theme === 'system' ? <Monitor className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme('light')}><Sun className="h-4 w-4" /> Светлая</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('dark')}><Moon className="h-4 w-4" /> Тёмная</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('system')}><Monitor className="h-4 w-4" /> Системная</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ForceChangePassword({ onSuccess, onLogout }: { onSuccess: () => void; onLogout: () => void }) {
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPwd.length < 6) { setError('Минимум 6 символов'); return; }
    if (newPwd !== confirmPwd) { setError('Пароли не совпадают'); return; }

    const oldPassword = sessionStorage.getItem('tempPassword') || '';
    if (!oldPassword) { setError('Сессия истекла. Перезайдите'); return; }

    setLoading(true);
    try {
      await authService.changePassword(oldPassword, newPwd);
      sessionStorage.removeItem('tempPassword');
      toast.success('Пароль изменён');
      onSuccess();
    } catch {
      setError('Ошибка при смене пароля');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50">
      <div className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-sm space-y-4">
        <div className="text-center">
          <KeyRound className="h-10 w-10 text-primary mx-auto mb-2" />
          <h1 className="text-lg font-bold">Смена пароля</h1>
          <p className="text-sm text-muted-foreground mt-1">Установите новый пароль для вашего аккаунта</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label>Новый пароль</Label>
            <PasswordInput value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="Минимум 6 символов" autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label>Подтверждение</Label>
            <PasswordInput value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} placeholder="Повторите новый пароль" />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Сохранение...' : 'Установить пароль'}
          </Button>
          <Button type="button" variant="ghost" className="w-full text-muted-foreground" onClick={onLogout}>
            <LogOut className="h-4 w-4 mr-2" /> Выйти
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('sidebar-collapsed') === 'true';
  });

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('sidebar-collapsed', String(next));
      return next;
    });
  };

  const queryClient = useQueryClient();
  const pathname = usePathname();

  const { data: user, isLoading, error } = useQuery({
    queryKey: ['me'],
    queryFn: authService.me,
    retry: false,
  });

  const { data: settings } = useSettingsQuery();

  const canSeeOrders = !!user && hasAccess(user.role, 'SELLER');
  const { data: orderCounts } = useQuery({
    queryKey: ['order-counts'],
    queryFn: () => api.get('/admin/orders/counts').then((r) => r.data.data ?? r.data),
    refetchInterval: 30_000,
    enabled: canSeeOrders,
  });

  const newOrdersCount = orderCounts?.NEW ?? 0;

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  };

  useEffect(() => {
    if (error) router.push('/login');
  }, [error, router]);

  useEffect(() => {
    if (!settings?.primaryColor) return;
    const hsl = getPrimaryColorHsl(settings.primaryColor);
    document.documentElement.style.setProperty('--primary', hsl);
    document.documentElement.style.setProperty('--ring', hsl);
    try { localStorage.setItem('market-primary', settings.primaryColor); } catch {}
  }, [settings?.primaryColor]);

  const logout = () => {
    queryClient.clear();
    sessionStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/login');
  };

  if (isLoading) return <div className="flex items-center justify-center min-h-screen">Загрузка...</div>;
  if (!user) return null;

  if (user.mustChangePass) {
    return <ForceChangePassword onSuccess={() => queryClient.invalidateQueries({ queryKey: ['me'] })} onLogout={logout} />;
  }
  const visibleGroups = navGroups
    .filter((g) => hasAccess(user.role, g.access))
    .map((g) => ({ ...g, items: g.items.filter((i) => hasAccess(user.role, i.access)) }))
    .filter((g) => g.items.length > 0);

  // Route-level access control
  const routeAccess: [string[], Role | Role[]][] = [
    [['/orders'], 'SELLER'],
    [['/products', '/categories', '/specs', '/promotions', '/banners', '/delivery-methods', '/payment-methods', '/faq', '/about'], 'EDITOR'],
    [['/reports', '/users', '/settings'], 'ADMIN'],
  ];
  const isBlockedRoute = routeAccess.some(([paths, access]) =>
    paths.some((p) => pathname.startsWith(p)) && !hasAccess(user.role, access),
  );

  return (
    <div className="flex min-h-screen">
      {/* Mobile sidebar - always full width */}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-50 w-64 bg-[hsl(var(--sidebar))] text-[hsl(var(--sidebar-foreground))] border-r transform transition-transform flex flex-col lg:hidden',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
      )}>
        <div className="flex items-center justify-between p-4 border-b">
          <Logo logoUrl={settings?.logoUrl} storeName={settings?.storeName} />
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)}>✕</Button>
        </div>
        <nav className="p-3 flex-1 overflow-y-auto space-y-4">
          {visibleGroups.map((group, gi) => (
            <div key={gi}>
              {group.title && <p className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">{group.title}</p>}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isActive(item.href);
                  const badge = item.href === '/orders' && newOrdersCount > 0 ? newOrdersCount : null;
                  return (
                    <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}
                      className={cn(
                        'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                        active ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                      )}>
                      <item.icon className="h-4 w-4" />
                      <span className="flex-1">{item.label}</span>
                      {badge && <Badge variant="destructive" className="h-5 min-w-5 px-1.5 text-[10px] font-semibold">{badge}</Badge>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Desktop sidebar - collapsible */}
      <aside className={cn(
        'hidden lg:flex flex-col shrink-0 sticky top-0 h-screen bg-[hsl(var(--sidebar))] text-[hsl(var(--sidebar-foreground))] border-r transition-all duration-200',
        collapsed ? 'w-16' : 'w-64',
      )}>
        <div className={cn('flex items-center border-b shrink-0', collapsed ? 'justify-center p-3' : 'justify-between p-4')}>
          <Logo logoUrl={settings?.logoUrl} storeName={settings?.storeName} collapsed={collapsed} />
        </div>
        <nav className={cn('flex-1 overflow-y-auto space-y-4', collapsed ? 'p-2' : 'p-3')}>
          {visibleGroups.map((group, gi) => (
            <div key={gi}>
              {group.title && !collapsed && (
                <p className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">{group.title}</p>
              )}
              {group.title && collapsed && gi > 0 && <div className="border-t my-2" />}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isActive(item.href);
                  const badge = item.href === '/orders' && newOrdersCount > 0 ? newOrdersCount : null;
                  return collapsed ? (
                    <Tooltip key={item.href}>
                      <TooltipTrigger asChild>
                        <Link href={item.href}
                          className={cn(
                            'relative flex items-center justify-center rounded-md p-2 transition-colors',
                            active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                          )}>
                          <item.icon className="h-5 w-5" />
                          {badge && (
                            <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-semibold flex items-center justify-center">
                              {badge}
                            </span>
                          )}
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent side="right">{item.label}{badge ? ` (${badge} новых)` : ''}</TooltipContent>
                    </Tooltip>
                  ) : (
                    <Link key={item.href} href={item.href}
                      className={cn(
                        'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                        active ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                      )}>
                      <item.icon className="h-4 w-4" />
                      <span className="flex-1">{item.label}</span>
                      {badge && <Badge variant="destructive" className="h-5 min-w-5 px-1.5 text-[10px] font-semibold">{badge}</Badge>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/20 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-[hsl(var(--content))]">
        <header className="sticky top-0 z-30 flex items-center gap-4 border-b bg-background px-6 py-3">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}><Menu className="h-5 w-5" /></Button>
          <Button variant="ghost" size="icon" className="hidden lg:flex" onClick={toggleCollapsed}>
            {collapsed ? <PanelLeft className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </Button>
          <div className="flex-1" />

          <ThemeToggle />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 rounded-lg px-3 py-1.5 hover:bg-accent transition-colors outline-none">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary shrink-0">
                  {user.displayName?.[0]}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-sm font-medium leading-none">{user.displayName}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{user.role}</p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <p className="text-sm font-medium">{user.displayName}</p>
                <p className="text-xs text-muted-foreground">{user.username}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/profile')}>
                <Users className="h-4 w-4" /> Мой профиль
              </DropdownMenuItem>
              {hasAccess(user.role, 'ADMIN') && (
                <DropdownMenuItem onClick={() => router.push('/settings')}>
                  <Settings className="h-4 w-4" /> Настройки
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                <LogOut className="h-4 w-4" /> Выйти
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex-1 p-6">
          {isBlockedRoute ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <ShieldAlert className="h-12 w-12 mb-4" />
              <p className="text-lg font-medium">Нет доступа</p>
              <p className="text-sm mt-1">У вас недостаточно прав для просмотра этой страницы</p>
            </div>
          ) : children}
        </main>
      </div>
    </div>
  );
}
