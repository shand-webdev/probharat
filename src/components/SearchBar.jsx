import { useEffect, useState } from 'react';
import { searchAll } from '../api/search';
import SearchDropdown from './SearchDropdown';

const SearchBar = ({ onNavigate }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ products: [], users: [] });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!query) {
      setResults({ products: [], users: [] });
      setOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      const res = await searchAll(query);
      setResults(res);
      setOpen(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="relative z-50">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search products or makers..."
        className="w-full px-4 py-2 border rounded"
      />

      {open && (
        <SearchDropdown
          query={query}
          results={results}
          onNavigate={onNavigate}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
};

export default SearchBar;
