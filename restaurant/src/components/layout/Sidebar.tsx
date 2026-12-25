import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ReceiptText, Armchair, UtensilsCrossed, Users, BarChart3, Settings, X, ChefHat } from 'lucide-react';
import { ACTIVE, useStore } from '../../store/StoreContext';

const links = [
  { to: '/', key: 'dashboard', icon: LayoutDashboard },
  { to: '/orders', key: 'orders', icon: ReceiptText },
  { to: '/tables', key: 'tables', icon: Armchair },
  { to: '/menu', key: 'menu', icon: UtensilsCrossed },
  { to: '/customers', key: 'customers', icon: Users },
  { to: '/reports', key: 'reports', icon: BarChart3 },
  { to: '/settings', key: 'settings', icon: Settings },
] as const;

export function Logo({ className = 'size-10' }: { className?: string }) {
  const { settings } = useStore();
  return settings.logo
    ? <img src={settings.logo} alt="" className={`${className} shrink-0 rounded-xl bg-white object-cover`} />
    : <span className={`${className} grid shrink-0 place-items-center rounded-xl bg-brand-600 text-white`}><ChefHat size={21} /></span>;
}

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, settings, orders } = useStore();
  const active = orders.filter((o) => ACTIVE.includes(o.status)).length;
  // lg'da faqat ikonkalar, xl'da to'liq; mobil'da ochiladigan panel
  const label = 'lg:hidden xl:inline';
  return (
    <>
      {open && <div className="fixed inset-0 z-30 animate-fade bg-ink/50 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-y-auto bg-ink px-3 py-5 text-white transition-[transform,visibility] duration-300 lg:visible lg:w-20 lg:translate-x-0 xl:w-64 ${open ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}>
        <div className="mb-8 flex items-center gap-3 px-2 lg:justify-center xl:justify-start">
          <Logo />
          <div className={`min-w-0 ${label}`}>
            <div className="truncate text-base font-extrabold">{settings.restaurantName}</div>
            <div className="text-[11px] text-white/50">Restaurant OS</div>
          </div>
          <button type="button" aria-label={t('close')} className="ml-auto text-white/60 lg:hidden" onClick={onClose}><X size={20} /></button>
        </div>
        <nav className="space-y-1">
          {links.map(({ to, key, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={onClose} title={t(key)}
              className={({ isActive }) => `group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold no-underline transition-all lg:justify-center xl:justify-start ${isActive ? 'bg-white/10 text-white' : 'text-white/55 hover:bg-white/5 hover:text-white'}`}>
              {({ isActive }) => (<>
                {isActive && <span className="absolute left-0 h-5 w-1 rounded-r-full bg-brand-400" />}
                <Icon size={19} className={`shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-brand-400' : ''}`} />
                <span className={label}>{t(key)}</span>
                {key === 'orders' && active > 0 && <span className="ml-auto rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-bold lg:absolute lg:top-1 lg:right-1 lg:px-1.5 xl:static xl:px-2">{active}</span>}
              </>)}
            </NavLink>
          ))}
        </nav>
        <div className={`mt-auto pt-6 px-2 text-[11px] leading-relaxed text-white/40 ${label}`}>{t('demoBadge')}</div>
      </aside>
    </>
  );
}
