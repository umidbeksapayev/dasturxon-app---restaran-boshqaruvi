import type { AppData, ArtKind, Customer, Dish, Order, OrderItem, OrderStatus, Table } from '../types';

const categories = ['Milliy taomlar', 'Kaboblar', "Sho'rvalar", 'Salatlar', 'Ichimliklar', 'Shirinliklar', 'Non va gazaklar'];

// [nom, narx, kategoriya, rasm turi, ommaboplik, tavsif]
const menu: [string, number, number, ArtKind, number, string][] = [
  ["To'y oshi", 38000, 0, 'plov', 16, "Devzira guruch, mol go'shti, sariq sabzi, no'xat va mayiz bilan."],
  ['Choyxona palov', 42000, 0, 'plov', 8, "Qazi va bedana tuxumi bilan damlangan choyxona oshi."],
  ["Qovurma lag'mon", 34000, 0, 'noodle', 8, "Qo'lda cho'zilgan xamir, go'sht va sabzavotli qayla."],
  ['Manti (5 dona)', 30000, 0, 'dumpling', 7, "Bug'da pishgan, qo'y go'shti va piyozli."],
  ['Norin', 36000, 0, 'noodle', 3, "Mayda to'g'ralgan xamir va ot go'shti."],
  ["Qo'y go'shtli shashlik", 22000, 1, 'skewer', 12, "Ko'mirda pishirilgan, piyoz va sirka bilan. 1 six."],
  ['Tovuq shashlik', 17000, 1, 'skewer', 8, "Marinadlangan tovuq filesi. 1 six."],
  ['Lyulya kabob', 19000, 1, 'skewer', 7, "Qiymadan tayyorlangan yumshoq kabob. 1 six."],
  ["Mol go'shtli sho'rva", 30000, 2, 'soup', 6, "Suyakli go'sht, kartoshka va sabzavotlar."],
  ['Mastava', 26000, 2, 'soup', 4, "Guruchli, qatiq bilan tortiladigan sho'rva."],
  ['Chuchvara', 29000, 2, 'soup', 4, "Tiniq bulyonda mayda chuchvara."],
  ['Achchiq-chuchuk', 14000, 3, 'salad', 10, "Pomidor, piyoz va achchiq qalampir."],
  ['Sezar salati', 36000, 3, 'salad', 3, "Tovuq filesi, parmezan va kruton."],
  ['Grek salati', 32000, 3, 'salad', 3, "Feta pishlog'i, zaytun va yangi sabzavotlar."],
  ["Ko'k choy (choynak)", 8000, 4, 'tea', 14, 'Limon bilan tortish mumkin.'],
  ['Uy kompoti 1 l', 18000, 4, 'drink', 5, "Mavsumiy mevalardan."],
  ['Coca-Cola 0.5 l', 12000, 4, 'drink', 7, 'Sovutilgan.'],
  ['Limonad 1 l', 28000, 4, 'drink', 4, "Limon va yalpizli uy limonadi."],
  ['Asalli tort', 26000, 5, 'cake', 3, 'Yupqa qatlamli asalli tort, bir boʻlak.'],
  ['Paxlava', 22000, 5, 'baklava', 3, "Yong'oq va asalli, 3 dona."],
  ['Tandir non', 5000, 6, 'bread', 15, 'Issiq, sedanali.'],
  ["Go'shtli somsa", 10000, 6, 'samsa', 11, 'Tandirda pishgan.'],
];

const people = [
  'Aziz Karimov', 'Dilnoza Yusupova', 'Jasur Rahimov', 'Malika Tosheva', 'Sardor Aliyev', 'Nigora Ergasheva',
  "Bobur Qodirov", 'Shahlo Nazarova', 'Otabek Mirzayev', 'Kamola Saidova', 'Ulugbek Sharipov', 'Feruza Hamidova',
  'Sherzod Umarov', 'Gulnora Ismoilova',
];

export const uid = () => Math.random().toString(36).slice(2, 10);

export function createSeed(now = new Date()): AppData {
  let s = 20260101;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];

  const dishes: Dish[] = menu.map(([name, price, c, art, , description], i) => ({
    id: 'd' + i, name, price, category: categories[c], description, art, available: i !== 4,
  }));
  const totalWeight = menu.reduce((a, m) => a + m[4], 0);
  const randomDish = () => {
    let r = rnd() * totalWeight;
    const i = menu.findIndex((m) => (r -= m[4]) <= 0);
    return dishes[Math.max(i, 0)];
  };
  const randomItems = (): OrderItem[] => {
    const map = new Map<string, OrderItem>();
    const n = 2 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) {
      const d = randomDish();
      const qty = 1 + Math.floor(rnd() * rnd() * 4);
      map.set(d.id, { dishId: d.id, name: d.name, price: d.price, qty });
    }
    return [...map.values()];
  };
  const sum = (items: OrderItem[]) => items.reduce((a, x) => a + x.price * x.qty, 0);

  const customers: Customer[] = people.map((name, i) => ({
    id: 'c' + i, name,
    phone: `+998 ${pick(['90', '91', '93', '94', '97', '99'])} ${100 + Math.floor(rnd() * 900)} ${10 + Math.floor(rnd() * 90)} ${10 + Math.floor(rnd() * 90)}`,
    createdAt: new Date(now.getTime() - (70 - i * 3) * 864e5).toISOString(),
  }));

  const tables: Table[] = [2, 2, 4, 4, 4, 6, 4, 2, 6, 8, 4, 10].map((seats, i) => ({
    id: 't' + (i + 1), number: i + 1, seats, manualBusy: i === 7,
  }));

  // So'nggi 60 kunlik tarix
  const raw: Omit<Order, 'number' | 'id'>[] = [];
  const hours = [10, 11, 12, 12, 13, 13, 13, 14, 15, 16, 17, 18, 18, 19, 19, 19, 20, 20, 21, 22];
  for (let back = 59; back >= 0; back--) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
    const weekend = [0, 5, 6].includes(day.getDay());
    const count = Math.round((weekend ? 34 : 25) + rnd() * 9 - back * 0.08);
    for (let i = 0; i < count; i++) {
      const at = new Date(day);
      at.setHours(pick(hours), Math.floor(rnd() * 60));
      if (at.getTime() > now.getTime() - 45 * 60e3) continue;
      const items = randomItems();
      const dine = rnd() < 0.74;
      raw.push({
        items, total: sum(items),
        status: (rnd() < 0.04 ? 'cancelled' : 'delivered') as OrderStatus,
        type: dine ? 'dine_in' : 'takeaway',
        tableId: dine ? pick(tables).id : undefined,
        customerId: rnd() < 0.3 ? pick(customers).id : undefined,
        createdAt: at.toISOString(),
      });
    }
  }
  // Hozir jarayonda turgan buyurtmalar
  const live: [OrderStatus, string | undefined, number, string?][] = [
    ['ready', 't3', 34, 'c1'], ['preparing', 't6', 21, 'c4'], ['preparing', 't10', 15], ['preparing', undefined, 11, 'c0'],
    ['new', 't1', 6], ['new', 't5', 2, 'c9'],
  ];
  for (const [status, tableId, ago, customerId] of live) {
    const items = randomItems();
    raw.push({
      items, total: sum(items), status, tableId, customerId,
      type: tableId ? 'dine_in' : 'takeaway',
      createdAt: new Date(now.getTime() - ago * 60e3).toISOString(),
    });
  }
  raw.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const orders: Order[] = raw.map((o, i) => ({ ...o, id: 'o' + i, number: 1001 + i }));

  return {
    version: 1, dishes, categories, orders, tables, customers,
    nextOrderNumber: 1001 + orders.length,
    settings: {
      restaurantName: 'Dasturxon', currency: 'UZS', currencyLabel: 'som', lang: 'uz',
      profile: { name: 'Akmal Tursunov', role: 'Administrator', phone: '+998 90 123 45 67', email: 'admin@dasturxon.uz' },
    },
  };
}
