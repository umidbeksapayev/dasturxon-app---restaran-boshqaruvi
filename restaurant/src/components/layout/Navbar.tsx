import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Menu, Plus, Search, Settings as Cog, X } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { useFormat } from '../../lib/format';
import type { Lang } from '../../types';
import { Button, IconButton } from '../ui';
import { StatusBadge } from '../orders/OrderDetails';

export function Avatar({ name, src, className = 'size-9 text-xs' }: { name: string; src?: string; className?: string }) {
  if (src) return <img src={src} alt="" className={`${className} shrink-0 rounded-xl object-cover`} />;
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return <span className={`${className} grid shrink-0 place-items-center rounded-xl bg-brand-100 font-extrabold text-brand-700`}>{initials}</span>;
}

export default function Navbar({ onMenu }: { onMenu: () => void }) {
  const { t, lang, settings, saveSettings, orders, dishes, customers } = useStore();
  const { dateTime, money } = useFormat();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [bell, setBell] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const away = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) { setBell(false); setQ(''); } };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, []);

  const alerts = orders.filter((o) => o.status === 'new' || o.status === 'ready').reverse();
  const s = q.trim().toLowerCase();
  const results = s ? [
    ...orders.filter((o) => `#${o.number}`.includes(s)).slice(-4).reverse().map((o) => ({ key: o.id, title: `${t('order')} #${o.number}`, sub: money(o.total), to: `/orders?id=${o.id}` })),
    ...dishes.filter((d) => d.name.toLowerCase().includes(s)).slice(0, 4).map((d) => ({ key: d.id, title: d.name, sub: t('menu'), to: `/menu?q=${encodeURIComponent(d.name)}` })),
    ...customers.filter((c) => `${c.name} ${c.phone}`.toLowerCase().includes(s)).slice(0, 4).map((c) => ({ key: c.id, title: c.name, sub: c.phone, to: `/customers?id=${c.id}` })),
  ] : [];
  const go = (to: string) => { nav(to); setQ(''); setBell(false); setMobileSearch(false); };
  const panel = 'absolute z-30 mt-2 max-h-[70dvh] overflow-y-auto rounded-2xl border border-line bg-white p-2 shadow-lift animate-rise';
  const row = 'flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-paper';

  return (
    <header ref={root} className="sticky top-0 z-20 border-b border-line bg-white/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-6">
        <IconButton icon={Menu} label={t('menu')} className="lg:hidden" onClick={onMenu} />
        <div className={`${mobileSearch ? 'absolute inset-x-3 z-30 block' : 'hidden'} md:relative md:inset-auto md:block md:w-80`}>
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} aria-label={t('search')} className="field !pl-9 md:!bg-paper"
            onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) go(results[0].to); if (e.key === 'Escape') { setQ(''); setMobileSearch(false); } }} />
          {mobileSearch && <IconButton icon={X} label={t('close')} className="absolute top-0.5 right-0.5 md:hidden" onClick={() => { setMobileSearch(false); setQ(''); }} />}
          {s && (
            <div className={`${panel} inset-x-0`}>
              {results.length ? results.map((r) => (
                <button type="button" key={r.key} className={row} onClick={() => go(r.to)}><b>{r.title}</b><span className="text-xs text-muted">{r.sub}</span></button>
              )) : <div className="p-3 text-sm text-muted">{t('nothing')}</div>}
            </div>
          )}
        </div>
        <IconButton icon={Search} label={t('search')} className="md:hidden" onClick={() => setMobileSearch(true)} />
        <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
          <select aria-label={t('language')} value={lang} onChange={(e) => saveSettings({ lang: e.target.value as Lang })} className="rounded-xl border border-line bg-white px-2 py-2 text-xs font-bold uppercase">
            <option value="uz">UZ</option><option value="ru">RU</option><option value="en">EN</option>
          </select>
          <div className="relative">
            <IconButton icon={Bell} label={t('notifications')} onClick={() => setBell(!bell)} />
            {alerts.length > 0 && <span className="pointer-events-none absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-brand-700 text-[10px] font-bold text-white">{Math.min(alerts.length, 9)}</span>}
            {bell && (
              <div className={`${panel} fixed inset-x-3 top-14 sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:w-80`}>
                <div className="px-3 py-2 text-xs font-extrabold text-muted">{t('notifications')}</div>
                {alerts.length ? alerts.slice(0, 8).map((o) => (
                  <button type="button" key={o.id} className={row} onClick={() => go(`/orders?id=${o.id}`)}>
                    <span><b>#{o.number}</b><span className="ml-2 text-xs text-muted">{dateTime(o.createdAt)}</span></span><StatusBadge status={o.status} />
                  </button>
                )) : <div className="p-3 text-sm text-muted">{t('noNotif')}</div>}
              </div>
            )}
          </div>
          <Link to="/orders/new"><Button icon={Plus} tabIndex={-1} className="max-sm:!px-2.5"><span className="max-sm:sr-only">{t('newOrder')}</span></Button></Link>
          <Link to="/settings" className="flex items-center gap-2.5 rounded-xl text-ink no-underline" title={t('profile')}>
            <Avatar name={settings.profile.name} src={settings.profile.avatar} />
            <span className="hidden leading-tight 2xl:block"><span className="block text-[13px] font-bold">{settings.profile.name}</span><span className="block text-[11px] text-muted">{settings.profile.role}</span></span>
            <Cog size={15} className="hidden text-muted xl:block" />
          </Link>
        </div>
      </div>
    </header>
  );
}
