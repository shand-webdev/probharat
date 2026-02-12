import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { fetchFollowers } from '../api/users';
import { MapPin } from 'lucide-react';

const FollowersPage = ({ userId, onNavigate, onUserClick }) => {
  const { user: currentUser, profile: currentProfile } = useAuth();
  const [followers, setFollowers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');

  // Determine whose followers to show
  const targetUserId = userId || currentUser?.id;
  const isOwnFollowers = !userId || (currentProfile && userId === currentProfile.id);

  useEffect(() => {
    if (targetUserId) {
      loadFollowers();
    }
  }, [targetUserId]);

  const loadFollowers = async () => {
    setLoading(true);

    try {
      const { data, error } = await fetchFollowers(targetUserId);
      
      if (error) throw error;

      setFollowers(data || []);
      
      // Set user name for display
      if (isOwnFollowers && currentProfile) {
        setUserName(currentProfile.name);
      }
    } catch (error) {
      console.error('Error loading followers:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser && !userId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Please sign in to see followers</p>
          <button
            onClick={() => onNavigate('login')}
            className="px-4 py-2 bg-orange-500 text-white rounded"
          >
            Sign In
          </button>
        </div>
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
        {/* Header */}
        <div className="mb-8">
          <button
  onClick={() => onNavigate('profile')}
            className="text-sm text-gray-600 hover:text-gray-900 mb-4"
          >
            ← Back to Profile
          </button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {isOwnFollowers ? 'Your Followers' : `${userName}'s Followers`}
          </h1>
          <p className="text-gray-600">
            {followers.length} {followers.length === 1 ? 'person' : 'people'} following {isOwnFollowers ? 'you' : 'them'}
          </p>
        </div>

        {/* Followers List */}
        {followers.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-500 mb-2">
              {isOwnFollowers ? "You don't have any followers yet" : "No followers yet"}
            </p>
            <p className="text-sm text-gray-400">
              {isOwnFollowers ? 'Submit great products to grow your following!' : ''}
            </p>
            {isOwnFollowers && (
              <button
                onClick={() => onNavigate('submit')}
                className="mt-4 px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
              >
                Submit Product
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {followers.map((follower) => (
              <button
                key={follower.id}
                onClick={() => onUserClick(follower)}
                className="w-full flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-colors text-left"
              >
                {/* Avatar */}
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                  {follower.name.charAt(0)}
                </div>

                {/* User Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {follower.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">@{follower.username}</p>
                  {follower.city && (
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <MapPin className="w-3 h-3" />
                      {follower.city}
                    </div>
                  )}
                </div>

                {/* View Profile Button */}
                <div className="flex-shrink-0">
                  <span className="text-sm text-orange-600 font-medium">
                    View Profile →
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FollowersPage;