import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { fetchFollowing } from '../api/users';
import { MapPin } from 'lucide-react';

const FollowingPage = ({ onNavigate, onUserClick }) => {
  const { user, profile } = useAuth();
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadFollowing();
    }
  }, [user]);

  const loadFollowing = async () => {
    setLoading(true);
    try {
      const { data, error } = await fetchFollowing(user.id);
      if (error) throw error;
      setFollowing(data || []);
    } catch (err) {
      console.error('Error loading following:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Please sign in</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 py-8">

        <button
          onClick={() => onNavigate('profile')}
          className="text-sm text-gray-600 mb-6"
        >
          ← Back to Profile
        </button>

        <h1 className="text-3xl font-bold mb-2">Following</h1>
        <p className="text-gray-600 mb-6">
          People you follow
        </p>

        {following.length === 0 ? (
          <p className="text-gray-500">You are not following anyone yet</p>
        ) : (
          <div className="space-y-3">
            {following.map(f => (
              <button
                key={f.id}
                onClick={() => onUserClick(f)}
                className="w-full flex items-center gap-4 p-4 border rounded-lg hover:bg-gray-50 text-left"
              >
                <div className="w-12 h-12 rounded-full bg-orange-500 text-white flex items-center justify-center">
                  {f.name?.charAt(0)}
                </div>

                <div className="flex-1">
                  <p className="font-medium">{f.name}</p>
                  <p className="text-sm text-gray-500">@{f.username}</p>
                  {f.city && (
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <MapPin className="w-3 h-3" />
                      {f.city}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FollowingPage;
