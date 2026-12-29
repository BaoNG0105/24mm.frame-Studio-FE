import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ServiceImagePicker } from './ServiceImagePicker';

const fieldClass = 'grid min-w-0 gap-2 text-sm font-medium';

export function AdminServiceForm({ service, busy, onSave }) {
  const { t } = useTranslation();
  const [error, setError] = useState(null);
  const [files, setFiles] = useState([]);

  function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;

    const fields = new FormData(event.currentTarget);
    const name = fields.get('name').trim();

    if (!name) {
      setError('nameRequired');
      return;
    }
    if (!service && !files.length) {
      setError('imagesRequired');
      return;
    }

    setError(null);
    onSave({
      name,
      description: fields.get('description').trim() || null,
      price: Number(fields.get('price')),
      note: fields.get('note').trim() || null,
    }, files);
  }

  return (
    <form onSubmit={handleSubmit} onChange={() => setError(null)} aria-busy={busy} className="mt-5">
      <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
        <label className={`${fieldClass} sm:col-span-2`}>
          {t('adminServices.name')}
          <Input name="name" defaultValue={service?.name ?? ''} maxLength={120} required />
        </label>
        <label className={fieldClass}>
          {t('adminServices.price')}
          <Input name="price" type="number" min={0} max={Number.MAX_SAFE_INTEGER} step={1} defaultValue={service?.price ?? ''} required />
        </label>
        <label className={`${fieldClass} sm:col-span-2`}>
          {t('adminServices.description')}
          <Textarea name="description" defaultValue={service?.description ?? ''} maxLength={4000} />
        </label>
        {!service && (
          <fieldset className="min-w-0 sm:col-span-2">
            <legend className="mb-2 text-sm font-semibold">{t('adminServices.images')}</legend>
            <ServiceImagePicker files={files} disabled={busy} onChange={(selected) => {
              setFiles(selected);
              setError(null);
            }} />
          </fieldset>
        )}
        <label className={`${fieldClass} sm:col-span-2`}>
          {t('adminServices.note')}
          <Textarea name="note" defaultValue={service?.note ?? ''} maxLength={1000} />
        </label>
        {error && <p role="alert" className="text-sm text-(--studio-accent) sm:col-span-2">{t(`adminServices.${error}`)}</p>}
        <Button type="submit" className="h-10 w-fit bg-[#c23b0b] px-5 text-white hover:bg-[#a9310a]">
          {busy ? t('auth.submitting') : t(service ? 'profile.save' : 'adminServices.create')}
        </Button>
      </fieldset>
    </form>
  );
}
