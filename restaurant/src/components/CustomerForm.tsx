import { useState, type FormEvent } from 'react';
import { useStore } from '../store/StoreContext';
import { uid } from '../data/seed';
import type { Customer } from '../types';
import { Button, Field, Modal } from './ui';

export default function CustomerForm({ customer, onClose, onSaved }: { customer?: Customer; onClose: () => void; onSaved?: (id: string) => void }) {
  const { t, saveCustomer, notify } = useStore();
  const [name, setName] = useState(customer?.name ?? '');
  const [phone, setPhone] = useState(customer?.phone ?? '+998 ');
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!name.trim() || phone.replace(/\D/g, '').length < 9) return notify(t('required'), true);
    const c = { id: customer?.id ?? uid(), createdAt: customer?.createdAt ?? new Date().toISOString(), name: name.trim(), phone: phone.trim() };
    saveCustomer(c);
    onSaved?.(c.id);
    notify(t('saved'));
    onClose();
  };
  return (
    <Modal title={customer ? t('editCustomer') : t('addCustomer')} onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>{t('cancel')}</Button><Button onClick={() => submit()}>{t('save')}</Button></>}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('name')}><input className="field" autoFocus value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label={t('phone')}><input className="field" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}
