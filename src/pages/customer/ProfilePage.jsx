import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageLoader } from '@/components/ui/page-loader';
import { routes } from '@/constants/routes';
import { getLatestBirthDate } from '@/features/auth/registrationValidation';
import { getUserById, updateUserById, updateUserStatus } from '@/features/profile/profileApi';
import { showAlert, showToast } from '@/lib/alerts';
import { useAuthStore } from '@/stores/authStore';

const contactFields = ['email', 'phone'];
const genders = ['male', 'female', 'other'];
const cardClass = 'rounded-2xl border border-(--studio-line) bg-(--studio-paper) p-5 sm:p-7';
const fieldClass = 'grid min-w-0 gap-2 text-sm font-medium';
const inputClass = 'h-11 w-full min-w-0 rounded-md border border-(--studio-line) bg-transparent px-3';
const errorClass = 'text-sm text-(--studio-accent)';

function AccountProfile({ userId, accessToken }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const logout = useAuthStore((state) => state.logout);
  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const [nameRequired, setNameRequired] = useState(false);
  const mutation = useRef(null);

  useEffect(() => {
    const request = new AbortController();
    getUserById(userId, { signal: request.signal })
      .then((data) => {
        if (!request.signal.aborted) setProfile(data);
      })
      .catch(() => {
        if (!request.signal.aborted) setLoadError(true);
      });

    return () => {
      request.abort();
      mutation.current?.abort();
    };
  }, [userId, accessToken, attempt]);

  async function handleSave(event) {
    event.preventDefault();
    if (mutation.current) return;

    const fields = new FormData(event.currentTarget);
    const fullName = fields.get('fullName').trim();
    if (!fullName) {
      setNameRequired(true);
      return;
    }

    const request = new AbortController();
    mutation.current = request;
    setPending(true);
    setNameRequired(false);

    try {
      const updated = await updateUserById(userId, {
        fullName,
        gender: fields.get('gender') || null,
        dob: fields.get('dob') || null,
        address: fields.get('address').trim() || null,
        avatarUrl: fields.get('avatarUrl').trim() || null,
      }, { signal: request.signal });
      if (request.signal.aborted) return;
      setProfile(updated);
      setAuth(updated, accessToken);
      showToast('success', t('profile.saved'));
    } catch {
      if (!request.signal.aborted) showToast('error', t('profile.saveError'));
    } finally {
      mutation.current = null;
      if (!request.signal.aborted) setPending(false);
    }
  }

  function handleLogout() {
    logout();
    navigate(routes.login, { replace: true });
  }

  async function handleDeactivate() {
    if (mutation.current) return;

    const request = new AbortController();
    mutation.current = request;

    try {
      const { isConfirmed } = await showAlert({
        icon: 'warning',
        titleText: t('profile.deactivate'),
        text: t('profile.confirmDeactivate'),
        showCancelButton: true,
        confirmButtonText: t('profile.deactivate'),
        cancelButtonText: t('close'),
        focusCancel: true,
      });
      if (!isConfirmed || request.signal.aborted) return;

      setPending(true);
      await updateUserStatus(userId, false, { signal: request.signal });
      if (request.signal.aborted) return;
      handleLogout();
    } catch {
      if (!request.signal.aborted) showToast('error', t('profile.deactivateError'));
    } finally {
      mutation.current = null;
      if (!request.signal.aborted) setPending(false);
    }
  }

  return (
    <section className="bg-(--studio-warm) py-12 sm:py-16" aria-labelledby="studio-account-title">
      <div className="studio-container">
        <h1 id="studio-account-title" className="studio-display">{t('auth.profile')}</h1>
        {!profile && (
          <div className={`${cardClass} mt-8`}>
            {loadError ? (
              <>
                <p role="alert" className={errorClass}>{t('profile.loadError')}</p>
                <Button className="mt-3" variant="outline" onClick={() => {
                  setLoadError(false);
                  setAttempt((current) => current + 1);
                }}>
                  {t('profile.retry')}
                </Button>
              </>
            ) : <PageLoader label={t('profile.loading')} />}
          </div>
        )}
        {profile && (
          <div className="mt-8 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <aside className={cardClass}>
              <div className="relative grid size-20 place-items-center overflow-hidden rounded-full bg-[#c23b0b] text-3xl font-semibold text-white" aria-hidden="true">
                {Array.from(profile.fullName.trim())[0]?.toLocaleUpperCase() || '?'}
                {profile.avatarUrl && (
                  <img key={profile.avatarUrl} src={profile.avatarUrl} alt="" className="absolute inset-0 size-full object-cover" onError={(event) => { event.currentTarget.hidden = true; }} />
                )}
              </div>
              <h2 className="mt-4 text-xl font-semibold wrap-anywhere">{profile.fullName}</h2>
              <label className={`${fieldClass} mt-4`}>
                {t('profile.avatarUrl')}
                <Input
                  className={inputClass}
                  form="profile-details-form"
                  name="avatarUrl"
                  type="url"
                  defaultValue={profile.avatarUrl ?? ''}
                  maxLength={2048}
                  disabled={pending}
                />
              </label>
            </aside>
            <div className="grid min-w-0 gap-5">
              <div className={cardClass}>
                <h2 className="text-xl font-semibold">{t('profile.details')}</h2>
                <dl className="mt-4 grid gap-3 border-b border-(--studio-line) pb-4 sm:grid-cols-2">
                  {contactFields.map((field) => (
                    <div key={field}>
                      <dt className="text-sm text-(--studio-muted)">{t(`auth.${field}`)}</dt>
                      <dd className="font-medium wrap-anywhere">{profile[field] || '—'}</dd>
                    </div>
                  ))}
                </dl>
                <form id="profile-details-form" className="mt-5" onSubmit={handleSave} aria-busy={pending}>
                  <fieldset disabled={pending} className="grid min-w-0 gap-4 sm:grid-cols-2">
                    <label className={fieldClass}>
                      {t('auth.fullName')}
                      <Input className={inputClass} name="fullName" defaultValue={profile.fullName} autoComplete="name" maxLength={120} required />
                    </label>
                    <label className={fieldClass}>
                      {t('auth.gender')}
                      <select className={inputClass} name="gender" defaultValue={profile.gender ?? ''} autoComplete="sex">
                        <option value="">{t('auth.genderOptions.empty')}</option>
                        {genders.map((gender) => <option key={gender} value={gender}>{t(`auth.genderOptions.${gender}`)}</option>)}
                        {profile.gender && !genders.includes(profile.gender) && <option value={profile.gender}>{profile.gender}</option>}
                      </select>
                    </label>
                    <label className={fieldClass}>
                      {t('auth.dob')}
                      <Input className={inputClass} name="dob" type="date" defaultValue={profile.dob ?? ''} autoComplete="bday" max={getLatestBirthDate()} />
                    </label>
                    <label className={fieldClass}>
                      {t('auth.address')}
                      <Input className={inputClass} name="address" defaultValue={profile.address ?? ''} autoComplete="street-address" maxLength={500} />
                    </label>
                    <Button type="submit" className="h-10 w-fit rounded-full bg-[#c23b0b] px-5 text-white hover:bg-[#a9310a]">
                      {t('profile.save')}
                    </Button>
                  </fieldset>
                </form>
                {nameRequired && (
                  <p role="alert" className={`mt-3 ${errorClass}`}>{t('profile.nameRequired')}</p>
                )}
              </div>
              <div className={cardClass}>
                <h2 className="text-xl font-semibold">{t('profile.accountSettings')}</h2>
                {profile.enabled && <p className="mt-2 text-sm text-(--studio-muted)">{t('profile.deactivateDescription')}</p>}
                <div className="mt-4 flex flex-wrap gap-3">
                  {profile.enabled && (
                    <Button type="button" variant="destructive" className="h-10" disabled={pending} onClick={handleDeactivate}>
                      {t('profile.deactivate')}
                    </Button>
                  )}
                  <Button type="button" variant="outline" className="h-10" disabled={pending} onClick={handleLogout}>
                    {t('auth.logout')}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function ProfilePage() {
  const userId = useAuthStore((state) => state.user?.id);
  const accessToken = useAuthStore((state) => state.accessToken);

  if (!userId || !accessToken) return <Navigate to={routes.login} replace />;

  return <AccountProfile key={userId} userId={userId} accessToken={accessToken} />;
}
