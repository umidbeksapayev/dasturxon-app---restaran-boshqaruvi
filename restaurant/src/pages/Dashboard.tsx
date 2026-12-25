import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Banknote, Receipt, ShoppingBag, Wallet } from 'lucide-react';
import { ACTIVE, useStore } from '../store/StoreContext';
import { useFormat } from '../lib/format';
import { average, between, byDay, byHour, revenue, startOfDay, topItems, valid } from '../lib/stats';
import { Card, PageHeader, Segmented, StatCard } from '../components/ui';
import { RevenueChart, TopList } from '../components/charts';
import OrderDetails, { StatusBadge, useOrderLabel } from '../components/orders/OrderDetails';

export default function Dashboard() {
  const { orders, tables, customers, settings, t } = useStore();
  const { money, num, unit, day, weekday, dateTime } = useFormat();
  const label = useOrderLabel();
  const [mode, setMode] = useState<'daily' | 'weekly'>('daily');
  const [open, setOpen] = useState<string>();

  const stats = useMemo(() => {
    const now = new Date();
    const today = between(orders, startOfDay(now));
    // Adolatli taqqoslash: kechagi kunning shu soatigacha
    const yesterday = between(orders, startOfDay(now, 1), new Date(now.getTime() - 864e5));
    const delta = (a: number, b: number) => (b ? ((a - b) / b) * 100 : undefined);
    return {
      today, sales: revenue(today), count: valid(today).length, avg: average(today),
      dSales: delta(revenue(today), revenue(yesterday)),
      dCount: delta(valid(today).length, valid(yesterday).length),
      dAvg: delta(average(today), average(yesterday)),
      total: revenue(orders),
    };
  }, [orders]);

  const chart = mode === 'daily' ? byHour(stats.today, new Date().getHours()) : byDay(orders, 7).map((d) => ({ ...d, label: `${weekday(d.date)} ${d.date.getDate()}` }));
  const chartTotal = chart.reduce((a, p) => a + p.revenue, 0);
  const recent = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 7);

  return (
    <>
      <PageHeader title={t('dashboard')} sub={`${settings.restaurantName} · ${t('today')}, ${day(new Date())}`} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard featured label={t('todaySales')} value={num(stats.sales)} unit={unit} icon={Banknote} delta={stats.dSales} hint={t('vsYesterday')} />
        <StatCard label={t('todayOrders')} value={num(stats.count)} icon={ShoppingBag} delta={stats.dCount} hint={t('vsYesterday')} />
        <StatCard label={t('totalRevenue')} value={num(stats.total)} unit={unit} icon={Wallet} hint={t('allTime')} />
        <StatCard label={t('avgCheck')} value={num(stats.avg)} unit={unit} icon={Receipt} delta={stats.dAvg} hint={t('vsYesterday')} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2" title={t('salesStats')} sub={`${mode === 'daily' ? t('byHour') : t('last7')} · ${money(chartTotal)}`}
          action={<Segmented value={mode} onChange={setMode} options={[{ value: 'daily', label: t('daily') }, { value: 'weekly', label: t('weekly') }]} />}>
          <RevenueChart data={chart} type={mode === 'daily' ? 'area' : 'bar'} height={300} />
        </Card>
        <Card title={t('topDishes')} sub={t('last7')}>
          <TopList rows={topItems(between(orders, startOfDay(new Date(), 6)), 5)} />
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2" title={t('recentOrders')}
          action={<Link to="/orders" className="flex items-center gap-1 text-[13px] font-bold text-brand-700 no-underline hover:gap-2 transition-all">{t('seeAll')}<ArrowRight size={14} /></Link>}>
          <div className="-mx-2">
            {recent.map((o) => (
              <button type="button" key={o.id} onClick={() => setOpen(o.id)} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 rounded-xl px-2 py-3 text-left text-[13px] transition-colors hover:bg-paper sm:grid-cols-[72px_1fr_110px_140px_130px]">
                <b>#{o.number}</b>
                <span className="order-3 truncate text-muted sm:order-none">{customers.find((c) => c.id === o.customerId)?.name ?? label(o)}<span className="sm:hidden"> · {dateTime(o.createdAt)}</span></span>
                <span className="hidden text-muted sm:block">{dateTime(o.createdAt)}</span>
                <b className="tnum order-4 text-right sm:order-none">{money(o.total)}</b>
                <span className="order-2 justify-self-end sm:order-none"><StatusBadge status={o.status} /></span>
              </button>
            ))}
          </div>
        </Card>
        <Card title={t('liveTables')} sub={`${tables.filter((x) => x.manualBusy || orders.some((o) => o.tableId === x.id && ACTIVE.includes(o.status))).length} / ${tables.length} ${t('busy').toLowerCase()}`}
          action={<Link to="/tables" className="text-[13px] font-bold text-brand-700 no-underline">{t('seeAll')}</Link>}>
          <div className="grid grid-cols-4 gap-2">
            {tables.map((x) => {
              const busy = x.manualBusy || orders.some((o) => o.tableId === x.id && ACTIVE.includes(o.status));
              return (
                <Link key={x.id} to={`/tables?id=${x.id}`} title={busy ? t('busy') : t('free')}
                  className={`grid aspect-square place-items-center rounded-xl border text-sm font-extrabold no-underline transition-transform hover:scale-105 ${busy ? 'border-ink bg-ink text-white' : 'border-brand-100 bg-brand-50 text-brand-700'}`}>
                  {x.number}
                </Link>
              );
            })}
          </div>
          <div className="mt-4 flex gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-ink" />{t('busy')}</span>
            <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm border border-brand-600 bg-brand-50" />{t('free')}</span>
          </div>
        </Card>
      </div>
      {open && <OrderDetails id={open} onClose={() => setOpen(undefined)} />}
    </>
  );
}
