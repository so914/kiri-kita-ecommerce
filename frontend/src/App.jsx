import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import AdminGate from './components/AdminGate';
import ShopSpinner from './components/ShopSpinner';
import RequireAuth from './components/RequireAuth';
import ShopLayout from './components/ShopLayout';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { I18nProvider, useI18n } from './context/I18nContext';
import CartPage from './pages/shop/CartPage';
import CheckoutPage from './pages/shop/CheckoutPage';
import LoginPage from './pages/shop/LoginPage';
import MyOrdersPage from './pages/shop/MyOrdersPage';
import PaymentResultPage from './pages/shop/PaymentResultPage';
import ProductPage from './pages/shop/ProductPage';
import RegisterPage from './pages/shop/RegisterPage';
import ShopHome from './pages/shop/ShopHome';
import VerifyEmailPage from './pages/shop/VerifyEmailPage';
import VerifyLoginPage from './pages/shop/VerifyLoginPage';
import { LegalNoticePage, PrivacyPolicyPage } from './pages/shop/LegalPages';

const AdminApp = lazy(() => import('./AdminApp'));

function NotFound() {
  const { t } = useI18n();

  return (
    <div className="py-12 text-center">
      <p className="heading text-8xl text-line">404</p>
      <h1 className="heading mt-6 text-2xl">{t('notfound.title')}</h1>
      <Link to="/" className="btn mt-8">{t('notfound.back')}</Link>
    </div>
  );
}

function App() {
  return (
    <I18nProvider>
    <AuthProvider>
      <CartProvider>
        <Routes>
          <Route path="/admin/*" element={<AdminGate><Suspense fallback={<ShopSpinner />}><AdminApp /></Suspense></AdminGate>} />
          <Route element={<ShopLayout />}>
            <Route index element={<ShopHome />} />
            <Route path="article/:id" element={<ProductPage />} />
            <Route path="panier" element={<CartPage />} />
            <Route path="commande" element={<RequireAuth><CheckoutPage /></RequireAuth>} />
            <Route path="commandes" element={<RequireAuth><MyOrdersPage /></RequireAuth>} />
            <Route path="paiement/retour" element={<RequireAuth><PaymentResultPage /></RequireAuth>} />
            <Route path="inscription" element={<RegisterPage />} />
            <Route path="verification-email" element={<VerifyEmailPage />} />
            <Route path="connexion" element={<LoginPage />} />
            <Route path="verification-connexion" element={<VerifyLoginPage />} />
            <Route path="mentions-legales" element={<LegalNoticePage />} />
            <Route path="politique-de-confidentialite" element={<PrivacyPolicyPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </CartProvider>
    </AuthProvider>
    </I18nProvider>
  );
}

export default App;
