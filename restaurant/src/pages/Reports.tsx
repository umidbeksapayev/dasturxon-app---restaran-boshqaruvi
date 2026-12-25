import { useState } from 'react';
import { Ban, Banknote, BarChart3, Receipt, ShoppingBag, Table2 } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { useFormat } from '../lib/format';
import { average, between, byCategory, byDay, byHour, revenue, startOfDay, topItems, valid } from '../lib/stats';
import { Button, Card, PageHeader, Segmented, StatCard } from '../components/ui';
import { Donut, RevenueChart, TopList } from '../components/charts';
import { STATUSES, statusMeta } from '../components/orders/OrderDetails';

export default function Reports() {
  const { orders, dishes, t } = useStore();
  const { money, num, unit, day } = useFormat();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [table, setTable] = useState(false);
  const days = { daily: 1, weekly: 7, monthly: 30 }[period];
  const list = between(orders, startOfDay(new Date(), days - 1));
  const series = period === 'daily' ? byHour(list, new Date().getHours()) : byDay(orders, days).map((d) => ({ ...d, label: day(d.date) }));
  const sub = t(period === 'daily' ? 'today' : period === 'weekly' ? 'last7' : 'last30');
  const hours = byHour(list);
  const type = [
    { name: t('dineIn'), value: revenue(list.filter((o) => o.type === 'dine_in')), color: '#059669' },
    { name: t('takeaway'), value: revenue(list.filter((o) => o.type === 'takeaway')), color: '#2563eb' },
  ];

  return (
    <>
      <PageHeader title={t('reports')} sub={`${sub} · ${t('excl')}`}>
        <Segmented value={period} onChange={setPeriod} options={[{ value: 'daily', label: t('today') }, { value: 'weekly', label: t('weekly') }, { value: 'monthly', label: t('monthly') }]} />
      </PageHeader>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard featured label={t('revenue')} value={num(revenue(list))} unit={unit} icon={Banknote} hint={sub} />
        <StatCard label={t('ordersCount')} value={num(valid(list).length)} icon={ShoppingBag} hint={sub} />
        <StatCard label={t('avgCheck')} value={num(average(list))} unit={unit} icon={Receipt} hint={sub} />
        <StatCard label={t('cancelledCount')} value={num(list.length - valid(list).length)} icon={Ban} hint={sub} />
      </div>
      <Card title={t('revenue')} sub={sub} action={<Button variant="ghost" icon={table ? BarChart3 : Table2} onClick={() => setTable(!table)}>{table ? t('asChart') : t('asTable')}</Button>}>
        {table ? (
          <div className="max-h-80 overflow-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="sticky top-0 bg-white text-xs text-muted"><tr><th className="py-2">{t('period')}</th><th>{t('ordersCount')}</th><th className="text-right">{t('revenue')}</th></tr></thead>
              <tbody>{series.map((r) => <tr key={r.label} className="border-t border-line"><td className="py-2">{r.label}</td><td className="tnum">{r.orders}</td><td className="tnum text-right font-bold">{money(r.revenue)}</td></tr>)}</tbody>
            </table>
          </div>
        ) : <RevenueChart data={series} type={period === 'weekly' ? 'bar' : 'area'} height={300} />}
      </Card>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title={t('topProducts')} sub={sub}><TopList rows={topItems(list, 7)} /></Card>
        <div className="min-w-0 space-y-5">
          <Card title={t('byCategory')} sub={sub}><Donut data={byCategory(list, dishes, t('other'))} /></Card>
          <Card title={t('typeShare')} sub={sub}><Donut data={type} /></Card>
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title={t('ordersStats')} sub={sub}>
          <ul className="m-0 list-none space-y-4 p-0">
            {STATUSES.map((s) => {
              const n = list.filter((o) => o.status === s).length;
              const Icon = statusMeta[s].icon;
              return (
                <li key={s}>
                  <div className="mb-1.5 flex items-center gap-2 text-[13px]"><Icon size={15} style={{ color: statusMeta[s].color }} /><b>{t(statusMeta[s].key)}</b><b className="tnum ml-auto">{n}</b></div>
                  <div className="h-2 overflow-hidden rounded-full bg-paper"><div className="h-full rounded-full transition-all duration-500" style={{ width: `${list.length ? (n / list.length) * 100 : 0}%`, background: statusMeta[s].color }} /></div>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card title={t('peakHours')} sub={`${sub} · ${t('ordersCount').toLowerCase()}`}><RevenueChart data={hours} type="bar" metric="orders" height={260} /></Card>
      </div>
    </>
  );
}
