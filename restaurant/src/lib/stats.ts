import type { Dish, Order } from '../types';

export const startOfDay = (d = new Date(), back = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - back);
export const valid = (orders: Order[]) => orders.filter((o) => o.status !== 'cancelled');
export const revenue = (orders: Order[]) => valid(orders).reduce((a, o) => a + o.total, 0);
export const average = (orders: Order[]) => (valid(orders).length ? revenue(orders) / valid(orders).length : 0);
export const between = (orders: Order[], from: Date, to = new Date(8.64e15)) =>
  orders.filter((o) => { const t = new Date(o.createdAt); return t >= from && t <= to; });

/** So'nggi n kun, har biri uchun daromad va buyurtmalar soni */
export function byDay(orders: Order[], n: number) {
  const days = Array.from({ length: n }, (_, i) => ({ date: startOfDay(new Date(), n - 1 - i), revenue: 0, orders: 0 }));
  const index = new Map(days.map((d) => [d.date.toDateString(), d]));
  for (const o of valid(orders)) {
    const d = index.get(new Date(o.createdAt).toDateString());
    if (d) { d.revenue += o.total; d.orders++; }
  }
  return days;
}

/** upTo — bugungi grafik kelajakdagi soatlarni nol qilib ko'rsatmasligi uchun */
export function byHour(orders: Order[], upTo = 22) {
  const stamps = valid(orders).map((o) => ({ h: new Date(o.createdAt).getHours(), total: o.total }));
  const min = Math.min(10, ...stamps.map((s) => s.h));
  const max = Math.max(11, upTo, ...stamps.map((s) => s.h));
  return Array.from({ length: max - min + 1 }, (_, i) => {
    const list = stamps.filter((s) => s.h === min + i);
    return { label: `${min + i}:00`, revenue: list.reduce((a, s) => a + s.total, 0), orders: list.length };
  });
}

export function topItems(orders: Order[], limit = 5) {
  const map = new Map<string, { dishId: string; name: string; qty: number; revenue: number }>();
  for (const o of valid(orders))
    for (const i of o.items) {
      const row = map.get(i.dishId) ?? { dishId: i.dishId, name: i.name, qty: 0, revenue: 0 };
      row.qty += i.qty; row.revenue += i.qty * i.price;
      map.set(i.dishId, row);
    }
  return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, limit);
}

export function byCategory(orders: Order[], dishes: Dish[], other: string) {
  const cat = new Map(dishes.map((d) => [d.id, d.category]));
  const map = new Map<string, number>();
  for (const o of valid(orders))
    for (const i of o.items) {
      const c = cat.get(i.dishId) ?? other;
      map.set(c, (map.get(c) ?? 0) + i.price * i.qty);
    }
  const rows = [...map].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  const head = rows.filter((r) => r.name !== other).slice(0, 5);
  const rest = rows.filter((r) => !head.includes(r)).reduce((a, r) => a + r.value, 0);
  return rest ? [...head, { name: other, value: rest }] : head;
}
