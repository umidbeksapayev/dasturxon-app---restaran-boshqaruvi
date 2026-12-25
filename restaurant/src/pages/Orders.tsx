import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus, ReceiptText } from 'lucide-react';
import { ACTIVE, useStore } from '../store/StoreContext';
import { useFormat } from '../lib/format';
import { between, startOfDay } from '../lib/stats';
import type { OrderStatus } from '../types';
import { Button, Card, Empty, PageHeader, Segmented } from '../components/ui';
import OrderDetails, { STATUSES, StatusBadge, nextStep, statusMeta, useOrderLabel } from '../components/orders/OrderDetails';

const SIZE = 12;

export default function Orders() {
  const { orders, customers, dishes, t, setStatus, notify } = useStore();
  const { money, dateTime } = useFormat();
  const label = useOrderLabel();
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [range, setRange] = useState<'today' | 'week' | 'all'>('today');
  const [page, setPage] = useState(0);
  const open = params.get('id');
  useEffect(() => setPage(0), [filter, range]);

  // Jarayondagi buyurtmalar sanasidan qat'i nazar "Bugun"da ham ko'rinadi
  const recent = range === 'all' ? orders : between(orders, startOfDay(new Date(), range === 'today' ? 0 : 6));
  const scoped = range === 'all' ? orders : [...orders.filter((o) => ACTIVE.includes(o.status) && !recent.includes(o)), ...recent];
  const list = scoped.filter((o) => filter === 'all' || o.status === filter).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const pages = Math.max(1, Math.ceil(list.length / SIZE));
  const current = Math.min(page, pages - 1);

  return (
    <>
      <PageHeader title={t('orders')}>
        <Segmented value={range} onChange={setRange} options={[{ value: 'today', label: t('today') }, { value: 'week', label: t('last7') }, { value: 'all', label: t('all') }]} />
        <Link to="/orders/new"><Button icon={Plus} tabIndex={-1}>{t('newOrder')}</Button></Link>
      </PageHeader>

      <Segmented value={filter} onChange={setFilter}
        options={(['all', ...STATUSES] as const).map((s) => ({ value: s, label: s === 'all' ? t('all') : t(statusMeta[s].key), count: s === 'all' ? scoped.length : scoped.filter((o) => o.status === s).length }))} />

      {!list.length ? (
        <Card><Empty icon={ReceiptText} text={t('noOrders')}><Link to="/orders/new"><Button icon={Plus} tabIndex={-1}>{t('newOrder')}</Button></Link></Empty></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {list.slice(current * SIZE, (current + 1) * SIZE).map((o) => {
            const next = nextStep[o.status as keyof typeof nextStep];
            return (
              <article key={o.id} className="flex animate-rise flex-col rounded-2xl border border-line bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
                <button type="button" onClick={() => setParams({ id: o.id })} className="flex-1 rounded-t-2xl p-4 text-left">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <b className="text-base">#{o.number}</b>
                      <div className="mt-0.5 text-xs text-muted">{label(o)} · {dateTime(o.createdAt)}</div>
                    </div>
                    <StatusBadge status={o.status} />
                  </div>
                  <p className="m-0 mt-3 line-clamp-2 min-h-10 text-[13px] leading-5 text-muted">{o.items.map((i) => `${dishes.find((d) => d.id === i.dishId)?.name ?? i.name} ×${i.qty}`).join(', ')}</p>
                  <div className="mt-3 flex items-end justify-between gap-2">
                    <span className="truncate text-xs font-semibold">{customers.find((c) => c.id === o.customerId)?.name ?? ''}</span>
                    <b className="tnum text-base whitespace-nowrap">{money(o.total)}</b>
                  </div>
                </button>
                {next && (
                  <div className="border-t border-line p-2">
                    <Button variant="soft" className="w-full" icon={statusMeta[next[0]].icon} onClick={() => { setStatus(o.id, next[0]); notify(`#${o.number}: ${t(statusMeta[next[0]].key)}`); }}>{t(next[1])}</Button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm font-bold">
          <Button variant="ghost" aria-label="prev" icon={ChevronLeft} disabled={current === 0} onClick={() => setPage(current - 1)} />
          <span className="tnum">{t('page')} {current + 1} / {pages}</span>
          <Button variant="ghost" aria-label="next" icon={ChevronRight} disabled={current >= pages - 1} onClick={() => setPage(current + 1)} />
        </div>
      )}
      {open && <OrderDetails id={open} onClose={() => setParams({})} />}
    </>
  );
}
