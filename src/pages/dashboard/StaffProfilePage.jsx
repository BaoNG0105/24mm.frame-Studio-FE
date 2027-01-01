import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { PageLoader } from '@/components/ui/page-loader';
import { getStaffProfile, updateMyStaffProfile } from '@/features/dashboard/staffProfileApi';
import { showToast } from '@/lib/alerts';
import { useAuthStore } from '@/stores/authStore';

const fields = [
  { name: 'jobTitle', maxLength: 120 },
  { name: 'bio', maxLength: 2000 },
  { name: 'facebookUrl', maxLength: 2048, type: 'url' },
  { name: 'instagramUrl', maxLength: 2048, type: 'url' },
  { name: 'tiktokUrl', maxLength: 2048, type: 'url' },
];
const cardClass = 'rounded-xl border border-(--studio-line) bg-(--studio-paper) p-5 sm:p-6';
const inputClass = 'w-full rounded-lg border border-(--studio-line) bg-(--studio-bg) px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-(--studio-accent)';

function profileFields(profile) {
  return Object.fromEntries(fields.map(({ name }) => [name, profile[name] ?? '']));
}

function StaffProfileForm({ profile, queryKey }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(() => profileFields(profile));
  const save = useMutation({
    mutationFn: (payload) => updateMyStaffProfile(payload),
    onSuccess: (updated) => queryClient.setQueryData(queryKey, updated),
  });
  const changed = fields.some(({ name }) => draft[name].trim() !== (profile[name] ?? ''));
  const initial = Array.from(profile.fullName?.trim() || '?')[0].toUpperCase();

  function handleSubmit(event) {
    event.preventDefault();
    if (!changed || save.isPending) return;

    const payload = Object.fromEntries(fields.map(({ name }) => [name, draft[name].trim() || null]));
    save.mutate(payload, {
      onSuccess: (updated) => {
        setDraft(profileFields(updated));
        showToast('success', t('staffProfile.saved'));
      },
      onError: () => showToast('error', t('staffProfile.saveError')),
    });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(12rem,1fr)_minmax(0,2fr)]">
      <aside className={cardClass + ' flex flex-col items-center gap-3 self-start text-center'}>
        <div className="grid size-20 place-items-center overflow-hidden rounded-full bg-(--studio-warm) text-2xl font-semibold text-(--studio-accent)">
          {profile.avatarUrl ? <img src={profile.avatarUrl} alt="" className="size-full object-cover" /> : <span aria-hidden="true">{initial}</span>}
        </div>
        <h2 className="max-w-full text-xl font-semibold wrap-anywhere">{profile.fullName}</h2>
        {profile.jobTitle && <p className="max-w-full text-sm wrap-anywhere text-(--studio-muted)">{profile.jobTitle}</p>}
      </aside>

      <section className={cardClass} aria-labelledby="staff-profile-edit-title">
        <h2 id="staff-profile-edit-title" className="text-xl font-semibold">{t('staffProfile.editTitle')}</h2>
        <p className="mt-1 text-sm text-(--studio-muted)">{t('staffProfile.publicNotice')}</p>
        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          <fieldset disabled={save.isPending} className="grid min-w-0 gap-4">
            {fields.map(({ name, maxLength, type = 'text' }) => {
              const inputProps = {
                id: 'staff-profile-' + name,
                name,
                maxLength,
                className: inputClass,
                value: draft[name],
                onChange: (event) => setDraft({ ...draft, [name]: event.target.value }),
              };

              return (
                <div key={name} className="grid gap-1.5">
                  <label htmlFor={inputProps.id} className="text-sm font-medium">{t('staffProfile.fields.' + name)}</label>
                  {name === 'bio' ? (
                    <textarea {...inputProps} rows={5} />
                  ) : (
                    <input {...inputProps} type={type} pattern={type === 'url' ? '[Hh][Tt][Tt][Pp][Ss]?://\\S+' : undefined} />
                  )}
                </div>
              );
            })}
          </fieldset>
          <Button type="submit" disabled={!changed || save.isPending} className="justify-self-start bg-[#c23b0b] text-white hover:bg-[#a9310a]">
            {t(save.isPending ? 'staffProfile.saving' : 'profile.save')}
          </Button>
        </form>
      </section>
    </div>
  );
}

export default function StaffProfilePage() {
  const { t } = useTranslation();
  const userId = useAuthStore((state) => state.user?.id);
  const queryKey = ['dashboard', 'staff-profile', userId];
  const { data, isPending, isFetching, refetch } = useQuery({
    queryKey,
    queryFn: ({ signal }) => getStaffProfile(userId, { signal }),
    enabled: Boolean(userId),
    refetchOnWindowFocus: false,
  });

  if (userId && isPending) return <PageLoader label={t('profile.loading')} />;

  if (!data) {
    return (
      <div className={cardClass}>
        <p role="alert" className="text-sm text-(--studio-accent)">{t('staffProfile.loadError')}</p>
        {userId && (
          <Button type="button" variant="outline" className="mt-3" disabled={isFetching} onClick={() => refetch()}>
            {t('profile.retry')}
          </Button>
        )}
      </div>
    );
  }

  return <StaffProfileForm key={userId} profile={data} queryKey={queryKey} />;
}
