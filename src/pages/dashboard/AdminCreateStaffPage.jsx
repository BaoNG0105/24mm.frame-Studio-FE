import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { dashboardSectionLink } from '@/constants/routes';
import AuthForm from '@/features/auth/AuthForm';
import { createAdminStaff } from '@/features/dashboard/adminUsersApi';
import { showToast } from '@/lib/alerts';
import { useAuthStore } from '@/stores/authStore';

const staffPath = dashboardSectionLink('members');

export default function AdminCreateStaffPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const adminId = useAuthStore((state) => state.user?.id);

  function handleCreated() {
    void queryClient.invalidateQueries({ queryKey: ['admin-users', adminId, 'STAFF'] });
    void queryClient.invalidateQueries({ queryKey: ['public-staff'], exact: true });
    navigate(staffPath, { replace: true });
    showToast('success', t('adminUsers.staffCreated'));
  }

  return (
    <div className="grid gap-4">
      <Link to={staffPath} className="studio-text-link">
        <ArrowLeft size={16} aria-hidden="true" /> {t('adminUsers.backToStaff')}
      </Link>
      <div className="w-full rounded-xl border border-(--studio-line) bg-(--studio-paper) p-5 sm:p-6">
        <AuthForm
          mode="register"
          registration={{
            title: t('adminUsers.createStaff'),
            submit: createAdminStaff,
            onSuccess: handleCreated,
          }}
        />
      </div>
    </div>
  );
}
