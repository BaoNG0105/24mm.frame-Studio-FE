export const routes = {
  home: '/',
  services: '/services',
  service: '/services/:serviceId',
  projects: '/projects',
  team: '/team',
  member: '/team/:memberId',
  profile: '/profile',
  dashboard: '/dashboard',
  dashboardSection: '/dashboard/:section',
  login: '/login',
  register: '/register',
};

export const sectionLink = (section) => ({ pathname: routes.home, hash: `#${section}` });
export const serviceLink = (id) => `${routes.services}/${id}`;
export const memberLink = (id) => `/team/${id}`;
export const dashboardSectionLink = (section) => `${routes.dashboard}/${section}`;
