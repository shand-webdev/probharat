import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import NewsSidebar from '../components/NewsSidebar';
import { fetchProducts } from '../api/products';
import { fetchRecentNews } from '../api/news';
import SearchBar from '../components/SearchBar';



const HomePage = ({ onNavigate, onProductClick, onNewsClick, onViewAllNews }) => {
  const [products, setProducts] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [productsResult, newsResult] = await Promise.all([
        fetchProducts(),
        fetchRecentNews(4)
      ]);

      if (productsResult.error) throw productsResult.error;
      if (newsResult.error) throw newsResult.error;

      setProducts(productsResult.data || []);
      setNews(newsResult.data || []);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
<div className="relative z-0 bg-gradient-to-b from-orange-50 to-white py-12 px-4">
      {/* Hero */}
      <div className="bg-gradient-to-b from-orange-50 to-white py-12 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Discover Indian Products
          </h1>
          <p className="text-lg text-gray-600 mb-6">
            Showcase your work. Get discovered. Built in India.
          </p>
          
          <div className="max-w-xl mx-auto">
  <SearchBar onNavigate={onNavigate} />
</div>

        </div>
      </div>

      {/* Categories */}
{/* Categories with independent horizontal scroll */}
<div className="border-y border-gray-100 bg-white sticky top-[64px] z-30 shadow-sm">
  <div className="max-w-7xl mx-auto px-4">
    <div className="flex gap-4 overflow-x-auto py-4 scrollbar-hide items-center">
      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mr-2">Explore:</span>
      {[
        { name: 'All', emoji: '🏠' },
        { name: 'Govt Tech', emoji: '⚖️' },
        { name: 'AgriTech', emoji: '🚜' },
        { name: 'EdTech', emoji: '📚' },
        { name: 'FinTech', emoji: '💰' },
        { name: 'Regional', emoji: '🌍' },
        { name: 'D2C', emoji: '📦' }
      ].map((cat) => (
        <button 
          key={cat.name}
          className="flex items-center gap-2 whitespace-nowrap px-4 py-2 rounded-xl border border-gray-100 hover:border-orange-500 hover:bg-orange-50 transition-all text-sm font-semibold text-gray-700 hover:text-orange-600"
        >
          <span>{cat.emoji}</span>
          {cat.name}
        </button>
      ))}
    </div>
  </div>
</div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {loading && (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading products...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-600 mb-4">Error: {error}</p>
            <button onClick={loadData} className="px-4 py-2 bg-orange-500 text-white rounded">
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              {products.length > 0 ? (
                products.map((product, idx) => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    rank={idx + 1}
                    onClick={() => onProductClick(product)}
                  />
                ))
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <p className="text-gray-500">No products yet. Be the first to submit!</p>
                </div>
              )}
            </div>
            <div className="lg:col-span-1">
              <div className="sticky top-32">
                <NewsSidebar 
                  news={news}
                  onViewAll={onViewAllNews}
                  onNewsClick={onNewsClick}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;