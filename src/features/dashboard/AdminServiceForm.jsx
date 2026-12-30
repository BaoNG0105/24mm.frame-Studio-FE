import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ServiceImagePicker } from './ServiceImagePicker';

const fieldClass = 'grid min-w-0 gap-2 text-sm font-medium';
const requiredMark = <span aria-hidden="true" className="ml-1 text-xs text-red-600 dark:text-red-400">*</span>;

export function AdminServiceForm({ service, busy, onSave }) {
  const { t } = useTranslation();
  const formId = useId();
  const [values, setValues] = useState(() => ({
    name: service?.name ?? '',
    price: String(service?.price ?? ''),
    description: service?.description ?? '',
    note: service?.note ?? '',
  }));
  const [touched, setTouched] = useState({});
  const [files, setFiles] = useState([]);
  const name = values.name.trim();
  const price = values.price.trim();
  const errors = {
    name: !name ? 'nameRequired' : name.length > 120 ? 'nameTooLong' : null,
    price: price && (!/^\d+$/.test(price) || !Number.isSafeInteger(Number(price))) ? 'invalidPrice' : null,
    description: values.description.trim().length > 4000 ? 'descriptionTooLong' : null,
    note: values.note.trim().length > 1000 ? 'noteTooLong' : null,
    images: !service && !files.length ? 'imagesRequired' : null,
  };
  const valid = !Object.values(errors).some(Boolean);

  function touch(field) {
    setTouched((current) => ({ ...current, [field]: true }));
  }

  function inputProps(field) {
    const invalid = Boolean(touched[field] && errors[field]);
    return {
      name: field,
      value: values[field],
      onChange: (event) => setValues((current) => ({ ...current, [field]: event.target.value })),
      onBlur: () => touch(field),
      'aria-invalid': invalid || undefined,
      'aria-describedby': invalid ? `${formId}-${field}-error` : undefined,
    };
  }

  function renderError(field) {
    if (!touched[field] || !errors[field]) return null;
    return (
      <span id={`${formId}-${field}-error`} role="alert" className="text-sm font-normal text-(--studio-accent)">
        {t(`adminServices.${errors[field]}`)}
      </span>
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (busy || !valid) return;

    onSave({
      name,
      description: values.description.trim() || null,
      price: price === '' ? null : Number(price),
      note: values.note.trim() || null,
    }, files);
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={busy} className="mt-5">
      <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
        <label className={`${fieldClass} sm:col-span-2`}>
          <span>{t('adminServices.name')}{requiredMark}</span>
          <Input maxLength={120} required {...inputProps('name')} />
          {renderError('name')}
        </label>
        <label className={fieldClass}>
          {t('adminServices.price')}
          <Input inputMode="numeric" {...inputProps('price')} />
          {renderError('price')}
        </label>
        <label className={`${fieldClass} sm:col-span-2`}>
          {t('adminServices.description')}
          <Textarea maxLength={4000} {...inputProps('description')} />
          {renderError('description')}
        </label>
        {!service && (
          <fieldset className="min-w-0 sm:col-span-2" onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) touch('images');
          }}>
            <legend className="mb-2 text-sm font-semibold">{t('adminServices.images')}{requiredMark}</legend>
            <ServiceImagePicker files={files} disabled={busy} onChange={setFiles} />
            {renderError('images')}
          </fieldset>
        )}
        <label className={`${fieldClass} sm:col-span-2`}>
          {t('adminServices.note')}
          <Textarea maxLength={1000} {...inputProps('note')} />
          {renderError('note')}
        </label>
        <Button type="submit" disabled={busy || !valid} className="h-10 w-fit bg-[#c23b0b] px-5 text-white hover:bg-[#a9310a]">
          {busy ? t('auth.submitting') : t(service ? 'profile.save' : 'adminServices.create')}
        </Button>
      </fieldset>
    </form>
  );
}
