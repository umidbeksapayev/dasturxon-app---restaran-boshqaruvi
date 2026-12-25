import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AppData, Customer, Dish, Order, OrderStatus, Settings, Table } from '../types';
import { createSeed, uid } from '../data/seed';
import { dict, type TKey } from '../i18n';

const KEY = 'dasturxon.rms.v1';

function load(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as AppData;
      if (d.version === 1) return d;
    }
  } catch { /* xotira mavjud emas yoki buzilgan — demo ma'lumot bilan ochiladi */ }
  return createSeed();
}

export const ACTIVE: OrderStatus[] = ['new', 'preparing', 'ready'];
export type OrderDraft = Pick<Order, 'items' | 'type' | 'tableId' | 'customerId' | 'note'>;

interface Confirm { title: string; text: string; action: () => void }

function useStoreValue() {
  const [data, setData] = useState<AppData>(load);
  const [toast, setToast] = useState<{ id: number; text: string; bad?: boolean } | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const warned = useRef(false);
  const timer = useRef<number>();

  const notify = useCallback((text: string, bad = false) => {
    setToast({ id: Date.now(), text, bad });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const lang = data.settings.lang;
  const t = useCallback((k: TKey) => dict[k][lang === 'uz' ? 0 : lang === 'ru' ? 1 : 2], [lang]);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch { if (!warned.current) { warned.current = true; notify(t('storageFail'), true); } }
  }, [data, notify, t]);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { document.title = `${data.settings.restaurantName} — RMS`; }, [data.settings.restaurantName]);

  const actions = useMemo(() => {
    const upsert = <T extends { id: string }>(list: T[], item: T) =>
      list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];
    const total = (o: OrderDraft) => o.items.reduce((a, x) => a + x.price * x.qty, 0);
    // Stolga buyurtma biriktirilgach, qo'lda belgilangan "band" holati kerak emas
    const release = (tables: Table[], id?: string) => tables.map((x) => (x.id === id ? { ...x, manualBusy: false } : x));

    return {
      createOrder(draft: OrderDraft) {
        setData((d) => ({
          ...d,
          orders: [...d.orders, { ...draft, id: uid(), number: d.nextOrderNumber, total: total(draft), status: 'new', createdAt: new Date().toISOString() }],
          nextOrderNumber: d.nextOrderNumber + 1,
          tables: release(d.tables, draft.tableId),
        }));
      },
      updateOrder(id: string, draft: OrderDraft) {
        setData((d) => ({
          ...d,
          orders: d.orders.map((o) => (o.id === id ? { ...o, ...draft, total: total(draft) } : o)),
          tables: release(d.tables, draft.tableId),
        }));
      },
      setStatus(id: string, status: OrderStatus) {
        setData((d) => ({ ...d, orders: d.orders.map((o) => (o.id === id ? { ...o, status } : o)) }));
      },
      deleteOrder(id: string) { setData((d) => ({ ...d, orders: d.orders.filter((o) => o.id !== id) })); },

      saveDish(dish: Dish) { setData((d) => ({ ...d, dishes: upsert(d.dishes, dish) })); },
      deleteDish(id: string) { setData((d) => ({ ...d, dishes: d.dishes.filter((x) => x.id !== id) })); },
      addCategory(name: string) { setData((d) => (d.categories.includes(name) ? d : { ...d, categories: [...d.categories, name] })); },
      deleteCategory(name: string) { setData((d) => ({ ...d, categories: d.categories.filter((c) => c !== name) })); },

      saveTable(table: Table) { setData((d) => ({ ...d, tables: upsert(d.tables, table).sort((a, b) => a.number - b.number) })); },
      deleteTable(id: string) { setData((d) => ({ ...d, tables: d.tables.filter((x) => x.id !== id) })); },

      saveCustomer(c: Customer) { setData((d) => ({ ...d, customers: upsert(d.customers, c) })); },
      deleteCustomer(id: string) {
        setData((d) => ({
          ...d,
          customers: d.customers.filter((x) => x.id !== id),
          orders: d.orders.map((o) => (o.customerId === id ? { ...o, customerId: undefined } : o)),
        }));
      },

      saveSettings(patch: Partial<Settings>) { setData((d) => ({ ...d, settings: { ...d.settings, ...patch } })); },
      resetDemo() { setData((d) => ({ ...createSeed(), settings: d.settings })); },
    };
  }, []);

  return { ...data, ...actions, t, lang, toast, notify, confirm, ask: setConfirm };
}

const Ctx = createContext<ReturnType<typeof useStoreValue> | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>;
}
export const useStore = () => useContext(Ctx)!;
