import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStore } from '../../store/StoreContext';
import { useFormat } from '../../lib/format';
import DishImage from '../DishImage';
import { Empty } from '../ui';
import { PieChart as PieIcon } from 'lucide-react';

export const GREEN = '#059669';
const CATEGORICAL = ['#059669', '#2563eb', '#d97706', '#7c3aed', '#db2777', '#9ca3a0'];
const axis = { tickLine: false, axisLine: false, tick: { fontSize: 11, fill: '#66716b' } };

interface Point { label: string; revenue: number; orders: number }

function Tip({ active, payload }: { active?: boolean; payload?: { payload: Point }[] }) {
  const { money } = useFormat();
  const { t } = useStore();
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-xl bg-ink px-3 py-2 text-xs text-white shadow-lift">
      <div className="text-white/60">{p.label}</div>
      <div className="tnum mt-0.5 text-sm font-extrabold">{money(p.revenue)}</div>
      <div className="text-white/70">{p.orders} · {t('ordersShort').toLowerCase()}</div>
    </div>
  );
}

export function RevenueChart({ data, type = 'area', height = 260, metric = 'revenue' }: { data: Point[]; type?: 'area' | 'bar'; height?: number; metric?: 'revenue' | 'orders' }) {
  const { short } = useFormat();
  const common = <>
    <CartesianGrid vertical={false} stroke="#edf0ee" />
    <XAxis dataKey="label" {...axis} dy={6} minTickGap={12} />
    <YAxis {...axis} width={64} tickFormatter={short} allowDecimals={false} />
    <Tooltip content={<Tip />} cursor={type === 'bar' ? { fill: '#05966912' } : { stroke: GREEN, strokeDasharray: '4 4' }} />
  </>;
  return (
    <ResponsiveContainer width="100%" height={height}>
      {type === 'area' ? (
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
          <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GREEN} stopOpacity={0.22} /><stop offset="1" stopColor={GREEN} stopOpacity={0} /></linearGradient></defs>
          {common}
          <Area type="monotone" dataKey={metric} stroke={GREEN} strokeWidth={2.5} fill="url(#fill)" activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} />
        </AreaChart>
      ) : (
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
          {common}
          <Bar dataKey={metric} fill={GREEN} radius={[4, 4, 0, 0]} maxBarSize={36} />
        </BarChart>
      )}
    </ResponsiveContainer>
  );
}

export function TopList({ rows }: { rows: { dishId: string; name: string; qty: number; revenue: number }[] }) {
  const { dishes, t } = useStore();
  const { money } = useFormat();
  if (!rows.length) return <Empty icon={PieIcon} text={t('noOrders')} />;
  const max = rows[0].qty;
  return (
    <ol className="m-0 list-none space-y-3.5 p-0">
      {rows.map((r) => {
        const dish = dishes.find((d) => d.id === r.dishId);
        return (
          <li key={r.dishId} className="flex items-center gap-3">
            <DishImage dish={dish} className="size-11 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2 text-[13px]"><b className="truncate">{dish?.name ?? r.name}</b><b className="tnum whitespace-nowrap">{r.qty} {t('pcs')}</b></div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper"><div className="h-full rounded-full bg-brand-600 transition-all duration-500" style={{ width: `${(r.qty / max) * 100}%` }} /></div>
              <div className="tnum mt-1 text-[11px] text-muted">{money(r.revenue)}</div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Donut({ data }: { data: { name: string; value: number; color?: string }[] }) {
  const { t } = useStore();
  const { short } = useFormat();
  const total = data.reduce((a, d) => a + d.value, 0);
  if (!total) return <Empty icon={PieIcon} text={t('noOrders')} />;
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <div className="relative size-44">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={58} outerRadius={84} stroke="#fff" strokeWidth={2} startAngle={90} endAngle={-270}>
              {data.map((d, i) => <Cell key={d.name} fill={d.color ?? CATEGORICAL[i]} />)}
            </Pie>
            <Tooltip formatter={(v: number, n: string) => [short(v), n]} contentStyle={{ borderRadius: 12, border: '1px solid #e6eae8', fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center"><b className="text-lg">{short(total)}</b></div>
      </div>
      <ul className="m-0 min-w-44 flex-1 list-none space-y-2 p-0 text-[13px]">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-sm" style={{ background: d.color ?? CATEGORICAL[i] }} />
            <span className="truncate">{d.name}</span>
            <b className="tnum ml-auto">{Math.round((d.value / total) * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
