export type OrderStatus = 'new' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
export type OrderType = 'dine_in' | 'takeaway';
export type Lang = 'uz' | 'ru' | 'en';
export type ArtKind = 'plov' | 'noodle' | 'dumpling' | 'samsa' | 'skewer' | 'soup' | 'salad' | 'bread' | 'tea' | 'drink' | 'cake' | 'baklava' | 'plate';

export interface Dish {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  available: boolean;
  art: ArtKind;
  image?: string; // yuklangan rasm (data URL)
}

/** Narx va nom buyurtma paytida saqlanadi — menyu o'zgarsa ham tarix buzilmaydi. */
export interface OrderItem { dishId: string; name: string; price: number; qty: number }

export interface Order {
  id: string;
  number: number;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  type: OrderType;
  tableId?: string;
  customerId?: string;
  note?: string;
  createdAt: string;
}

export interface Table { id: string; number: number; seats: number; manualBusy: boolean }
export interface Customer { id: string; name: string; phone: string; createdAt: string }

export interface Settings {
  restaurantName: string;
  logo?: string;
  currency: 'UZS';
  currencyLabel: 'som' | 'UZS';
  lang: Lang;
  profile: { name: string; role: string; phone: string; email: string; avatar?: string };
}

export interface AppData {
  version: 1;
  dishes: Dish[];
  categories: string[];
  orders: Order[];
  tables: Table[];
  customers: Customer[];
  settings: Settings;
  nextOrderNumber: number;
}
