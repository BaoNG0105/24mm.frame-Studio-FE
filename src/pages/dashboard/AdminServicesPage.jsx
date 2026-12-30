import { CircleCheck, CircleMinus, Layers3, Pencil, Plus, Power, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ManagementFilters, ManagementStats } from '@/components/dashboard/ManagementListControls';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageLoader } from '@/components/ui/page-loader';
import { deleteAdminService, getAdminServiceCounts, listAdminServices, updateAdminServiceStatus } from '@/features/dashboard/adminServicesApi';
import { showAlert, showToast } from '@/lib/alerts';

const filterLabelClass = 'grid min-w-0 flex-1 basis-32 gap-1.5 text-sm font-medium';

export default function AdminServicesPage() {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const [failed, setFailed] = useState(false);
  const [filters, setFilters] = useState({});
  const [filterError, setFilterError] = useState(null);
  const [counts, setCounts] = useState(null);
  const [countsFailed, setCountsFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const mutation = useRef(null);
  const money = new Intl.NumberFormat(i18n.resolvedLanguage, { style: 'currency', currency: 'VND' });

  useEffect(() => {
    const request = new AbortController();
    listAdminServices({ ...filters, page, size: 10, signal: request.signal })
      .then((data) => {
        if (request.signal.aborted) return;
        const lastPage = Math.max(0, data.page.totalPages - 1);
        if (page > lastPage) setPage(lastPage);
        else setResult(data);
      })
      .catch(() => {
        if (!request.signal.aborted) setFailed(true);
      });
    return () => request.abort();
  }, [filters, page, attempt]);

  useEffect(() => {
    const request = new AbortController();
    getAdminServiceCounts({ signal: request.signal })
      .then((data) => {
        if (!request.signal.aborted) setCounts(data);
      })
      .catch(() => {
        if (!request.signal.aborted) setCountsFailed(true);
      });
    return () => request.abort();
  }, [attempt]);

  useEffect(() => () => mutation.current?.abort(), []);

  function changePage(nextPage) {
    setResult(null);
    setPage(nextPage);
  }

  function applyFilters(fields) {
    const active = fields.get('active');
    const minPrice = fields.get('minPrice') === '' ? undefined : Number(fields.get('minPrice'));
    const maxPrice = fields.get('maxPrice') === '' ? undefined : Number(fields.get('maxPrice'));
    if (minPrice != null && maxPrice != null && minPrice > maxPrice) {
      setFilterError('invalidPriceRange');
      return;
    }
    setFilterError(null);
    setFailed(false);
    changePage(0);
    setFilters({ search: fields.get('search'), active: active ? active === 'true' : undefined, minPrice, maxPrice });
  }

  function resetFilters() {
    setFilterError(null);
    setFailed(false);
    changePage(0);
    setFilters({});
  }

  function reload() {
    setFailed(false);
    setCountsFailed(false);
    setResult(null);
    setCounts(null);
    setAttempt((current) => current + 1);
  }

  async function updateRow(service, remove = false) {
    if (mutation.current) return;
    const request = new AbortController();
    mutation.current = request;
    setBusy(true);

    try {
      if (remove) {
        const { isConfirmed } = await showAlert({
          icon: 'warning',
          titleText: t('adminServices.confirmDeleteTitle'),
          text: t('adminServices.confirmDeleteDescription', { name: service.name }),
          showCancelButton: true,
          confirmButtonText: t('adminServices.delete'),
          cancelButtonText: t('close'),
          focusCancel: true,
        });
        if (!isConfirmed || request.signal.aborted) return;
        await deleteAdminService(service.id, { signal: request.signal });
      } else {
        await updateAdminServiceStatus(service.id, !service.active, { signal: request.signal });
      }
      if (request.signal.aborted) return;
      reload();
      showToast('success', t(remove ? 'adminServices.deleted' : 'adminServices.statusSaved'));
    } catch {
      if (!request.signal.aborted) showToast('error', t(remove ? 'adminServices.deleteError' : 'adminServices.statusError'));
    } finally {
      mutation.current = null;
      if (!request.signal.aborted) setBusy(false);
    }
  }

  return (
    <section aria-labelledby="admin-services-title">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="admin-services-title" className="text-2xl font-semibold tracking-tight">{t('adminServices.listTitle')}</h2>
        <Link to="new" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#c23b0b] px-4 text-sm font-semibold text-white hover:bg-[#a9310a]">
          <Plus size={17} aria-hidden="true" /> {t('adminServices.create')}
        </Link>
      </header>

      <div className="mb-5 grid gap-4">
        <ManagementStats busy={!counts && !countsFailed} items={[
          { id: 'total', label: t('adminServices.totalCount'), value: counts?.total, icon: Layers3 },
          { id: 'active', label: t('adminServices.activeCount'), value: counts?.active, icon: CircleCheck },
          { id: 'inactive', label: t('adminServices.inactiveCount'), value: counts?.inactive, icon: CircleMinus },
        ]} />
        {countsFailed && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <p role="alert" className="text-(--studio-accent)">{t('adminServices.statsError')}</p>
            <Button variant="outline" onClick={reload}>{t('profile.retry')}</Button>
          </div>
        )}
        <ManagementFilters
          searchLabel={t('adminServices.search')}
          applyLabel={t('adminServices.applyFilters')}
          resetLabel={t('adminServices.resetFilters')}
          error={filterError ? t(`adminServices.${filterError}`) : undefined}
          onApply={applyFilters}
          onReset={resetFilters}
        >
          <label className={filterLabelClass}>
            {t('adminServices.status')}
            <select name="active" className="h-10 w-full rounded-lg border border-input bg-background px-2.5">
              <option value="">{t('adminServices.allStatuses')}</option>
              <option value="true">{t('adminServices.visible')}</option>
              <option value="false">{t('adminServices.hidden')}</option>
            </select>
          </label>
          <label className={filterLabelClass}>
            {t('adminServices.minPrice')}
            <Input name="minPrice" type="number" min={0} max={Number.MAX_SAFE_INTEGER} step={1} className="h-10" />
          </label>
          <label className={filterLabelClass}>
            {t('adminServices.maxPrice')}
            <Input name="maxPrice" type="number" min={0} max={Number.MAX_SAFE_INTEGER} step={1} className="h-10" />
          </label>
        </ManagementFilters>
      </div>
      {!result && !failed && <PageLoader label={t('adminServices.loading')} />}
      {failed && (
        <div className="rounded-xl border border-(--studio-line) bg-(--studio-paper) p-5">
          <p role="alert" className="text-sm text-(--studio-accent)">{t('adminServices.loadError')}</p>
          <Button className="mt-3" variant="outline" onClick={reload}>
            {t('profile.retry')}
          </Button>
        </div>
      )}
      {result?.content.length === 0 && (
        <p className="rounded-xl border border-(--studio-line) bg-(--studio-paper) p-5 text-sm">{t('adminServices.empty')}</p>
      )}
      {result?.content.length > 0 && (
        <div className="rounded-xl border border-(--studio-line) bg-(--studio-paper)">
          <div className="overflow-x-auto">
            <table className="w-full min-w-2xl border-collapse text-left text-sm">
              <thead className="border-b border-(--studio-line) text-(--studio-muted)">
                <tr>
                  <th scope="col" className="px-4 py-3">{t('adminServices.name')}</th>
                  <th scope="col" className="px-4 py-3">{t('adminServices.price')}</th>
                  <th scope="col" className="px-4 py-3">{t('adminServices.status')}</th>
                  <th scope="col" className="px-4 py-3">{t('adminServices.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--studio-line)">
                {result.content.map((service) => (
                  <tr key={service.id} className="hover:bg-(--studio-warm)">
                    <th scope="row" className="px-4 py-3">
                      <Link to={service.id} className="inline-flex items-center gap-3 font-semibold hover:text-(--studio-accent) hover:underline">
                        {service.imageUrls?.[0] && (
                          <img src={service.imageUrls[0]} alt="" loading="lazy" className="size-10 shrink-0 rounded-md object-cover" />
                        )}
                        {service.name}
                      </Link>
                    </th>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {service.price == null
                        ? t('adminServices.priceOnRequest')
                        : t('adminServices.priceFrom', { price: money.format(service.price) })}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-medium whitespace-nowrap ${service.active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-(--studio-warm) text-(--studio-muted)'}`}>
                        {t(service.active ? 'adminServices.visible' : 'adminServices.hidden')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Link
                          to={service.id}
                          className="grid size-8 place-items-center rounded-lg hover:bg-(--studio-line) hover:text-(--studio-accent)"
                          aria-label={t('adminServices.edit')}
                          title={t('adminServices.edit')}
                        >
                          <Pencil size={16} aria-hidden="true" />
                        </Link>
                        <Button
                          type="button" variant="ghost" size="icon" disabled={busy}
                          onClick={() => updateRow(service)}
                          aria-label={t(service.active ? 'adminServices.hide' : 'adminServices.show')}
                          title={t(service.active ? 'adminServices.hide' : 'adminServices.show')}
                        >
                          <Power size={16} aria-hidden="true" />
                        </Button>
                        <Button
                          type="button" variant="destructive" size="icon" disabled={busy}
                          onClick={() => updateRow(service, true)}
                          aria-label={t('adminServices.delete')}
                          title={t('adminServices.delete')}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--studio-line) px-4 py-3">
            <p className="text-sm text-(--studio-muted)">{t('adminServices.page', { current: page + 1, total: result.page.totalPages })}</p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" disabled={page === 0} onClick={() => changePage(page - 1)}>{t('adminServices.previous')}</Button>
              <Button type="button" variant="outline" disabled={page + 1 >= result.page.totalPages} onClick={() => changePage(page + 1)}>{t('adminServices.next')}</Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
