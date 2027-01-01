import { CalendarDays, Camera, ChartColumn, ChartNoAxesCombined, ContactRound, FolderOpen, Settings, UserRoundPen, UsersRound } from 'lucide-react';

export const dashboardItems = [
  { id: 'my-profile', icon: UserRoundPen },
  { id: 'revenue', icon: ChartNoAxesCombined },
  { id: 'members', icon: UsersRound },
  { id: 'customers', icon: ContactRound },
  { id: 'bookings', icon: CalendarDays },
  { id: 'services', icon: Camera },
  { id: 'projects', icon: FolderOpen },
  { id: 'reports', icon: ChartColumn },
  { id: 'settings', icon: Settings },
];

export function canAccessDashboard(role) {
  return role === 'ADMIN' || role === 'STAFF';
}
