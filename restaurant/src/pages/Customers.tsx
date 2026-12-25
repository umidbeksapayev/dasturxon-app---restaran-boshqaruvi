import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pencil, Phone, Plus, Search, Trash2, Users } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { useFormat } from '../lib/format';
import { revenue, valid } from '../lib/stats';
import type { Customer } from '../types';
import { Button, Card, Empty, IconButton, Modal, PageHeader } from '../components/ui';
import CustomerForm from '../components/CustomerForm';
import { Avatar } from '../components/layout/Navbar';
import OrderDetails, { StatusBadge } from '../components/orders/OrderDetails';

export default function Customers() {
  const { customers, orders, t, deleteCustomer, ask, notify } = useStore();
  const { money, dateTime } = useFormat();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [form, setForm] = useState<Customer | 'new' | null>(null);
  const [order, setOrder] = useState<string>();

  const rows = customers
    .map((c) => {
      const history = orders.filter((o) => o.customerId === c.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return { ...c, history, count: valid(history).length, spent: revenue(history) };
    })
    .filter((c) => `${c.name} ${c.phone}`.toLowerCase().includes(q.toLowerCase()) || c.phone.replace(/\s/g, '').includes(q.replace(/\s/g, '') || ' '))
    .sort((a, b) => b.spent - a.spent);
  const selected = rows.find((c) => c.id === params.get('id'));
  const remove = (c: Customer) => ask({ title: t('confirmDelete'), text: `${c.name}. ${t('irreversible')}`, action: () => { deleteCustomer(c.id); setParams({}); notify(t('deleted')); } });
  const cols = 'sm:grid-cols-[1fr_90px_160px_120px_80px]';

  return (
    <>
      <PageHeader title={t('customers')} sub={`${customers.length}`}>
        <Button icon={Plus} onClick={() => setForm('new')}>{t('addCustomer')}</Button>
      </PageHeader>
      <Card>
        <div className="relative mb-3 sm:w-72">
          <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input className="field !pl-9" placeholder={`${t('name')}, ${t('phone').toLowerCase()}`} aria-label={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className={`hidden gap-3 border-b border-line px-2 py-2 text-xs font-bold text-muted sm:grid ${cols}`}>
          <span>{t('customer')}</span><span>{t('ordersShort')}</span><span>{t('spent')}</span><span>{t('lastVisit')}</span><span />
        </div>
        {!rows.length && <Empty icon={Users} text={t('nothing')} />}
        {rows.map((c) => (
          <div key={c.id} className={`grid grid-cols-[1fr_auto] items-center gap-3 border-b border-line px-2 py-3 text-sm transition-colors last:border-0 hover:bg-paper ${cols}`}>
            <button type="button" onClick={() => setParams({ id: c.id })} className="flex min-w-0 items-center gap-3 text-left">
              <Avatar name={c.name} />
              <span className="min-w-0">
                <b className="block truncate">{c.name}</b><span className="block text-xs text-muted">{c.phone}</span>
                <span className="tnum block text-xs font-bold text-brand-700 sm:hidden">{money(c.spent)} · {c.count}</span>
              </span>
            </button>
            <span className="tnum hidden font-bold sm:block">{c.count}</span>
            <span className="tnum hidden font-bold sm:block">{money(c.spent)}</span>
            <span className="hidden text-muted sm:block">{c.history[0] ? dateTime(c.history[0].createdAt) : '—'}</span>
            <span className="flex justify-end">
              <IconButton icon={Pencil} label={t('edit')} onClick={() => setForm(c)} />
              <IconButton icon={Trash2} label={t('delete')} className="hover:!text-red-600" onClick={() => remove(c)} />
            </span>
          </div>
        ))}
      </Card>

      {selected && (
        <Modal side title={selected.name} onClose={() => setParams({})}>
          <a href={`tel:${selected.phone.replace(/\s/g, '')}`} className="mb-4 flex items-center gap-2 text-sm font-bold text-brand-700 no-underline"><Phone size={15} />{selected.phone}</a>
          <div className="mb-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-paper p-4"><div className="text-xs font-bold text-muted">{t('ordersShort')}</div><b className="text-xl">{selected.count}</b></div>
            <div className="rounded-2xl bg-ink p-4 text-white"><div className="text-xs font-bold text-white/60">{t('spent')}</div><b className="tnum text-xl">{money(selected.spent)}</b></div>
          </div>
          <h4 className="m-0 mb-2 text-sm font-extrabold">{t('history')}</h4>
          {!selected.history.length && <p className="text-sm text-muted">{t('noOrders')}</p>}
          <div className="space-y-2">
            {selected.history.map((o) => (
              <button type="button" key={o.id} onClick={() => { setOrder(o.id); setParams({}); }} className="flex w-full flex-wrap items-center gap-2 rounded-xl border border-line p-3 text-left text-[13px] transition-colors hover:border-brand-600">
                <b>#{o.number}</b><span className="text-muted">{dateTime(o.createdAt)}</span><b className="tnum ml-auto">{money(o.total)}</b><StatusBadge status={o.status} />
              </button>
            ))}
          </div>
        </Modal>
      )}
      {form && <CustomerForm customer={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
      {order && <OrderDetails id={order} onClose={() => setOrder(undefined)} />}
    </>
  );
}
