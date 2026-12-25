import { useNavigate } from 'react-router-dom';
import { Ban, Check, ChefHat, Clock, PackageCheck, Pencil, Sparkles, Trash2, XCircle } from 'lucide-react';
import { ACTIVE, useStore } from '../../store/StoreContext';
import { useFormat } from '../../lib/format';
import type { OrderStatus } from '../../types';
import { Button, Modal } from '../ui';

export const STATUSES: OrderStatus[] = ['new', 'preparing', 'ready', 'delivered', 'cancelled'];
export const statusMeta = {
  new: { key: 's_new', icon: Sparkles, cls: 'bg-blue-50 text-blue-700', color: '#2563eb' },
  preparing: { key: 's_preparing', icon: ChefHat, cls: 'bg-amber-50 text-amber-800', color: '#d97706' },
  ready: { key: 's_ready', icon: Check, cls: 'bg-brand-50 text-brand-700', color: '#059669' },
  delivered: { key: 's_delivered', icon: PackageCheck, cls: 'bg-ink/6 text-ink', color: '#3f4944' },
  cancelled: { key: 's_cancelled', icon: XCircle, cls: 'bg-red-50 text-red-700', color: '#dc2626' },
} as const;

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useStore();
  const { icon: Icon, cls, key } = statusMeta[status];
  return <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold whitespace-nowrap ${cls}`}><Icon size={12} strokeWidth={2.6} />{t(key)}</span>;
}

export const nextStep = { new: ['preparing', 'toPreparing'], preparing: ['ready', 'toReady'], ready: ['delivered', 'toDelivered'] } as const;

export function useOrderLabel() {
  const { tables, t } = useStore();
  return (o: { type: string; tableId?: string }) => {
    if (o.type === 'takeaway') return t('takeaway');
    const table = tables.find((x) => x.id === o.tableId);
    return table ? `${t('table')} ${table.number}` : t('dineIn');
  };
}

export default function OrderDetails({ id, onClose }: { id: string; onClose: () => void }) {
  const { orders, customers, dishes, t, setStatus, deleteOrder, ask, notify } = useStore();
  const { money, dateTime } = useFormat();
  const label = useOrderLabel();
  const nav = useNavigate();
  const o = orders.find((x) => x.id === id);
  if (!o) return null;
  const customer = customers.find((c) => c.id === o.customerId);
  const active = ACTIVE.includes(o.status);
  const next = nextStep[o.status as keyof typeof nextStep];
  const change = (s: OrderStatus) => { setStatus(o.id, s); notify(t('statusChanged')); };

  return (
    <Modal side title={<span className="flex items-center gap-2">{t('order')} #{o.number} <StatusBadge status={o.status} /></span>} onClose={onClose}
      footer={<>
        <Button variant="ghost" icon={Trash2} onClick={() => ask({ title: t('confirmDelete'), text: `#${o.number}. ${t('irreversible')}`, action: () => { deleteOrder(o.id); onClose(); notify(t('deleted')); } })}>{t('delete')}</Button>
        {active && <>
          <Button variant="danger" icon={Ban} onClick={() => ask({ title: t('cancelOrder'), text: t('confirmCancel'), action: () => change('cancelled') })}>{t('cancelOrder')}</Button>
          <Button variant="ghost" icon={Pencil} onClick={() => nav(`/orders/${o.id}/edit`)}>{t('edit')}</Button>
        </>}
        {next && <Button icon={statusMeta[next[0]].icon} className="w-full" onClick={() => change(next[0])}>{t(next[1])}</Button>}
      </>}>
      <div className="mb-4 grid grid-cols-2 gap-3 text-sm">
        {[[t('time'), dateTime(o.createdAt)], [t('table'), label(o)], [t('customer'), customer?.name ?? '—'], [t('phone'), customer?.phone ?? '—']].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-paper p-3"><div className="text-[11px] font-bold text-muted">{k}</div><div className="mt-0.5 font-bold">{v}</div></div>
        ))}
      </div>
      <ul className="m-0 list-none divide-y divide-line p-0">
        {o.items.map((i) => (
          <li key={i.dishId} className="flex items-center justify-between gap-3 py-3 text-sm">
            <div><b>{dishes.find((d) => d.id === i.dishId)?.name ?? i.name}</b><div className="tnum text-xs text-muted">{i.qty} × {money(i.price)}</div></div>
            <b className="tnum whitespace-nowrap">{money(i.qty * i.price)}</b>
          </li>
        ))}
      </ul>
      {o.note && <p className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><Clock size={16} className="shrink-0" />{o.note}</p>}
      <div className="mt-3 flex items-center justify-between rounded-2xl bg-ink px-4 py-3.5 text-white"><span className="text-sm text-white/70">{t('total')}</span><b className="tnum text-xl">{money(o.total)}</b></div>
    </Modal>
  );
}
