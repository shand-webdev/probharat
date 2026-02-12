import { useEffect, useState } from 'react';
import { searchAll } from '../api/search';
import { Package, Users, Search, ChevronRight, MapPin } from 'lucide-react';

const SearchResultsPage = ({ query, onNavigate }) => {
  const [results, setResults] = useState({ products: [], users: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    searchAll(query, 20).then((res) => {
      setResults(res);
      setLoading(false);
    });
  }, [query]);

  if (loading) {
    return (
      <div className="flex flex-col items-center pt-32 min-h-screen bg-white">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-400 font-medium tracking-wide">Searching the ecosystem...</p>
      </div>
    );
  }

  return (
    /* h-screen + overflow-hidden prevents the whole page from scrolling, 
       allowing just the result columns to scroll independently */
    <div className="flex flex-col h-screen bg-white">
      
      {/* HEADER: Massive top padding to push away from Nav */}
      <div className="max-w-7xl mx-auto w-full px-6 pt-16 pb-12">
        <div className="flex items-center gap-2 text-orange-500 mb-4">
          <Search className="w-5 h-5" />
          <span className="text-sm font-bold uppercase tracking-[0.2em]">Discovery</span>
        </div>
        <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight">
          Results for <span className="text-orange-600">“{query}”</span>
        </h1>
      </div>

      {/* MAIN CONTENT AREA: Independent Scrolling */}
      <div className="flex-1 overflow-hidden">
        <div className="max-w-7xl mx-auto w-full h-full px-6 flex flex-col lg:flex-row gap-16">
          
          {/* LEFT: PRODUCTS (Primary) */}
          <div className="flex-1 flex flex-col min-w-0 pb-10">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <Package className="w-6 h-6 text-gray-400" />
                Products
                <span className="ml-2 text-sm font-medium text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
                  {results.products.length}
                </span>
              </h2>
            </div>

            {/* Independent Scroll Container for Products */}
            <div className="flex-1 overflow-y-auto pr-4 space-y-6 scrollbar-hide">
              {results.products.length > 0 ? (
                results.products.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => onNavigate('product', p)}
                    className="group bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-orange-100 transition-all duration-300 cursor-pointer flex items-center gap-6"
                  >
                    <div className="w-20 h-20 bg-orange-50 rounded-2xl border border-orange-100 overflow-hidden flex-shrink-0 flex items-center justify-center text-orange-600 text-2xl font-bold">
                      {p.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors mb-1">
                        {p.name}
                      </h3>
                      <p className="text-gray-500 leading-relaxed line-clamp-2">{p.tagline}</p>
                    </div>
                    <ChevronRight className="w-6 h-6 text-gray-300 group-hover:text-orange-500 group-hover:translate-x-2 transition-all" />
                  </div>
                ))
              ) : (
                <div className="py-20 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                  <p className="text-gray-400">No products found matching your search.</p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: BUILDERS (Secondary) */}
          <div className="w-full lg:w-[400px] flex flex-col pb-10">
            <div className="flex items-center mb-8">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-900">
                <Users className="w-6 h-6 text-gray-400" />
                Builders
              </h2>
            </div>

            {/* Independent Scroll Container for Builders */}
            <div className="flex-1 overflow-y-auto bg-gray-50 rounded-[40px] p-8 space-y-6 scrollbar-hide">
              {results.users.length > 0 ? (
                results.users.map((u) => (
                  <div
                    key={u.id}
                    onClick={() => onNavigate('profile', u.username)}
                    className="flex items-center gap-4 cursor-pointer group p-2 rounded-2xl hover:bg-white hover:shadow-sm transition-all"
                  >
                    <div className="w-14 h-14 rounded-full border-4 border-white shadow-md overflow-hidden bg-orange-100 flex-shrink-0">
                      <img 
                        src={`https://ui-avatars.com/api/?name=${u.name}&background=random`} 
                        alt="" 
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-gray-900 group-hover:text-orange-600 transition-colors truncate">
                        {u.name}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-gray-400 font-medium">
                        <MapPin className="w-3 h-3" />
                        {u.city || 'Builder'}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-400 py-10 italic">Quiet on the builder front...</p>
              )}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default SearchResultsPage;