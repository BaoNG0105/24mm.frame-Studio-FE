import { ArrowLeft } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PageLoader } from '@/components/ui/page-loader';
import { dashboardSectionLink } from '@/constants/routes';
import { AdminServiceForm } from '@/features/dashboard/AdminServiceForm';
import { createAdminService, getAdminService, updateAdminService, updateAdminServiceImages, updateAdminServiceStatus } from '@/features/dashboard/adminServicesApi';
import { ServiceImagePicker } from '@/features/dashboard/ServiceImagePicker';
import { showToast } from '@/lib/alerts';

const listPath = dashboardSectionLink('services');
const cardClass = 'rounded-xl border border-(--studio-line) bg-(--studio-paper) p-5 sm:p-6';

function ServiceEditor({ serviceId }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [imagesOpen, setImagesOpen] = useState(false);
  const [imageFiles, setImageFiles] = useState([]);
  const [imageError, setImageError] = useState(null);
  const mutation = useRef(null);
  const imagesUpdated = useRef(false);
  const isNew = serviceId === 'new';

  useEffect(() => {
    const request = new AbortController();
    if (!isNew) {
      getAdminService(serviceId, { signal: request.signal })
        .then((data) => {
          if (!request.signal.aborted) setService(data);
        })
        .catch((error) => {
          if (!request.signal.aborted) {
            setLoadError(error?.response?.status === 404 ? 'notFound' : 'loadError');
          }
        });
    }
    return () => {
      request.abort();
      mutation.current?.abort();
    };
  }, [isNew, serviceId, attempt]);

  async function mutate(action, successKey, onError) {
    if (mutation.current) return;

    const request = new AbortController();
    mutation.current = request;
    setBusy(true);
    try {
      await action(request.signal);
      if (!request.signal.aborted && successKey) showToast('success', t(`adminServices.${successKey}`));
    } catch (error) {
      if (!request.signal.aborted) onError(error);
    } finally {
      mutation.current = null;
      if (!request.signal.aborted) setBusy(false);
    }
  }

  function handleSave(fields, files) {
    return mutate(async (signal) => {
      const updated = isNew
        ? await createAdminService(fields, { files, signal })
        : await updateAdminService(serviceId, fields, { signal });
      if (signal.aborted) return;
      if (isNew) navigate(`${listPath}/${updated.id}`, { replace: true });
      else setService(updated);
    }, isNew ? 'created' : 'saved', () => showToast('error', t('adminServices.saveError')));
  }

  function handleToggle() {
    const active = !service.active;
    return mutate(async (signal) => {
      await updateAdminServiceStatus(serviceId, active, { signal });
      if (!signal.aborted) setService((current) => ({ ...current, active }));
    }, 'statusSaved', () => showToast('error', t('adminServices.statusError')));
  }

  function handleImagesSubmit(event) {
    event.preventDefault();
    if (!imageFiles.length) return;
    setImageError(null);

    return mutate(async (signal) => {
      const updated = await updateAdminServiceImages(serviceId, imageFiles, { signal });
      if (signal.aborted) return;
      setService(updated);
      imagesUpdated.current = true;
      setImagesOpen(false);
    }, null, (error) => {
      setImageError(error?.response?.status === 413 ? 'imageFileTooLarge' : 'imageUploadError');
    });
  }

  function handleImagesOpenChangeComplete(open) {
    if (open) return;
    setImageFiles([]);
    setImageError(null);
    if (!imagesUpdated.current) return;
    imagesUpdated.current = false;
    showToast('success', t('adminServices.imagesUpdated'));
  }

  return (
    <div className="grid gap-4">
      <Link to={listPath} className="studio-text-link">
        <ArrowLeft size={16} aria-hidden="true" /> {t('adminServices.back')}
      </Link>
      {!isNew && !service && !loadError && <PageLoader label={t('adminServices.loading')} />}
      {loadError && (
        <div className={cardClass}>
          <p role="alert" className="text-sm text-(--studio-accent)">{t(`adminServices.${loadError}`)}</p>
          {loadError !== 'notFound' && (
            <Button className="mt-3" variant="outline" onClick={() => {
              setLoadError(null);
              setAttempt((current) => current + 1);
            }}>
              {t('profile.retry')}
            </Button>
          )}
        </div>
      )}
      {(isNew || service) && (
        <section className={cardClass} aria-labelledby="admin-service-form-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="admin-service-form-title" className="min-w-0 text-2xl font-semibold wrap-anywhere">{isNew ? t('adminServices.create') : service.name}</h2>
            {service && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-(--studio-muted)">{t(service.active ? 'adminServices.visible' : 'adminServices.hidden')}</span>
                <Button type="button" variant="outline" disabled={busy} onClick={handleToggle}>
                  {t(service.active ? 'adminServices.hide' : 'adminServices.show')}
                </Button>
              </div>
            )}
          </div>
          {service && (
            <div className="mt-5 grid gap-3 border-b border-(--studio-line) pb-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold">{t('adminServices.images')}</h3>
                <Dialog
                  open={imagesOpen}
                  onOpenChange={(open) => { if (!busy) setImagesOpen(open); }}
                  onOpenChangeComplete={handleImagesOpenChangeComplete}
                  disablePointerDismissal={busy}
                >
                  <DialogTrigger render={<Button type="button" variant="outline" disabled={busy} />}>
                    {t('adminServices.replaceImages')}
                  </DialogTrigger>
                  <DialogContent className="max-h-[90dvh] overflow-y-auto p-5 sm:max-w-lg" showCloseButton={false}>
                    <DialogHeader>
                      <DialogTitle>{t('adminServices.replaceImages')}</DialogTitle>
                      <DialogDescription>{t('adminServices.replaceImagesDescription')}</DialogDescription>
                    </DialogHeader>
                    <form className="grid gap-4" onSubmit={handleImagesSubmit} aria-busy={busy}>
                      <ServiceImagePicker files={imageFiles} disabled={busy} onChange={(selected) => {
                        setImageFiles(selected);
                        setImageError(null);
                      }} />
                      {imageError && <p role="alert" className="text-sm text-[#ad3309] dark:text-[#ff986d]">{t(`adminServices.${imageError}`)}</p>}
                      <div className="flex flex-wrap justify-end gap-2">
                        <DialogClose render={<Button type="button" variant="outline" disabled={busy} />}>{t('close')}</DialogClose>
                        <Button type="submit" disabled={busy || !imageFiles.length} className="bg-[#c23b0b] text-white hover:bg-[#a9310a]">
                          {t(busy ? 'auth.submitting' : 'adminServices.replaceImages')}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
              {service.imageUrls?.length > 0 && (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {service.imageUrls.map((url, index) => (
                    <li key={`${url}-${index}`}><img src={url} alt="" className="aspect-4/3 w-full rounded-lg object-cover" /></li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <AdminServiceForm service={service} busy={busy} onSave={handleSave} />
        </section>
      )}
    </div>
  );
}

export default function AdminServiceDetailsPage() {
  const { serviceId } = useParams();
  return <ServiceEditor key={serviceId} serviceId={serviceId} />;
}
