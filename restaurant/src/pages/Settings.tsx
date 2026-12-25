import { useRef, useState, type FormEvent } from 'react';
import { ImagePlus, RotateCcw, Save, X } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { readImage } from '../lib/image';
import { useFormat } from '../lib/format';
import type { Lang } from '../types';
import { Button, Card, Field, PageHeader, Segmented } from '../components/ui';
import { Logo } from '../components/layout/Sidebar';
import { Avatar } from '../components/layout/Navbar';

function Upload({ onImage, label }: { onImage: (src: string) => void; label: string }) {
  const { notify, t } = useStore();
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button variant="ghost" icon={ImagePlus} onClick={() => ref.current?.click()}>{label}</Button>
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => {
        const f = e.target.files?.[0]; e.target.value = '';
        if (f) readImage(f, 256).then(onImage).catch(() => notify(t('badImage'), true));
      }} />
    </>
  );
}

export default function Settings() {
  const { settings, saveSettings, resetDemo, ask, notify, t, lang } = useStore();
  const { money } = useFormat();
  const [name, setName] = useState(settings.restaurantName);
  const [profile, setProfile] = useState(settings.profile);

  const saveName = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return notify(t('required'), true);
    saveSettings({ restaurantName: name.trim() }); notify(t('saved'));
  };
  const saveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!profile.name.trim()) return notify(t('required'), true);
    saveSettings({ profile }); notify(t('saved'));
  };
  const setAvatar = (avatar?: string) => { setProfile((p) => ({ ...p, avatar })); saveSettings({ profile: { ...settings.profile, avatar } }); };

  return (
    <>
      <PageHeader title={t('settings')} />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card title={t('restaurant')}>
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <Logo className="size-16 border border-line" />
            <Upload label={`${t('logo')}: ${t('upload').toLowerCase()}`} onImage={(logo) => { saveSettings({ logo }); notify(t('saved')); }} />
            {settings.logo && <Button variant="danger" icon={X} onClick={() => saveSettings({ logo: undefined })}>{t('removeImage')}</Button>}
          </div>
          <form onSubmit={saveName} className="space-y-4">
            <Field label={t('restaurantName')}><input className="field" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Button type="submit" icon={Save}>{t('save')}</Button>
          </form>
        </Card>

        <Card title={t('profile')}>
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <Avatar name={profile.name || '?'} src={profile.avatar} className="size-16 text-lg" />
            <Upload label={t('upload')} onImage={setAvatar} />
            {profile.avatar && <Button variant="danger" icon={X} onClick={() => setAvatar(undefined)}>{t('removeImage')}</Button>}
          </div>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {([['name', t('name'), 'text'], ['role', t('role'), 'text'], ['phone', t('phone'), 'tel'], ['email', t('email'), 'email']] as const).map(([k, label, type]) => (
                <Field key={k} label={label}><input className="field" type={type} value={profile[k]} onChange={(e) => setProfile({ ...profile, [k]: e.target.value })} /></Field>
              ))}
            </div>
            <Button type="submit" icon={Save}>{t('save')}</Button>
          </form>
        </Card>

        <Card title={`${t('currency')} · ${t('language')}`}>
          <div className="space-y-4">
            <Field label={t('currency')}><input className="field !bg-paper" readOnly value="UZS — O'zbekiston so'mi" /></Field>
            <div>
              <span className="mb-1.5 block text-xs font-bold text-muted">{t('currencyView')} · {money(125000)}</span>
              <Segmented value={settings.currencyLabel} onChange={(currencyLabel) => saveSettings({ currencyLabel })} options={[{ value: 'som', label: lang === 'ru' ? 'сум' : "so'm" }, { value: 'UZS', label: 'UZS' }]} />
            </div>
            <div>
              <span className="mb-1.5 block text-xs font-bold text-muted">{t('language')}</span>
              <Segmented<Lang> value={lang} onChange={(l) => saveSettings({ lang: l })} options={[{ value: 'uz', label: "O'zbekcha" }, { value: 'ru', label: 'Русский' }, { value: 'en', label: 'English' }]} />
            </div>
          </div>
        </Card>

        <Card title={t('demo')}>
          <p className="mt-0 text-sm text-muted">{t('demoText')}</p>
          <Button variant="danger" icon={RotateCcw} onClick={() => ask({ title: t('reset'), text: t('resetConfirm'), action: () => { resetDemo(); notify(t('resetDone')); } })}>{t('reset')}</Button>
        </Card>
      </div>
    </>
  );
}
