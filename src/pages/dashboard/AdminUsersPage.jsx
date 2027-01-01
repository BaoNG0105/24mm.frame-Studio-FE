import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleCheck, CircleMinus, Layers3, Plus, Power, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ManagementFilters, ManagementStats } from '@/components/dashboard/ManagementListControls';
import { Button } from '@/components/ui/button';
import { PageLoader } from '@/components/ui/page-loader';
import { deleteAdminUser, getAdminUserCounts, listAdminUsers } from '@/features/dashboard/adminUsersApi';
import { updateUserStatus } from '@/features/profile/profileApi';
import { showAlert, showToast } from '@/lib/alerts';
import { useAuthStore } from '@/stores/authStore';

const pageSize = 10;
const cardClass = 'rounded-xl border border-(--studio-line) bg-(--studio-paper)';
const cellClass = 'px-4 py-3';

export default function AdminUsersPage({ role }) {
  const { t } = useTranslation();
  const adminId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({});
  const queryPrefix = ['admin-users', adminId, role];
  const list = useQuery({
    queryKey: [...queryPrefix, 'list', page, filters],
    queryFn: ({ signal }) => listAdminUsers({ ...filters, role, page, size: pageSize, signal }),
  });
  const counts = useQuery({
    queryKey: [...queryPrefix, 'counts'],
    queryFn: ({ signal }) => getAdminUserCounts(role, { signal }),
  });
  const action = useMutation({
    mutationFn: async ({ user, remove }) => {
      if (remove) {
        const { isConfirmed } = await showAlert({
          icon: 'warning',
          titleText: t('adminUsers.confirmDeleteTitle'),
          text: t('adminUsers.confirmDeleteDescription', { name: user.fullName || user.email }),
          showCancelButton: true,
          cancelButtonText: t('close'),
          confirmButtonText: t('adminUsers.delete'),
          focusCancel: true,
        });
        if (!isConfirmed) return false;
        await deleteAdminUser(user.id);
      } else {
        await updateUserStatus(user.id, !user.enabled);
      }
      return true;
    },
    onSuccess: async (changed, { remove }) => {
      if (!changed) return;
      await queryClient.invalidateQueries({ queryKey: queryPrefix });
      showToast('success', t(remove ? 'adminUsers.deleted' : 'adminUsers.statusSaved'));
    },
    onError: (_, { remove }) => showToast('error', t(remove ? 'adminUsers.deleteError' : 'adminUsers.statusError')),
  });

  const totalPages = list.data?.page.totalPages ?? 0;
  const lastPage = Math.max(0, totalPages - 1);
  if (list.data && page > lastPage) setPage(lastPage);

  function applyFilters(fields) {
    const enabled = fields.get('enabled');
    setFilters({ search: fields.get('search').trim(), enabled: enabled ? enabled === 'true' : undefined });
    setPage(0);
  }

  function resetFilters() {
    setFilters({});
    setPage(0);
  }

  return (
    <section aria-labelledby="admin-users-title">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="admin-users-title" className="text-2xl font-semibold tracking-tight">
          {t(role === 'STAFF' ? 'adminUsers.staffTitle' : 'adminUsers.customersTitle')}
        </h2>
        {role === 'STAFF' && (
          <Link to="new" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#c23b0b] px-4 text-sm font-semibold text-white hover:bg-[#a9310a]">
            <Plus size={17} aria-hidden="true" /> {t('adminUsers.createStaff')}
          </Link>
        )}
      </header>
      <div className="mb-5 grid gap-4">
        <ManagementStats busy={counts.isFetching} items={[
          { id: 'total', label: t('adminUsers.totalCount'), value: counts.data?.total, icon: Layers3 },
          { id: 'enabled', label: t('profile.active'), value: counts.data?.enabled, icon: CircleCheck },
          { id: 'disabled', label: t('profile.inactive'), value: counts.data?.disabled, icon: CircleMinus },
        ]} />
        {counts.isError && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <p role="alert" className="text-(--studio-accent)">{t('adminServices.statsError')}</p>
            <Button variant="outline" disabled={counts.isFetching} onClick={() => counts.refetch()}>{t('profile.retry')}</Button>
          </div>
        )}
        <ManagementFilters
          searchLabel={t('adminUsers.search')}
          applyLabel={t('adminServices.applyFilters')}
          resetLabel={t('adminServices.resetFilters')}
          onApply={applyFilters}
          onReset={resetFilters}
        >
          <label className="grid min-w-0 flex-1 basis-40 gap-1.5 text-sm font-medium">
            {t('profile.status')}
            <select name="enabled" className="h-10 w-full rounded-lg border border-input bg-background px-2.5">
              <option value="">{t('adminServices.allStatuses')}</option>
              <option value="true">{t('profile.active')}</option>
              <option value="false">{t('profile.inactive')}</option>
            </select>
          </label>
        </ManagementFilters>
      </div>

      {list.isPending && <PageLoader label={t('adminUsers.loading')} />}
      {list.isError && (
        <div className={cardClass + ' p-5'}>
          <p role="alert" className="text-sm text-(--studio-accent)">{t('adminUsers.loadError')}</p>
          <Button className="mt-3" variant="outline" disabled={list.isFetching} onClick={() => list.refetch()}>
            {t('profile.retry')}
          </Button>
        </div>
      )}
      {list.data?.content.length === 0 && <p className={cardClass + ' p-5 text-sm'}>{t('adminUsers.empty')}</p>}
      {list.data?.content.length > 0 && (
        <div className={cardClass}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-2xl border-collapse text-left text-sm">
              <thead className="border-b border-(--studio-line) text-(--studio-muted)">
                <tr>
                  <th scope="col" className={cellClass}>{t('adminUsers.fullName')}</th>
                  <th scope="col" className={cellClass}>{t('adminUsers.email')}</th>
                  <th scope="col" className={cellClass}>{t('adminUsers.phone')}</th>
                  <th scope="col" className={cellClass}>{t('profile.status')}</th>
                  <th scope="col" className={cellClass}>{t('adminServices.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--studio-line)">
                {list.data.content.map((user) => {
                  const statusAction = t(user.enabled ? 'adminUsers.disable' : 'adminUsers.enable');
                  return (
                    <tr key={user.id} className="hover:bg-(--studio-warm)">
                      <th scope="row" className={cellClass + ' font-semibold wrap-anywhere'}>{user.fullName || '—'}</th>
                      <td className={cellClass + ' wrap-anywhere'}>{user.email || '—'}</td>
                      <td className={cellClass + ' whitespace-nowrap'}>{user.phone || '—'}</td>
                      <td className={cellClass}>
                        <span className={user.enabled ? 'rounded-full bg-emerald-100 px-2 py-1 text-xs whitespace-nowrap text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'rounded-full bg-(--studio-warm) px-2 py-1 text-xs whitespace-nowrap text-(--studio-muted)'}>
                          {t(user.enabled ? 'profile.active' : 'profile.inactive')}
                        </span>
                      </td>
                      <td className={cellClass}>
                        <div className="flex gap-1">
                          <Button type="button" variant="ghost" size="icon" disabled={action.isPending} aria-label={statusAction} title={statusAction} onClick={() => action.mutate({ user, remove: false })}>
                            <Power size={16} aria-hidden="true" />
                          </Button>
                          <Button type="button" variant="destructive" size="icon" disabled={action.isPending} aria-label={t('adminUsers.delete')} title={t('adminUsers.delete')} onClick={() => action.mutate({ user, remove: true })}>
                            <Trash2 size={16} aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--studio-line) px-4 py-3">
            <p className="text-sm text-(--studio-muted)">{t('adminServices.page', { current: page + 1, total: totalPages })}</p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>{t('adminServices.previous')}</Button>
              <Button type="button" variant="outline" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>{t('adminServices.next')}</Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
