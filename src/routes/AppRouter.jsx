import { useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { dashboardSectionLink, routes } from '@/constants/routes';
import AuthLayout from '@/layouts/AuthLayout/AuthLayout';
import PortfolioLayout from '@/layouts/CustomerLayout/PortfolioLayout';
import DashboardLayout from '@/layouts/DashboardLayout/DashboardLayout';
import AuthPage from '@/pages/auth/AuthPage';
import HomePage from '@/pages/customer/HomePage';
import MemberPage from '@/pages/customer/MemberPage';
import ProfilePage from '@/pages/customer/ProfilePage';
import ProjectsPage from '@/pages/customer/ProjectsPage';
import ServicesPage, { ServiceDetailPage } from '@/pages/customer/ServicesPage';
import TeamPage from '@/pages/customer/TeamPage';
import AdminCreateStaffPage from '@/pages/dashboard/AdminCreateStaffPage';
import AdminServiceDetailsPage from '@/pages/dashboard/AdminServiceDetailsPage';
import AdminServicesPage from '@/pages/dashboard/AdminServicesPage';
import AdminUsersPage from '@/pages/dashboard/AdminUsersPage';
import DashboardPage, { DashboardSectionPage } from '@/pages/dashboard/DashboardPage';
import StaffProfilePage from '@/pages/dashboard/StaffProfilePage';
import NotFoundPage from '@/pages/errors/NotFoundPage';
import { useAuthStore } from '@/stores/authStore';

function DashboardRoleGuard({ allowedRole }) {
  const role = useAuthStore((state) => state.user?.role);
  return role === allowedRole ? <Outlet /> : <Navigate to={routes.dashboard} replace />;
}

export default function AppRouter() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash, key]);

  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path={routes.login} element={<AuthPage mode="login" />} />
        <Route path={routes.register} element={<AuthPage mode="register" />} />
      </Route>
      <Route element={<DashboardLayout />}>
        <Route path={routes.dashboard} element={<DashboardPage />} />
        <Route path={dashboardSectionLink('my-profile')} element={<DashboardRoleGuard allowedRole="STAFF" />}>
          <Route index element={<StaffProfilePage />} />
        </Route>
        <Route path={dashboardSectionLink('services')} element={<DashboardRoleGuard allowedRole="ADMIN" />}>
          <Route index element={<AdminServicesPage />} />
          <Route path=":serviceId" element={<AdminServiceDetailsPage />} />
        </Route>
        <Route element={<DashboardRoleGuard allowedRole="ADMIN" />}>
          <Route path={dashboardSectionLink('customers')} element={<AdminUsersPage key="customers" role="CUSTOMER" />} />
          <Route path={dashboardSectionLink('members')} element={<AdminUsersPage key="members" role="STAFF" />} />
          <Route path={`${dashboardSectionLink('members')}/new`} element={<AdminCreateStaffPage />} />
        </Route>
        <Route path={routes.dashboardSection} element={<DashboardSectionPage />} />
      </Route>
      <Route element={<PortfolioLayout />}>
        <Route path={routes.home} element={<HomePage />} />
        <Route path={routes.services} element={<ServicesPage />} />
        <Route path={routes.service} element={<ServiceDetailPage />} />
        <Route path={routes.projects} element={<ProjectsPage />} />
        <Route path={routes.team} element={<TeamPage />} />
        <Route path={routes.member} element={<MemberPage />} />
        <Route path={routes.profile} element={<ProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
