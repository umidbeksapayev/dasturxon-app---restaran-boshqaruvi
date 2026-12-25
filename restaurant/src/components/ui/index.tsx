import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, X, AlertCircle, type LucideIcon } from 'lucide-react';
import { useStore } from '../../store/StoreContext';

type Variant = 'primary' | 'dark' | 'ghost' | 'soft' | 'danger';
const variants: Record<Variant, string> = {
  primary: 'bg-brand-700 text-white hover:bg-brand-600 shadow-[0_8px_18px_-10px_rgb(4_120_87/.7)]',
  dark: 'bg-ink text-white hover:bg-ink/85',
  ghost: 'bg-white border border-line text-ink hover:bg-paper',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
  danger: 'bg-red-50 text-red-700 hover:bg-red-100',
};

export function Button({ variant = 'primary', icon: Icon, children, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: LucideIcon }) {
  return (
    <button type="button" {...p} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold whitespace-nowrap transition-all duration-150 active:scale-[.97] disabled:opacity-50 ${variants[variant]} ${className}`}>
      {Icon && <Icon size={16} strokeWidth={2.4} />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string }) {
  return (
    <button type="button" aria-label={label} title={label} {...p} className={`inline-grid size-9 shrink-0 place-items-center rounded-xl text-muted transition-colors hover:bg-paper hover:text-ink ${className}`}>
      <Icon size={17} />
    </button>
  );
}

export function Card({ title, sub, action, children, className = '' }: { title?: string; sub?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 animate-rise rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5 ${className}`}>
      {title && (
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="m-0 text-[15px] font-extrabold tracking-tight">{title}</h2>
            {sub && <p className="m-0 mt-0.5 text-xs text-muted">{sub}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value, unit, hint, icon: Icon, delta, featured }: { label: string; value: string; unit?: string; hint?: string; icon: LucideIcon; delta?: number; featured?: boolean }) {
  return (
    <div className={`relative animate-rise overflow-hidden rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift sm:p-5 ${featured ? 'border-ink bg-ink text-white' : 'border-line bg-white shadow-card'}`}>
      {featured && <div aria-hidden className="absolute -top-16 -right-10 size-44 rounded-full bg-brand-600/35 blur-2xl" />}
      <div className="relative flex items-start justify-between gap-2">
        <span className={`text-[13px] font-semibold ${featured ? 'text-white/70' : 'text-muted'}`}>{label}</span>
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${featured ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-700'}`}><Icon size={17} /></span>
      </div>
      <div className="relative mt-2 flex flex-wrap items-baseline gap-x-1.5">
        <strong className="text-[22px] leading-tight font-extrabold tracking-tight sm:text-[28px]">{value}</strong>
        {unit && <span className={`text-xs font-semibold ${featured ? 'text-white/60' : 'text-muted'}`}>{unit}</span>}
      </div>
      <div className={`relative mt-2 flex flex-wrap items-center gap-1.5 text-xs ${featured ? 'text-white/60' : 'text-muted'}`}>
        {delta !== undefined && Number.isFinite(delta) && (
          <span className={`rounded-md px-1.5 py-0.5 font-bold ${delta >= 0 ? (featured ? 'bg-brand-400/20 text-brand-400' : 'bg-brand-50 text-brand-700') : featured ? 'bg-red-400/20 text-red-300' : 'bg-red-50 text-red-700'}`}>
            {delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(0)}%
          </span>
        )}
        <span>{hint}</span>
      </div>
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; count?: number }[] }) {
  return (
    <div role="group" className="inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-[#e9edeb] p-1">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
          className={`rounded-lg px-3 py-1.5 text-[13px] font-bold whitespace-nowrap transition-all ${value === o.value ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'}`}>
          {o.label}{o.count !== undefined && <span className="ml-1.5 text-[11px] opacity-60">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Modal({ title, onClose, children, footer, side }: { title: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode; side?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    document.addEventListener('keydown', onKey);
    ref.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, []);
  return createPortal(
    <div className={`fixed inset-0 z-50 flex animate-fade bg-ink/40 backdrop-blur-[2px] ${side ? 'justify-end' : 'items-end justify-center sm:items-center sm:p-4'}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" className={`flex flex-col bg-white shadow-lift outline-none ${side ? 'h-full w-full max-w-md animate-slide' : 'max-h-[92dvh] w-full max-w-lg animate-rise rounded-t-3xl sm:rounded-3xl'}`}>
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h3 className="m-0 text-base font-extrabold">{title}</h3>
          <IconButton icon={X} label="×" onClick={onClose} />
        </header>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-bold text-muted">{label}</span>{children}</label>;
}

export function Empty({ icon: Icon, text, children }: { icon: LucideIcon; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center text-sm text-muted">
      <span className="grid size-12 place-items-center rounded-2xl bg-paper"><Icon size={22} /></span>
      {text}{children}
    </div>
  );
}

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="m-0 text-2xl font-extrabold tracking-tight">{title}</h1>
        {sub && <p className="m-0 mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {children && <div className="flex max-w-full flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/** Toast va tasdiqlash oynasi (brauzer confirm() o'rniga) */
export function Overlays() {
  const { toast, confirm, ask, t } = useStore();
  return (
    <>
      {confirm && (
        <Modal title={confirm.title} onClose={() => ask(null)} footer={<>
          <Button variant="ghost" onClick={() => ask(null)}>{t('cancel')}</Button>
          <Button variant="danger" onClick={() => { confirm.action(); ask(null); }}>{t('confirm')}</Button>
        </>}>
          <p className="m-0 text-sm text-muted">{confirm.text}</p>
        </Modal>
      )}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4">
        {toast && (
          <div key={toast.id} className="flex animate-rise items-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-lift">
            {toast.bad ? <AlertCircle size={17} className="text-red-400" /> : <CheckCircle2 size={17} className="text-brand-400" />}
            {toast.text}
          </div>
        )}
      </div>
    </>
  );
}
