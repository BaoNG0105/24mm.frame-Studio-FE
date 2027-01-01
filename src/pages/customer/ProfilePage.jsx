import { CalendarDays, Pencil, Settings, Trash2, Upload, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { PageLoader } from '@/components/ui/page-loader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { routes } from '@/constants/routes';
import { getLatestBirthDate } from '@/features/auth/registrationValidation';
import { deleteUserAvatar, getUserById, updateUserAvatar, updateUserById, updateUserStatus } from '@/features/profile/profileApi';
import { showAlert, showToast } from '@/lib/alerts';
import { useAuthStore } from '@/stores/authStore';

const contactFields = ['email', 'phone'];
const profileTabs = [
  { id: 'details', label: 'accountInformation', Icon: UserRound },
  { id: 'booking', label: 'booking', Icon: CalendarDays },
  { id: 'settings', label: 'accountSettings', Icon: Settings },
];
const genders = ['male', 'female', 'other'];
const avatarTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxAvatarSize = 5 * 1024 * 1024;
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
  const [avatarAction, setAvatarAction] = useState(null);
  const [avatarDialogOpen, setAvatarDialogOpen] = useState(false);
  const [confirmAvatarDeletion, setConfirmAvatarDeletion] = useState(false);
  const [avatarError, setAvatarError] = useState(null);
  const [avatarSelection, setAvatarSelection] = useState(null);
  const [nameRequired, setNameRequired] = useState(false);
  const mutation = useRef(null);
  const avatarUpdated = useRef(null);
  const avatarFileInput = useRef(null);
  const avatarBusy = avatarAction !== null;
  const busy = pending || avatarBusy;
  const avatarPreviewUrl = avatarSelection?.previewUrl;
  const avatarDisplayUrl = avatarPreviewUrl || profile?.avatarUrl;

  useEffect(() => {
    if (!avatarPreviewUrl) return;
    return () => URL.revokeObjectURL(avatarPreviewUrl);
  }, [avatarPreviewUrl]);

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

  function handleAvatarSelection(event) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    event.currentTarget.value = '';

    const supported = file.type ? avatarTypes.includes(file.type) : /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!supported || !file.size) {
      setAvatarSelection(null);
      setAvatarError('avatarInvalid');
      return;
    }
    if (file.size > maxAvatarSize) {
      setAvatarSelection(null);
      setAvatarError('avatarTooLarge');
      return;
    }

    setAvatarError(null);
    setAvatarSelection({ file, previewUrl: URL.createObjectURL(file) });
  }

  async function handleAvatarChange(event, remove = false) {
    event.preventDefault();
    if (mutation.current || (remove ? !profile.avatarUrl : !avatarSelection)) return;

    const request = new AbortController();
    mutation.current = request;
    setAvatarAction(remove ? 'delete' : 'upload');
    setAvatarError(null);

    try {
      let updated;
      if (remove) {
        await deleteUserAvatar(userId, { signal: request.signal });
        updated = { ...profile, avatarUrl: null };
      } else {
        updated = await updateUserAvatar(userId, avatarSelection.file, { signal: request.signal });
      }
      if (request.signal.aborted) return;
      setProfile(updated);
      setAuth(updated, accessToken);
      avatarUpdated.current = remove ? 'avatarDeleted' : 'avatarUploaded';
      setAvatarDialogOpen(false);
    } catch (error) {
      if (!request.signal.aborted) {
        const uploadError = error?.response?.status === 413 ? 'avatarTooLarge' : 'avatarUploadError';
        const message = remove ? 'avatarDeleteError' : uploadError;
        setAvatarError(message);
      }
    } finally {
      mutation.current = null;
      if (!request.signal.aborted) setAvatarAction(null);
    }
  }

  function handleAvatarDialogChange(open) {
    if (avatarBusy) return;
    setAvatarError(null);
    setAvatarDialogOpen(open);
  }

  function handleAvatarDialogChangeComplete(open) {
    if (open) return;
    setAvatarSelection(null);
    setConfirmAvatarDeletion(false);
    if (!avatarUpdated.current) return;
    showToast('success', t(`profile.${avatarUpdated.current}`));
    avatarUpdated.current = null;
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
        {!profile && !loadError && <PageLoader className="mt-8" label={t('profile.loading')} />}
        {!profile && loadError && (
          <div className={`${cardClass} mt-8`}>
            <p role="alert" className={errorClass}>{t('profile.loadError')}</p>
            <Button className="mt-3" variant="outline" onClick={() => {
              setLoadError(false);
              setAttempt((current) => current + 1);
            }}>
              {t('profile.retry')}
            </Button>
          </div>
        )}
        {profile && (
          <Tabs orientation="vertical" defaultValue="details" className="mt-8 grid items-start gap-5 lg:grid-cols-[minmax(15rem,18rem)_minmax(0,1fr)]">
            <aside className={`${cardClass} flex min-w-0 flex-col items-center px-0 text-center sm:px-0`}>
              <Dialog
                open={avatarDialogOpen}
                onOpenChange={handleAvatarDialogChange}
                onOpenChangeComplete={handleAvatarDialogChangeComplete}
                disablePointerDismissal={avatarBusy}
              >
                <div className="relative">
                  <div className="relative grid size-28 place-items-center overflow-hidden rounded-full bg-[#c23b0b] text-4xl font-semibold text-white sm:size-32" aria-hidden="true">
                    {Array.from(profile.fullName.trim())[0]?.toLocaleUpperCase() || '?'}
                    {profile.avatarUrl && (
                      <img key={profile.avatarUrl} src={profile.avatarUrl} alt="" className="absolute inset-0 size-full object-cover" onError={(event) => { event.currentTarget.hidden = true; }} />
                    )}
                  </div>
                  <DialogTrigger
                    className="absolute right-0 bottom-0 grid size-10 cursor-pointer place-items-center rounded-full border-2 border-(--studio-warm) bg-(--studio-paper) text-(--studio-ink) shadow-sm hover:text-(--studio-accent) disabled:cursor-default disabled:opacity-60"
                    aria-label={t('profile.avatarUpload')}
                    title={t('profile.avatarUpload')}
                    disabled={busy}
                  >
                    <Pencil size={16} aria-hidden="true" />
                  </DialogTrigger>
                </div>
                <DialogContent className="p-6 sm:max-w-md" showCloseButton={false}>
                  <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">{t('profile.avatarUpload')}</DialogTitle>
                    <DialogDescription>{t('profile.avatarHint')}</DialogDescription>
                  </DialogHeader>
                  <form className="grid gap-4" onSubmit={handleAvatarChange} aria-busy={avatarBusy}>
                    {avatarDisplayUrl && (
                      <img
                        key={avatarDisplayUrl}
                        src={avatarDisplayUrl}
                        alt=""
                        className="mx-auto aspect-square w-40 rounded-full object-cover"
                        onError={(event) => {
                          if (!avatarPreviewUrl) {
                            event.currentTarget.hidden = true;
                            return;
                          }
                          setAvatarSelection(null);
                          setAvatarError('avatarInvalid');
                        }}
                      />
                    )}
                    <span className="sr-only" role="status">{avatarSelection?.file.name}</span>
                    <div>
                      <input
                        id="profile-avatar-file"
                        ref={avatarFileInput}
                        className="peer sr-only"
                        type="file"
                        accept={avatarTypes.join(',')}
                        disabled={avatarBusy || confirmAvatarDeletion}
                        onChange={handleAvatarSelection}
                      />
                      <label
                        htmlFor="profile-avatar-file"
                        className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-[#c23b0b]/50 bg-[#c23b0b]/10 px-4 py-3 text-center font-semibold text-[#ad3309] hover:bg-[#c23b0b]/20 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-disabled:cursor-default peer-disabled:opacity-60 dark:text-[#ff986d]"
                      >
                        <Upload size={18} aria-hidden="true" />
                        {t(avatarDisplayUrl ? 'profile.avatarReplace' : 'profile.avatarFile')}
                      </label>
                    </div>
                    {avatarSelection && (
                      <Button
                        type="button"
                        variant="destructive"
                        className="h-10 justify-self-center px-4"
                        disabled={avatarBusy}
                        onClick={() => {
                          setAvatarSelection(null);
                          setAvatarError(null);
                          avatarFileInput.current?.focus();
                        }}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        {t('profile.avatarRemoveSelection')}
                      </Button>
                    )}
                    {profile.avatarUrl && !avatarSelection && (
                      confirmAvatarDeletion ? (
                        <div className="grid gap-2 rounded-lg border border-(--studio-line) p-3">
                          <p className="text-sm">{t('profile.avatarDeleteConfirm')}</p>
                          <div className="flex flex-wrap justify-end gap-2">
                            <Button type="button" variant="outline" disabled={avatarBusy} onClick={() => {
                              setConfirmAvatarDeletion(false);
                              setAvatarError(null);
                            }}>
                              {t('profile.avatarDeleteCancel')}
                            </Button>
                            <Button type="button" variant="destructive" disabled={avatarBusy} onClick={(event) => handleAvatarChange(event, true)}>
                              {t(avatarAction === 'delete' ? 'profile.avatarDeleting' : 'profile.avatarDelete')}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button type="button" variant="destructive" className="h-10 justify-self-center px-4" disabled={avatarBusy} onClick={() => setConfirmAvatarDeletion(true)}>
                          <Trash2 size={16} aria-hidden="true" />
                          {t('profile.avatarDelete')}
                        </Button>
                      )
                    )}
                    {avatarError && (
                      <p role="alert" className="text-sm text-[#ad3309] dark:text-[#ff986d]">{t(`profile.${avatarError}`)}</p>
                    )}
                    <div className="flex flex-wrap justify-end gap-2">
                      <DialogClose render={<Button type="button" variant="outline" className="h-10" disabled={avatarBusy} />}>
                        {t('close')}
                      </DialogClose>
                      <Button type="submit" className="h-10 bg-[#c23b0b] px-5 text-white hover:bg-[#a9310a]" disabled={avatarBusy || !avatarSelection}>
                        {t(avatarAction === 'upload' ? 'profile.avatarUploading' : 'profile.avatarConfirm')}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
              <h2 className="mt-4 px-5 text-xl font-semibold wrap-anywhere sm:px-7">{profile.fullName}</h2>
              <TabsList aria-label={t('auth.profile')} className="mt-5 grid w-full grid-cols-1 gap-1 bg-transparent p-0">
                {profileTabs.map(({ id, label, Icon }) => (
                  <TabsTrigger
                    key={id}
                    value={id}
                    className="min-h-11 w-full gap-3 rounded-none px-5 text-left whitespace-normal hover:bg-(--studio-warm) data-active:bg-(--studio-warm) data-active:text-(--studio-accent) sm:px-7 dark:data-active:bg-(--studio-warm)"
                  >
                    <Icon size={16} aria-hidden="true" />
                    {t(`profile.${label}`)}
                  </TabsTrigger>
                ))}
              </TabsList>
            </aside>
            <div className="grid min-w-0 gap-5">
              <TabsContent value="details" keepMounted className={cardClass}>
                <h2 className="text-xl font-semibold">{t('profile.details')}</h2>
                <dl className="mt-4 grid gap-3 border-b border-(--studio-line) pb-4 sm:grid-cols-2">
                  {contactFields.map((field) => (
                    <div key={field}>
                      <dt className="text-sm text-(--studio-muted)">{t(`auth.${field}`)}</dt>
                      <dd className="font-medium wrap-anywhere">{profile[field] || '—'}</dd>
                    </div>
                  ))}
                </dl>
                <form className="mt-5" onSubmit={handleSave} aria-busy={pending}>
                  <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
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
              </TabsContent>
              <TabsContent value="booking" className={cardClass}>
                <h2 className="text-xl font-semibold">{t('profile.booking')}</h2>
                <p className="mt-3 text-sm text-(--studio-muted)">{t('profile.bookingComingSoon')}</p>
              </TabsContent>
              <TabsContent value="settings" className={cardClass}>
                <h2 className="text-xl font-semibold">{t('profile.accountSettings')}</h2>
                {profile.enabled && <p className="mt-2 text-sm text-(--studio-muted)">{t('profile.deactivateDescription')}</p>}
                <div className="mt-4 flex flex-wrap gap-3">
                  {profile.enabled && (
                    <Button type="button" variant="destructive" className="h-10" disabled={busy} onClick={handleDeactivate}>
                      {t('profile.deactivate')}
                    </Button>
                  )}
                  <Button type="button" variant="outline" className="h-10" disabled={busy} onClick={handleLogout}>
                    {t('auth.logout')}
                  </Button>
                </div>
              </TabsContent>
            </div>
          </Tabs>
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
