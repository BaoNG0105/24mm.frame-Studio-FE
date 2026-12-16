import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import studioLogo from '@/assets/logos/logo.png';
import studioLogoDark from '@/assets/logos/logo-dark.png';
import { routes } from '@/constants/routes';

export default function StudioBrand({ onClick }) {
  const { t } = useTranslation();

  return (
    <Link className="studio-brand" to={routes.home} onClick={onClick} aria-label={`24mm.frame Studio — ${t('nav.home')}`}>
      <img className="studio-brand-light" src={studioLogo} width="1920" height="456" alt="" />
      <span
        className="studio-brand-dark"
        style={{ maskImage: `url("${studioLogoDark}")` }}
        aria-hidden="true"
      />
    </Link>
  );
}
