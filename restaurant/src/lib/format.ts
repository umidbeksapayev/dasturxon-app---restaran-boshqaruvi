import { useStore } from '../store/StoreContext';

const nf = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const locale = { uz: 'uz-Latn', ru: 'ru', en: 'en-GB' } as const;
const uzMonths = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
const uzDays = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
const pad = (n: number) => String(n).padStart(2, '0');

export function useFormat() {
  const { settings, lang } = useStore();
  const unit = settings.currencyLabel === 'UZS' ? 'UZS' : lang === 'uz' ? "so'm" : lang === 'ru' ? 'сум' : 'UZS';
  const money = (n: number) => `${nf(n)} ${unit}`;
  /** Grafik o'qlari va tor joylar uchun qisqa ko'rinish: 1.2 mln, 350 ming */
  const short = (n: number) => {
    const [m, k] = lang === 'uz' ? ['\u00a0mln', '\u00a0ming'] : lang === 'ru' ? ['\u00a0млн', '\u00a0тыс'] : ['M', 'K'];
    if (n >= 1e6) return `${+(n / 1e6).toFixed(n >= 1e8 ? 0 : 1)}${m}`;
    if (n >= 1e3) return `${Math.round(n / 1e3)}${k}`;
    return String(Math.round(n));
  };
  // Brauzerlarda o'zbekcha oy nomlari to'liq emas, shuning uchun qo'lda
  const day = (d: Date) => (lang === 'uz' ? `${d.getDate()}-${uzMonths[d.getMonth()]}` : d.toLocaleDateString(locale[lang], { day: 'numeric', month: 'short' }));
  const weekday = (d: Date) => (lang === 'uz' ? uzDays[d.getDay()] : d.toLocaleDateString(locale[lang], { weekday: 'short' }));
  const clock = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const dateTime = (iso: string) => {
    const d = new Date(iso);
    return d.toDateString() === new Date().toDateString() ? clock(d) : `${day(d)}, ${clock(d)}`;
  };
  return { money, short, num: nf, unit, day, weekday, dateTime };
}
