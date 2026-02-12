import { createContext, useContext, useState } from 'react';

const RouterContext = createContext();

// Hook to use navigation anywhere in the app
export const useRouter = () => {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within Router');
  }
  return context;
};

const Router = ({ children }) => {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedNews, setSelectedNews] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [productManageId, setProductManageId] = useState(null);
  
  // Navigation history for smart back buttons
  const [navigationHistory, setNavigationHistory] = useState([]);

  const navigate = (page, data = null) => {
    // 1. Store current page in history for the 'goBack' feature
    if (currentPage !== page) {
      setNavigationHistory(prev => [...prev, currentPage]);
    }

    // 2. Clear previous page-specific data to prevent "ghost" data
    setSelectedProduct(null);
    setSelectedNews(null);
    setSelectedUser(null);
    setProductManageId(null);
    setSearchQuery('');

    // 3. Set new page-specific data
    switch (page) {
      case 'product':
        setSelectedProduct(data);
        break;
      case 'news-detail':
        setSelectedNews(data);
        break;
      case 'profile':
        setSelectedUser(data); // This is the username/ID
        break;
      case 'search':
        setSearchQuery(data);
        break;
      case 'product-manage':
        setProductManageId(data); // This is the Product ID
        break;
      default:
        break;
    }

    // 4. Change the page
    setCurrentPage(page);
    
    // Scroll to top on navigation (UX Polish)
    window.scrollTo(0, 0);
  };

  const goBack = () => {
    if (navigationHistory.length > 0) {
      const previousPage = navigationHistory[navigationHistory.length - 1];
      setNavigationHistory(prev => prev.slice(0, -1));
      // Note: Going back usually doesn't carry 'data' state easily 
      // in simple routers, but it works for basic page toggling.
      setCurrentPage(previousPage);
    } else {
      setCurrentPage('home');
    }
  };

  const value = {
    currentPage,
    navigate,
    goBack,
    selectedProduct,
    selectedNews,
    selectedUser,
    searchQuery,
    productManageId,
    navigationHistory
  };

  return (
    <RouterContext.Provider value={value}>
      {/* We keep the function-as-child pattern from your old code 
         to ensure your App.jsx doesn't break immediately.
      */}
      {typeof children === 'function' ? children(value) : children}
    </RouterContext.Provider>
  );
};

export default Router;