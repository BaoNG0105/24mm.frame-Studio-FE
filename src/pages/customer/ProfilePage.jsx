import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { routes } from '@/constants/routes';
import { useAuthStore } from '@/stores/authStore';

const fields = ['fullName', 'email', 'phone'];

export default function ProfilePage() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);

  if (!user || !accessToken) return <Navigate to={routes.login} replace />;

  return (
    <section className="bg-(--studio-warm) py-[clamp(50px,8vw,100px)]" aria-labelledby="studio-account-title">
      <div className="studio-container">
        <div className="max-w-2xl">
          <h1 id="studio-account-title" className="studio-display">{t('auth.profile')}</h1>
          <dl className="mt-8 divide-y divide-(--studio-line) rounded-lg border border-(--studio-line) bg-(--studio-paper) px-5 sm:px-7">
            {fields.map((field) => (
              <div key={field} className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
                <dt className="text-sm text-(--studio-muted)">{t(`auth.${field}`)}</dt>
                <dd className="min-w-0 font-medium [overflow-wrap:anywhere]">{user[field] || '—'}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
