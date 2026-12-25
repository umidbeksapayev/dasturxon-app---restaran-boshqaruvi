import { useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ImagePlus, Pencil, Plus, Search, Tags, Trash2, UtensilsCrossed, X } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { useFormat } from '../lib/format';
import { uid } from '../data/seed';
import { readImage } from '../lib/image';
import type { Dish } from '../types';
import { Button, Card, Empty, Field, IconButton, Modal, PageHeader, Segmented } from '../components/ui';
import DishImage, { ART_KINDS } from '../components/DishImage';

export default function MenuPage() {
  const { dishes, categories, t, saveDish, deleteDish, ask, notify } = useStore();
  const { money } = useFormat();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [cat, setCat] = useState('all');
  const [form, setForm] = useState<Dish | null>(null);
  const [cats, setCats] = useState(false);
  const shown = dishes.filter((d) => (cat === 'all' || d.category === cat) && d.name.toLowerCase().includes(q.toLowerCase()));
  const blank = (): Dish => ({ id: '', name: '', price: 0, category: cat !== 'all' ? cat : categories[0] ?? '', description: '', available: true, art: 'plate' });

  return (
    <>
      <PageHeader title={t('menu')} sub={`${dishes.length} · ${dishes.filter((d) => d.available).length} ${t('available').toLowerCase()}`}>
        <Button variant="ghost" icon={Tags} onClick={() => setCats(true)}>{t('category')}</Button>
        <Button icon={Plus} onClick={() => setForm(blank())}>{t('addDish')}</Button>
      </PageHeader>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-64">
          <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input className="field !pl-9" placeholder={t('dishName')} aria-label={t('dishName')} value={q} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} />
        </div>
        <Segmented value={cat} onChange={setCat} options={[{ value: 'all', label: t('all') }, ...categories.map((c) => ({ value: c, label: c }))]} />
      </div>

      {!shown.length && <Card><Empty icon={UtensilsCrossed} text={t('nothing')} /></Card>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {shown.map((d) => (
          <article key={d.id} className="group flex animate-rise flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-lift">
            <div className="relative overflow-hidden">
              <DishImage dish={d} className={`aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-105 ${d.available ? '' : 'grayscale'}`} />
              <span className="absolute top-3 left-3 rounded-lg bg-white/90 px-2 py-1 text-[11px] font-bold">{d.category}</span>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-start justify-between gap-2"><h3 className="m-0 text-[15px] font-extrabold">{d.name}</h3><b className="tnum text-sm whitespace-nowrap text-brand-700">{money(d.price)}</b></div>
              <p className="m-0 mt-1.5 line-clamp-2 flex-1 text-[13px] leading-5 text-muted">{d.description}</p>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                <button type="button" role="switch" aria-checked={d.available} onClick={() => { saveDish({ ...d, available: !d.available }); notify(t('statusChanged')); }} className="flex items-center gap-2 text-xs font-bold">
                  <span className={`relative h-5 w-9 rounded-full transition-colors ${d.available ? 'bg-brand-600' : 'bg-[#cbd2ce]'}`}><span className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-white transition-transform ${d.available ? 'translate-x-4' : ''}`} /></span>
                  {d.available ? t('available') : t('unavailable')}
                </button>
                <div className="flex">
                  <IconButton icon={Pencil} label={t('edit')} onClick={() => setForm(d)} />
                  <IconButton icon={Trash2} label={t('delete')} className="hover:!text-red-600" onClick={() => ask({ title: t('confirmDelete'), text: `${d.name}. ${t('irreversible')}`, action: () => { deleteDish(d.id); notify(t('deleted')); } })} />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
      {form && <DishForm initial={form} onClose={() => setForm(null)} />}
      {cats && <Categories onClose={() => setCats(false)} />}
    </>
  );
}

function DishForm({ initial, onClose }: { initial: Dish; onClose: () => void }) {
  const { categories, t, saveDish, notify } = useStore();
  const [d, setD] = useState(initial);
  const file = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<Dish>) => setD((x) => ({ ...x, ...patch }));
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!d.name.trim() || d.price <= 0 || !d.category) return notify(t('required'), true);
    saveDish({ ...d, id: d.id || uid(), name: d.name.trim() });
    notify(t('saved'));
    onClose();
  };
  return (
    <Modal title={initial.id ? t('editDish') : t('addDish')} onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>{t('cancel')}</Button><Button onClick={() => submit()}>{t('save')}</Button></>}>
      <form onSubmit={submit} className="space-y-4">
        <div className="flex items-center gap-4">
          <DishImage dish={d} className="h-24 w-32 shrink-0 rounded-2xl" />
          <div className="space-y-2">
            <Button variant="ghost" icon={ImagePlus} onClick={() => file.current?.click()}>{t('upload')}</Button>
            {d.image && <Button variant="danger" icon={X} onClick={() => set({ image: undefined })}>{t('removeImage')}</Button>}
            <p className="m-0 text-xs text-muted">{t('drawing')}</p>
          </div>
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => {
            const f = e.target.files?.[0]; e.target.value = '';
            if (f) readImage(f).then((image) => set({ image })).catch(() => notify(t('badImage'), true));
          }} />
        </div>
        {!d.image && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {ART_KINDS.map((k) => (
              <button type="button" key={k} aria-label={k} aria-pressed={d.art === k} onClick={() => set({ art: k })} className={`shrink-0 overflow-hidden rounded-xl border-2 ${d.art === k ? 'border-brand-600' : 'border-transparent'}`}>
                <DishImage dish={{ art: k }} className="h-11 w-14" />
              </button>
            ))}
          </div>
        )}
        <Field label={t('dishName')}><input className="field" value={d.name} onChange={(e) => set({ name: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('price')}><input className="field tnum" inputMode="numeric" value={d.price || ''} onChange={(e) => set({ price: Number(e.target.value.replace(/\D/g, '').slice(0, 9)) })} /></Field>
          <Field label={t('category')}><select className="field" value={d.category} onChange={(e) => set({ category: e.target.value })}>{categories.map((c) => <option key={c}>{c}</option>)}</select></Field>
        </div>
        <Field label={t('description')}><textarea className="field" rows={3} value={d.description} onChange={(e) => set({ description: e.target.value })} /></Field>
        <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" className="size-4 accent-brand-600" checked={d.available} onChange={(e) => set({ available: e.target.checked })} />{t('available')}</label>
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

function Categories({ onClose }: { onClose: () => void }) {
  const { categories, dishes, t, addCategory, deleteCategory, notify } = useStore();
  const [name, setName] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return notify(t('required'), true);
    addCategory(name.trim()); setName(''); notify(t('saved'));
  };
  return (
    <Modal title={t('category')} onClose={onClose}>
      <form onSubmit={submit} className="mb-4 flex gap-2">
        <input className="field" placeholder={t('categoryName')} aria-label={t('categoryName')} value={name} onChange={(e) => setName(e.target.value)} />
        <Button type="submit" icon={Plus}>{t('add')}</Button>
      </form>
      <ul className="m-0 list-none divide-y divide-line p-0">
        {categories.map((c) => {
          const n = dishes.filter((d) => d.category === c).length;
          return (
            <li key={c} className="flex items-center justify-between py-2 text-sm">
              <b>{c} <span className="ml-1 font-semibold text-muted">{n}</span></b>
              <IconButton icon={Trash2} label={t('delete')} onClick={() => (n ? notify(t('categoryUsed'), true) : (deleteCategory(c), notify(t('deleted'))))} />
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}
