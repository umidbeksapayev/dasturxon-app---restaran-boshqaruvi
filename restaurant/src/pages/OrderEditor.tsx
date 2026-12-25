import { useState } from 'react';
import { useNavigate, useParams, useSearchParams, Navigate } from 'react-router-dom';
import { ArrowLeft, Check, Minus, Plus, Search, ShoppingCart, Trash2, UserPlus } from 'lucide-react';
import { ACTIVE, useStore } from '../store/StoreContext';
import { useFormat } from '../lib/format';
import type { OrderItem, OrderType } from '../types';
import { Button, Empty, IconButton, Modal, PageHeader, Segmented } from '../components/ui';
import DishImage from '../components/DishImage';
import CustomerForm from '../components/CustomerForm';

export default function OrderEditor() {
  const { id } = useParams();
  const { orders } = useStore();
  const existing = orders.find((o) => o.id === id);
  if (id && (!existing || !ACTIVE.includes(existing.status))) return <Navigate to="/orders" replace />;
  return <Editor key={id ?? 'new'} id={id} />;
}

function Editor({ id }: { id?: string }) {
  const { orders, dishes, categories, tables, customers, t, createOrder, updateOrder, notify } = useStore();
  const { money } = useFormat();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const existing = orders.find((o) => o.id === id);
  const presetTable = params.get('table') ?? undefined;

  const [items, setItems] = useState<OrderItem[]>(existing?.items ?? []);
  const [type, setType] = useState<OrderType>(existing?.type ?? 'dine_in');
  const [tableId, setTableId] = useState(existing?.tableId ?? presetTable ?? '');
  const [customerId, setCustomerId] = useState(existing?.customerId ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [sheet, setSheet] = useState(false);
  const [newCustomer, setNewCustomer] = useState(false);

  const total = items.reduce((a, i) => a + i.price * i.qty, 0);
  const count = items.reduce((a, i) => a + i.qty, 0);
  const shown = dishes.filter((d) => (cat === 'all' || d.category === cat) && d.name.toLowerCase().includes(q.toLowerCase()));

  const change = (dishId: string, delta: number) =>
    setItems((list) => list.map((i) => (i.dishId === dishId ? { ...i, qty: Math.min(999, i.qty + delta) } : i)).filter((i) => i.qty > 0));
  const add = (dishId: string) => {
    if (items.some((i) => i.dishId === dishId)) return change(dishId, 1);
    const d = dishes.find((x) => x.id === dishId)!;
    setItems([...items, { dishId, name: d.name, price: d.price, qty: 1 }]);
  };

  const submit = () => {
    if (!items.length) return notify(t('needItems'), true);
    if (type === 'dine_in' && !tables.some((x) => x.id === tableId)) return notify(t('needTable'), true);
    const draft = { items, type, tableId: type === 'dine_in' ? tableId : undefined, customerId: customerId || undefined, note: note.trim() || undefined };
    if (id) updateOrder(id, draft); else createOrder(draft);
    notify(id ? t('saved') : t('created'));
    nav(presetTable ? '/tables' : '/orders');
  };

  const cart = (
    <div className="space-y-3">
      <Segmented value={type} onChange={setType} options={[{ value: 'dine_in', label: t('dineIn') }, { value: 'takeaway', label: t('takeaway') }]} />
      {type === 'dine_in' && (
        <select className="field" aria-label={t('table')} value={tableId} onChange={(e) => setTableId(e.target.value)}>
          <option value="">{t('selectTable')}</option>
          {tables.map((x) => {
            const busy = x.manualBusy || orders.some((o) => o.id !== id && o.tableId === x.id && ACTIVE.includes(o.status));
            return <option key={x.id} value={x.id}>{t('table')} {x.number} — {x.seats} {t('seats')} · {busy ? t('busy') : t('free')}</option>;
          })}
        </select>
      )}
      <div className="flex gap-2">
        <select className="field" aria-label={t('customer')} value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
          <option value="">{t('noCustomer')}</option>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.phone}</option>)}
        </select>
        <IconButton icon={UserPlus} label={t('addCustomer')} className="!size-10 border border-line" onClick={() => setNewCustomer(true)} />
      </div>
      {!items.length ? <Empty icon={ShoppingCart} text={t('cartEmpty')} /> : (
        <ul className="m-0 list-none divide-y divide-line p-0">
          {items.map((i) => (
            <li key={i.dishId} className="animate-fade py-3">
              <div className="flex justify-between gap-2 text-[13px]"><b>{dishes.find((d) => d.id === i.dishId)?.name ?? i.name}</b><b className="tnum whitespace-nowrap">{money(i.price * i.qty)}</b></div>
              <div className="mt-2 flex items-center gap-1">
                <IconButton icon={Minus} label="−1" className="!size-8 border border-line" onClick={() => change(i.dishId, -1)} />
                <input aria-label={i.name} inputMode="numeric" className="tnum w-12 rounded-lg border border-line py-1.5 text-center text-sm font-bold" value={i.qty}
                  onChange={(e) => { const n = Math.min(999, Number(e.target.value.replace(/\D/g, ''))); if (n > 0) change(i.dishId, n - i.qty); }} />
                <IconButton icon={Plus} label="+1" className="!size-8 border border-line" onClick={() => change(i.dishId, 1)} />
                <IconButton icon={Trash2} label={t('delete')} className="ml-auto !size-8 hover:!text-red-600" onClick={() => change(i.dishId, -i.qty)} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <input className="field" placeholder={t('note')} aria-label={t('note')} value={note} onChange={(e) => setNote(e.target.value)} />
    </div>
  );

  const checkout = (
    <div className="w-full">
      <div className="mb-3 flex items-end justify-between"><span className="text-sm text-muted">{t('total')} · {count} {t('pcs')}</span><b className="tnum text-2xl tracking-tight">{money(total)}</b></div>
      <Button icon={Check} className="w-full !py-3.5" onClick={submit}>{id ? t('saveChanges') : t('placeOrder')}</Button>
    </div>
  );

  return (
    <>
      <PageHeader title={id ? `${t('editOrder')} #${existing?.number}` : t('newOrder')}>
        <Button variant="ghost" icon={ArrowLeft} onClick={() => nav(-1)}>{t('cancel')}</Button>
      </PageHeader>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-4">
          <div className="relative">
            <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
            <input className="field !pl-9" placeholder={t('dishName')} aria-label={t('dishName')} value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Segmented value={cat} onChange={setCat} options={[{ value: 'all', label: t('all') }, ...categories.map((c) => ({ value: c, label: c }))]} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4">
            {shown.map((d) => {
              const qty = items.find((i) => i.dishId === d.id)?.qty;
              return (
                <button type="button" key={d.id} disabled={!d.available} onClick={() => add(d.id)}
                  className={`group relative overflow-hidden rounded-2xl border bg-white text-left shadow-card transition-all duration-200 enabled:hover:-translate-y-0.5 enabled:hover:shadow-lift enabled:active:scale-[.98] disabled:opacity-50 ${qty ? 'border-brand-600 ring-1 ring-brand-600' : 'border-line'}`}>
                  <DishImage dish={d} className="aspect-[4/3] w-full" />
                  {qty && <span className="absolute top-2 right-2 grid h-7 min-w-7 place-items-center rounded-full bg-brand-700 px-1.5 text-xs font-extrabold text-white">{qty}</span>}
                  <div className="p-3">
                    <div className="truncate text-[13px] font-bold">{d.name}</div>
                    <div className="tnum mt-0.5 text-[13px] font-extrabold text-brand-700">{d.available ? money(d.price) : <span className="text-muted">{t('unavailable')}</span>}</div>
                  </div>
                </button>
              );
            })}
          </div>
          {!shown.length && <Empty icon={Search} text={t('nothing')} />}
        </div>
        <aside className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] flex-col rounded-2xl border border-line bg-white shadow-card lg:flex">
          <h2 className="m-0 border-b border-line px-5 py-4 text-[15px] font-extrabold">{t('cart')}</h2>
          <div className="min-h-0 flex-1 overflow-y-auto p-5">{cart}</div>
          <div className="border-t border-line p-5">{checkout}</div>
        </aside>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white p-3 lg:hidden">
        <Button variant="dark" icon={ShoppingCart} className="w-full !justify-between !py-3.5" onClick={() => setSheet(true)}>
          <span>{t('cart')} · {count}</span><span className="tnum">{money(total)}</span>
        </Button>
      </div>
      {sheet && <Modal title={t('cart')} onClose={() => setSheet(false)} footer={checkout}>{cart}</Modal>}
      {newCustomer && <CustomerForm onClose={() => setNewCustomer(false)} onSaved={setCustomerId} />}
    </>
  );
}
