const SearchDropdown = ({ query, results, onNavigate, onClose }) => {
  const { products, users } = results;

  if (!products.length && !users.length) return null;

  return (
<div className="absolute z-50 top-full mt-2 w-full bg-white border rounded shadow-lg">
      
      {products.length > 0 && (
        <div className="p-3">
          <p className="text-xs font-semibold text-gray-500 mb-2">Products</p>
          {products.map(p => (
            <button
              key={p.id}
              onClick={() => {
                onNavigate('product', p);
                onClose();
              }}
              className="block w-full text-left py-1 hover:bg-gray-50"
            >
              <p className="font-medium">{p.name}</p>
              <p className="text-xs text-gray-500">{p.tagline}</p>
            </button>
          ))}
        </div>
      )}

      {users.length > 0 && (
        <div className="p-3 border-t">
          <p className="text-xs font-semibold text-gray-500 mb-2">Users</p>
          {users.map(u => (
            <button
              key={u.id}
              onClick={() => {
                onNavigate('profile', u.username);
                onClose();
              }}
              className="block w-full text-left py-1 hover:bg-gray-50"
            >
              <p className="font-medium">@{u.username}</p>
              <p className="text-xs text-gray-500">{u.name}</p>
            </button>
          ))}
        </div>
      )}

      <button
        onClick={() => {
          onNavigate('search', query);
          onClose();
        }}
        className="w-full text-center py-2 text-sm text-orange-600 border-t"
      >
        View all results for “{query}”
      </button>
    </div>
  );
};

export default SearchDropdown;
