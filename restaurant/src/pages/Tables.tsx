import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
import { ACTIVE, useStore } from '../store/StoreContext';
import { useFormat } from '../lib/format';
import { uid } from '../data/seed';
import type { Table } from '../types';
import { Button, Field, Modal, PageHeader, Segmented } from '../components/ui';
import OrderDetails, { StatusBadge } from '../components/orders/OrderDetails';

/** Stolning tepadan ko'rinishi: o'rindiqlar soni haqiqiy */
function TableShape({ seats, number, busy }: { seats: number; number: number; busy: boolean }) {
  const top = Math.ceil(seats / 2), bottom = seats - top;
  const chairs = (n: number) => (
    <div className="flex h-2.5 justify-center gap-1.5">
      {Array.from({ length: n }, (_, i) => <span key={i} className={`h-2.5 w-5 max-w-full min-w-1.5 rounded-full transition-colors ${busy ? 'bg-ink' : 'bg-brand-400/60'}`} />)}
    </div>
  );
  return (
    <div className="mx-auto w-full max-w-40 space-y-1.5">
      {chairs(top)}
      <div className={`grid h-20 place-items-center rounded-2xl border-2 text-2xl font-extrabold transition-colors ${busy ? 'border-ink bg-ink text-white' : 'border-dashed border-brand-600/50 bg-brand-50 text-brand-700'}`}>{number}</div>
      {chairs(bottom)}
    </div>
  );
}

export default function Tables() {
  const { tables, orders, t, saveTable, deleteTable, ask, notify } = useStore();
  const { money } = useFormat();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState<'all' | 'free' | 'busy'>('all');
  const [form, setForm] = useState<Partial<Table> | null>(null);
  const [order, setOrder] = useState<string>();

  const info = tables.map((x) => {
    const list = orders.filter((o) => o.tableId === x.id && ACTIVE.includes(o.status));
    return { ...x, list, busy: x.manualBusy || list.length > 0 };
  });
  const shown = info.filter((x) => filter === 'all' || (filter === 'busy') === x.busy);
  const selected = info.find((x) => x.id === params.get('id'));
  const busyCount = info.filter((x) => x.busy).length;

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const number = Number(form?.number), seats = Number(form?.seats);
    if (!Number.isInteger(number) || number < 1 || !Number.isInteger(seats) || seats < 1 || seats > 30) return notify(t('required'), true);
    if (tables.some((x) => x.number === number && x.id !== form!.id)) return notify(t('tableTaken'), true);
    saveTable({ id: form!.id ?? uid(), number, seats, manualBusy: form!.manualBusy ?? false });
    setForm(null); notify(t('saved'));
  };

  return (
    <>
      <PageHeader title={t('tables')} sub={t('tableAuto')}>
        <Segmented value={filter} onChange={setFilter} options={[
          { value: 'all', label: t('all'), count: info.length },
          { value: 'free', label: t('free'), count: info.length - busyCount },
          { value: 'busy', label: t('busy'), count: busyCount }]} />
        <Button icon={Plus} onClick={() => setForm({ number: Math.max(0, ...tables.map((x) => x.number)) + 1, seats: 4 })}>{t('addTable')}</Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 2xl:grid-cols-6">
        {shown.map((x) => (
          <button type="button" key={x.id} onClick={() => setParams({ id: x.id })} className="animate-rise rounded-2xl border border-line bg-white p-4 text-center shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-lift">
            <TableShape seats={x.seats} number={x.number} busy={x.busy} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-1 text-xs">
              <span className={`rounded-md px-2 py-1 font-bold ${x.busy ? 'bg-ink text-white' : 'bg-brand-50 text-brand-700'}`}>{x.busy ? t('busy') : t('free')}</span>
              <span className="flex items-center gap-1 text-muted"><Users size={13} />{x.seats}</span>
            </div>
            <div className="tnum mt-2 h-4 truncate text-xs font-bold text-muted">{x.list.length ? money(x.list.reduce((a, o) => a + o.total, 0)) : ''}</div>
          </button>
        ))}
      </div>

      {selected && (
        <Modal title={`${t('table')} ${selected.number} · ${selected.busy ? t('busy') : t('free')}`} onClose={() => setParams({})}
          footer={<>
            <Button variant="ghost" icon={Trash2} onClick={() => {
              if (selected.list.length) return notify(t('tableHasOrder'), true);
              ask({ title: t('confirmDelete'), text: t('irreversible'), action: () => { deleteTable(selected.id); setParams({}); notify(t('deleted')); } });
            }}>{t('delete')}</Button>
            <Button variant="ghost" icon={Pencil} onClick={() => { setForm(selected); setParams({}); }}>{t('edit')}</Button>
            {!selected.list.length && (
              <Button variant="soft" onClick={() => { saveTable({ id: selected.id, number: selected.number, seats: selected.seats, manualBusy: !selected.manualBusy }); notify(t('statusChanged')); }}>
                {selected.manualBusy ? t('markFree') : t('markBusy')}
              </Button>
            )}
            <Button icon={Plus} onClick={() => nav(`/orders/new?table=${selected.id}`)}>{t('attachOrder')}</Button>
          </>}>
          {selected.list.length ? (
            <div className="space-y-2">
              {selected.list.map((o) => (
                <button type="button" key={o.id} onClick={() => { setOrder(o.id); setParams({}); }} className="flex w-full items-center justify-between gap-3 rounded-xl border border-line p-3 text-left text-sm transition-colors hover:border-brand-600">
                  <b>#{o.number}</b><StatusBadge status={o.status} /><b className="tnum ml-auto">{money(o.total)}</b>
                </button>
              ))}
            </div>
          ) : <p className="m-0 text-sm text-muted">{t('noTableOrder')} · {selected.seats} {t('seats')}</p>}
        </Modal>
      )}
      {form && (
        <Modal title={form.id ? t('editTable') : t('addTable')} onClose={() => setForm(null)}
          footer={<><Button variant="ghost" onClick={() => setForm(null)}>{t('cancel')}</Button><Button onClick={() => submit()}>{t('save')}</Button></>}>
          <form onSubmit={submit} className="grid grid-cols-2 gap-4">
            <Field label={t('tableNumber')}><input className="field" type="number" min={1} value={form.number ?? ''} onChange={(e) => setForm({ ...form, number: e.target.value === '' ? undefined : +e.target.value })} /></Field>
            <Field label={t('seatsLabel')}><input className="field" type="number" min={1} max={30} value={form.seats ?? ''} onChange={(e) => setForm({ ...form, seats: e.target.value === '' ? undefined : +e.target.value })} /></Field>
            <button type="submit" hidden />
          </form>
        </Modal>
      )}
      {order && <OrderDetails id={order} onClose={() => setOrder(undefined)} />}
    </>
  );
}
