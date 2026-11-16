import { Navigate, useLocation } from 'react-router-dom';
import ShopSpinner from './ShopSpinner';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';

function RequireAuth({ children }) {
  const { user, checking } = useAuth();
  const { t } = useI18n();
  const location = useLocation();

  if (checking) {
    return <ShopSpinner label={t('loading')} />;
  }

  if (!user) {
    return <Navigate to="/connexion" state={{ from: location.pathname }} replace />;
  }

  return children;
}

export default RequireAuth;
