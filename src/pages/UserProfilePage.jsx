import { useState, useEffect } from 'react';
import { MapPin, Twitter, Github, Linkedin, Globe,ArrowRight , Edit, BarChart3 ,Users, Package } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { fetchUserByUsername, toggleFollow, checkFollowing } from '../api/users';
import { fetchUserProducts } from '../api/products';
import ProductCard from '../components/ProductCard';
import StatusBadge from '../components/StatusBadge';

const UserProfilePage = ({ 
  username,
  onEditProfile,
  onProductClick,
  onNavigate
}) => {
  const { user: currentUser, profile: currentProfile } = useAuth();
  
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('products');

  const isOwnProfile = currentProfile && user && currentProfile.id === user.id;

  // FIXED: Proper useEffect with memoized functions
  useEffect(() => {
    const loadData = async () => {
      if (username) {
        await loadUserProfile();
      } else if (currentProfile) {
        await loadCurrentUserProfile();
      }
    };

    loadData();
  }, [username, currentProfile?.id]); // Only re-run when username or currentProfile.id changes

  const loadUserProfile = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data: userData, error: userError } = await fetchUserByUsername(username);
      if (userError) throw userError;

      setUser(userData);

      const { data: productsData, error: productsError } = await fetchUserProducts(userData.id);
      if (productsError) throw productsError;

      setProducts(productsData || []);

      if (currentUser && userData.id !== currentUser.id) {
        const { isFollowing: followStatus } = await checkFollowing(currentUser.id, userData.id);
        setIsFollowing(followStatus);
      }
    } catch (err) {
      console.error('Error loading profile:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadCurrentUserProfile = async () => {
    setLoading(true);

    try {
      setUser({
        id: currentProfile.id,
        name: currentProfile.name,
        username: currentProfile.username,
        city: currentProfile.city,
        bio: currentProfile.bio,
        lookingFor: [
          ...(currentProfile.looking_for_job ? ['job'] : []),
          ...(currentProfile.looking_for_collab ? ['collab'] : [])
        ],
        twitter: currentProfile.twitter,
        github: currentProfile.github,
        linkedin: currentProfile.linkedin,
        website: currentProfile.website,
        productsCount: currentProfile.products_count,
        followersCount: currentProfile.followers_count,
        followingCount: currentProfile.following_count
      });

      const { data: productsData } = await fetchUserProducts(currentProfile.id);
      setProducts(productsData || []);
    } catch (err) {
      console.error('Error loading own profile:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!currentProfile) {
      alert('Please complete your profile first');
      return;
    }

    if (!currentUser) {
      alert('Please sign in to follow');
      return;
    }

    const previousFollowing = isFollowing;
    const previousCount = user.followersCount;

    setIsFollowing(!isFollowing);
    setUser(prev => ({
      ...prev,
      followersCount: isFollowing ? prev.followersCount - 1 : prev.followersCount + 1
    }));

    try {
      const { error } = await toggleFollow(currentUser.id, user.id);
      
      if (error) throw error;

      const { data: updatedUser } = await fetchUserByUsername(username);
      if (updatedUser) {
        setUser(prev => ({
          ...prev,
          followersCount: updatedUser.followers_count,
          followingCount: updatedUser.following_count
        }));
      }
    } catch (err) {
      console.error('Error toggling follow:', err);
      
      setIsFollowing(previousFollowing);
      setUser(prev => ({
        ...prev,
        followersCount: previousCount
      }));
      
      alert('Failed to update follow status');
    }
  };

  if (!currentProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">
          Please complete your profile to continue.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error: {error || 'User not found'}</p>
          <button 
            onClick={() => onNavigate('home')}
            className="px-4 py-2 bg-orange-500 text-white rounded"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="h-32 bg-gradient-to-r from-orange-400 to-red-500"></div>

      <div className="max-w-5xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 -mt-16 mb-6">
          <div className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              
              <div className="flex-shrink-0 -mt-20 md:-mt-16">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white text-4xl font-bold shadow-lg border-4 border-white">
                  {user.name.charAt(0)}
                </div>
              </div>

              <div className="flex-1">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">
                      {user.name}
                    </h1>
                    <p className="text-gray-600">@{user.username}</p>
                  </div>

                  <div className="flex gap-2">
                    {isOwnProfile ? (
                      <button 
                        onClick={onEditProfile}
                        className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                        Edit Profile
                      </button>
                    ) : (
                      <button
                        onClick={handleFollow}
                        className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                          isFollowing
                            ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            : 'bg-orange-500 text-white hover:bg-orange-600'
                        }`}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 mb-4">
                  {user.city && (
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <MapPin className="w-4 h-4" />
                      {user.city}
                    </div>
                  )}

                  {user.lookingFor && user.lookingFor.length > 0 && (
                    <>
                      {user.lookingFor.includes('job') && (
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                          💼 Looking for Job
                        </span>
                      )}
                      {user.lookingFor.includes('collab') && (
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                          🤝 Open to Collaborate
                        </span>
                      )}
                    </>
                  )}
                </div>

                {user.bio && (
                  <p className="text-gray-700 mb-4 leading-relaxed">
                    {user.bio}
                  </p>
                )}

                <div className="flex items-center gap-6 text-sm border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-1">
                    <Package className="w-4 h-4 text-gray-400" />
                    <span className="font-semibold text-gray-900">{user.productsCount || 0}</span>
                    <span className="text-gray-600">Products</span>
                  </div>
                  
                  {isOwnProfile ? (
                    <>
                      <button
                        onClick={() => onNavigate('followers')}
                        className="flex items-center gap-1 hover:text-orange-600 transition-colors"
                      >
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="font-semibold text-gray-900">{user.followersCount || 0}</span>
                        <span className="text-gray-600">Followers</span>
                      </button>
                      
                      <button
                        onClick={() => onNavigate('following')}
                        className="flex items-center gap-1 hover:text-orange-600 transition-colors"
                      >
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="font-semibold text-gray-900">{user.followingCount || 0}</span>
                        <span className="text-gray-600">Following</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="font-semibold text-gray-900">{user.followersCount || 0}</span>
                        <span className="text-gray-600">Followers</span>
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="font-semibold text-gray-900">{user.followingCount || 0}</span>
                        <span className="text-gray-600">Following</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {(user.twitter || user.github || user.linkedin || user.website) && (
              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
                {user.website && (
                  <a 
                    href={user.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-orange-600 transition-colors"
                  >
                    <Globe className="w-4 h-4" />
                    <span>Website</span>
                  </a>
                )}
                {user.twitter && (
                  <a 
                    href={user.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-500 transition-colors"
                  >
                    <Twitter className="w-4 h-4" />
                    <span>Twitter</span>
                  </a>
                )}
                {user.github && (
                  <a 
                    href={user.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>
                )}
                {user.linkedin && (
                  <a 
                    href={user.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-700 transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

 {/* Products Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <div className="flex gap-8 px-6">
              <button
                onClick={() => setActiveTab('products')}
                className={`py-4 border-b-2 font-medium transition-colors ${
                  activeTab === 'products'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Products ({products.length})
              </button>
              <button
                onClick={() => setActiveTab('about')}
                className={`py-4 border-b-2 font-medium transition-colors ${
                  activeTab === 'about'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                About
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'products' && (
  <div className="space-y-4"> 
    {products && products.length > 0 ? (
      <div className="divide-y divide-gray-100 border-t border-gray-100 -mx-6">
        {products.map((product) => (
          <div 
            key={product.id} 
            className="px-6 py-6 hover:bg-gray-50/50 transition-colors"
          >
            <div className="flex items-start gap-6">
              {/* 1. Product Icon/Logo */}
             {product.image && (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-16 h-16 rounded border object-cover flex-shrink-0"
                            />
                          )}

              {/* 2. Product Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 mb-1">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 leading-tight">
                      {product.name}
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-1 mt-0.5">
                      {product.tagline}
                    </p>
                  </div>
                  
                  {/* Status Badge (only for owner) */}
                  {isOwnProfile && product.status && (
                    <StatusBadge status={product.status} />
                  )}
                </div>

                {/* 3. Action Buttons */}
                <div className="flex items-center gap-3 mt-4">
                  {isOwnProfile ? (
                    <>
                      {/* View Stats Button */}
                      <button
                        onClick={() => onNavigate('product-manage', product.id)}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:border-orange-500 hover:text-orange-600 transition-all text-xs font-black uppercase tracking-widest shadow-sm"
                      >
                        <BarChart3 className="w-3.5 h-3.5" />
                        Stats
                      </button>

                      {/* Edit Button (Coming Soon) */}
                      <button
                        disabled
                        className="flex items-center gap-2 px-4 py-2 border border-gray-100 text-gray-300 rounded-xl cursor-not-allowed text-xs font-black uppercase tracking-widest"
                        title="Coming soon"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Edit
                      </button>
                    </>
                  ) : (
                    /* Non-owner: Click to view detail */
                    product.status === 'approved' && (
                      <button
                        onClick={() => onProductClick(product)}
                        className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-orange-600 hover:text-black transition-colors"
                      >
                        View Details <ArrowRight className="w-3 h-3" />
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    ) : (
                  <div className="text-center py-16 bg-gray-50/50 rounded-[32px] border-2 border-dashed border-gray-100">
        <Package className="w-12 h-12 text-gray-200 mx-auto mb-4" />
        <p className="text-gray-400 font-bold uppercase text-xs tracking-widest">No products launched yet</p>
        {isOwnProfile && (
          <button
            onClick={() => onNavigate('submit')}
            className="mt-6 px-6 py-3 bg-black text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-orange-600 transition-all shadow-lg shadow-gray-200"
          >
            Submit First Product
          </button>
        )}
      </div>
    )}
  </div>
)}

            {activeTab === 'about' && (
              <div className="prose max-w-none">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">About {user.name.split(' ')[0]}</h3>
                {user.bio ? (
                  <p className="text-gray-700 leading-relaxed">{user.bio}</p>
                ) : (
                  <p className="text-gray-500 italic">No bio added yet</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfilePage;