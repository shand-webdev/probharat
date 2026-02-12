import { useEffect, useState } from 'react';

import { useAuth } from '../contexts/AuthContext';
import Router from './Router';
import Header from '../components/Header';
import Footer from '../components/Footer';

import ProductManageDashboard from '../pages/ProductManageDashboard';
import SearchResultsPage from '../pages/SearchResultsPage';
import EditProfilePage from '../pages/EditProfilePage';
import FollowersPage from '../pages/FollowersPage';
import ProfileSetupPage from '../pages/ProfileSetupPage';
import NotificationsPage from '../pages/NotificationsPage';

import AdminProductsPage from '../pages/AdminProductsPage';
import AdminNewsPage from '../pages/AdminNewsPage';
import FollowingPage from '../pages/FollowingPage';

import HomePage from '../pages/HomePage';
import ProductDetailPage from '../pages/ProductDetailPage';
import NewsPage from '../pages/NewsPage';
import NewsDetailPage from '../pages/NewsDetailPage';
import UserProfilePage from '../pages/UserProfilePage';
import ProductSubmitPage from '../pages/ProductSubmitPage';
import LoginPage from '../pages/LoginPage';
import SignupPage from '../pages/SignupPage';

import * as newsApi from '../api/news';
import * as productApi from '../api/products';

const App = () => {
const { user, profile, loading: authLoading, needsProfileSetup } = useAuth();
  // ---------------------------------------------------------------------------
  // Global data state
  // ---------------------------------------------------------------------------
  const [products, setProducts] = useState([]);
  const [newsData, setNewsData] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  // ---------------------------------------------------------------------------
  // Fetch initial data (products + news)
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const loadInitialData = async () => {
      setDataLoading(true);

      const [{ data: productsData }, { data: news }] = await Promise.all([
        productApi.fetchProducts(), // must exist in ../api/products
        newsApi.fetchNews()
      ]);

      setProducts(productsData || []);
      setNewsData(news || []);

      setDataLoading(false);
    };

    loadInitialData();
  }, []);

  // ---------------------------------------------------------------------------
  // Global loading state (auth OR data)
  // ---------------------------------------------------------------------------
  if (authLoading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }


  // CRITICAL: If user logged in but needs profile setup (Google OAuth)
  if (user && needsProfileSetup) {
    return <ProfileSetupPage onComplete={() => window.location.reload()} />;
  }


  // ---------------------------------------------------------------------------
  // App rendering
  // ---------------------------------------------------------------------------
  return (
    <Router>
      
      {({ currentPage, navigate, goBack, productManageId, selectedProduct, navigationHistory , selectedNews, selectedUser, searchQuery }) => (
        <div className="min-h-screen bg-white flex flex-col">
          
          {/* Header */}
          {currentPage !== 'login' && currentPage !== 'signup' && (
            <Header onNavigate={navigate} />
          )}

          {/* Pages */}
          <main className="flex-1">
            {/* Login */}
            {currentPage === 'login' && (
              <LoginPage
                onNavigate={navigate}
                onSignupClick={() => navigate('signup')}
              />
            )}

            {/* Signup */}
            {currentPage === 'signup' && (
              <SignupPage
                onNavigate={navigate}
                onLoginClick={() => navigate('login')}
              />
            )}

           


            {/* Home */}
            {currentPage === 'home' && (
              <HomePage
                products={products}
                news={newsData}
                onNavigate={navigate}
                onProductClick={(product) => navigate('product', product)}
onNewsClick={(newsId) => navigate('news-detail', newsId)}
                onViewAllNews={() => navigate('news')}
              />
            )}

            {/* Product Detail */}
            {currentPage === 'product' && (
              <ProductDetailPage
                product={selectedProduct}
                onBack={() => navigate('home')}
              />
            )}

            {/* News List */}
            {currentPage === 'news' && (
              <NewsPage
                news={newsData}
onNewsClick={(newsId) => navigate('news-detail', newsId)}
              />
            )}

            {/* News Detail */}
            {currentPage === 'news-detail' && (
  <NewsDetailPage
    news={newsData.find(n => n.id === selectedNews)}
    allNews={newsData}
    onBack={() => navigate('news')}
    onNewsClick={(id) => navigate('news-detail', id)}
  />
)}

           
 {/* User Profile */}
            {currentPage === 'profile' && (
              <UserProfilePage
                username={selectedUser}
                onNavigate={navigate}
                onEditProfile={() => navigate('edit-profile')}
                onProductClick={(product) => navigate('product', product)}
              />
            )}

          

            {/* Submit Product (Protected) */}
            {currentPage === 'submit' && (
              user ? (
                <ProductSubmitPage
                  onBack={() => navigate('home')}
                  onSubmit={async (formData) => {
                   await productApi.submitProduct(formData, user.id);
                    alert('Product submitted for review!');
                    navigate('home');
                  }}
                />
              ) : (
                <LoginPage
                  onNavigate={navigate}
                  onSignupClick={() => navigate('signup')}
                />
              )
            )}
          </main>

         {currentPage === 'edit-profile' && (
  <EditProfilePage
    onNavigate={navigate}
    onBack={() => navigate('profile')}
  />
)}

{currentPage === 'product-manage' && (
  <ProductManageDashboard
    productId={productManageId}
    onNavigate={navigate}
    onBack={goBack}
    fromPage={navigationHistory[navigationHistory.length - 1] || 'home'}
  />
)}

{currentPage === 'notifications' && (
  <NotificationsPage onNavigate={navigate} />
)}

{currentPage === 'followers' && (
  <FollowersPage
    userId={selectedUser?.id}
    onNavigate={navigate}
    onUserClick={(user) => navigate('profile', user)}
  />
)}

{/*search bar*/}
{currentPage === 'search' && (
  <SearchResultsPage
    query={searchQuery}
    onNavigate={navigate}
  />
)}


        {/* Admin Products */}
{currentPage === 'admin-products' && (
  authLoading ? (
    <div className="p-8 text-center">Checking permissions…</div>
  ) : user && profile?.role === 'admin' ? (
    <AdminProductsPage onNavigate={navigate} />
  ) : (
    <div className="p-8 text-center">
      <h2 className="text-xl font-bold text-red-600">
        Access Denied – Admin Only
      </h2>
      <button
        onClick={() => navigate('home')}
        className="mt-4 text-orange-600 underline"
      >
        Go Home
      </button>
    </div>
  )
)}


{currentPage === 'admin-news' && (
  authLoading ? (
    <div className="p-8 text-center">Checking permissions…</div>
  ) : user && profile?.role === 'admin' ? (
    <AdminNewsPage onNavigate={navigate} />
  ) : (
    <AccessDenied />
  )
)}


{/* Following Page */}

{currentPage === 'following' && (
  <FollowingPage 
  userId={selectedUser?.userId}
    onNavigate={navigate}
    onUserClick={(user) => navigate('profile', user.username)}
  />
)}

          {/* Footer */}
          {currentPage !== 'login' && currentPage !== 'signup' && <Footer />}
        </div>
      )
      
      
      
      }
    </Router>
  );
};

export default App;
