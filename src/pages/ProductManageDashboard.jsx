import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { 
  ArrowLeft, Edit, Trash2, TrendingUp, Eye, MousePointerClick, 
  ChevronUp, Activity, ExternalLink, AlertCircle 
} from 'lucide-react';

const ProductManageDashboard = ({ productId, onNavigate, onBack, fromPage }) => {
  const { user, profile } = useAuth();
  const [product, setProduct] = useState(null);
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (productId && user) {
      loadProductData();
    }
  }, [productId, user]);

  const loadProductData = async () => {
    setLoading(true);

    try {
      // Fetch product
      const { data: productData, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        
        .single();

        


      if (productError) throw productError;

      // Check access: Owner OR Admin
    const isOwner = productData.user_id === user.id;
    const isAdmin = profile?.role === 'admin';

    if (!isOwner && !isAdmin) {
      throw new Error('You do not have permission to view this product');
    }


      setProduct(productData);

      // Fetch stats
      const stats = {
        upvotes: productData.upvotes_count || 0,
        views: productData.views_count || 0,
        clicks: productData.clicks_count || 0,
        comments: 0 // TODO: When comments implemented
      };

      setStats(stats);

      // Fetch recent activity
      const { data: activityData } = await supabase
        .from('product_activity')
        .select(`
          *,
          profiles:user_id (name, username)
        `)
        .eq('product_id', productId)
        .order('created_at', { ascending: false })
        .limit(10);

      setActivity(activityData || []);

    } catch (err) {
      console.error('Error loading product:', err);
      alert('Failed to load product or you don\'t have access');
      onBack();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${product.name}"?\n\nThis action cannot be undone.`)) {
      return;
    }

    if (!confirm('Last chance! This will permanently delete all product data, stats, and history.')) {
      return;
    }

    setDeleting(true);

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)
        .eq('user_id', user.id);

      if (error) throw error;

      alert('✅ Product deleted successfully');
      onNavigate('profile', profile?.username);
    } catch (err) {
      console.error('Error deleting product:', err);
      alert('❌ Failed to delete product');
    } finally {
      setDeleting(false);
    }
  };

  const getBackButtonText = () => {
    switch (fromPage) {
      case 'notifications': return 'Back to Notifications';
      case 'profile': return 'Back to Profile';
      default: return 'Back to Home';
    }
  };

  const handleBackClick = () => {
    switch (fromPage) {
      case 'notifications':
        onNavigate('notifications');
        break;
      case 'profile':
        onNavigate('profile', profile?.username);
        break;
      default:
        onNavigate('home');
        break;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-900 font-semibold mb-2">Access Denied</p>
          <p className="text-gray-600 mb-6">Product not found or you don't have permission to view it</p>
          <button 
            onClick={handleBackClick} 
            className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            {getBackButtonText()}
          </button>
        </div>
      </div>
    );
  }

 const getStatusBadge = () => {
  const config = {
    pending: { 
      label: 'UNDER REVIEW', 
      icon: '○',
      color: 'border-yellow-500 text-yellow-700 bg-yellow-50/30',
      description: 'Our curators are currently evaluating your submission.'
    },
    approved: { 
      label: 'LIVE ON PLATFORM', 
      icon: '●',
      color: 'border-green-600 text-green-700 bg-green-50/30',
      description: 'Public visibility is active. Your product is now discoverable.'
    },
    rejected: { 
      label: 'SUBMISSION REJECTED', 
      icon: '✕',
      color: 'border-red-600 text-red-700 bg-red-50/30',
      description: 'This product does not meet our current community guidelines.'
    },
    changes_requested: { 
      label: 'ACTION REQUIRED', 
      icon: '◆',
      color: 'border-blue-600 text-blue-700 bg-blue-50/30',
      description: 'Please review the admin feedback and resubmit for approval.'
    }
  };

  const badge = config[product.status] || config.pending;

  return (
    <div className="flex flex-col gap-2 max-w-xs">
      {/* The Main Badge */}
      <div className={`flex items-center gap-2 px-3 py-1 border-l-4 ${badge.color} transition-all`}>
        <span className="text-[10px] font-black tracking-[0.2em] uppercase">
          {badge.icon} {badge.label}
        </span>
      </div>
      
      {/* The Description */}
      <div className="pl-4">
        <p className="text-[11px] leading-relaxed font-medium text-gray-400 italic border-l border-gray-100 pl-3">
          {badge.description}
        </p>
      </div>
    </div>
  );
};

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Breadcrumb & Back Button */}
        <div className="mb-6">
          <button
            onClick={handleBackClick}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-2 transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            {getBackButtonText()}
          </button>
          
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>{fromPage === 'profile' ? 'Profile' : fromPage === 'notifications' ? 'Notifications' : 'Home'}</span>
            <span>→</span>
            <span className="text-gray-900 font-medium">{product.name} Stats</span>
          </div>
        </div>

        {/* Product Info Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-start gap-6">
            {product.thumbnail_url && (
              <img
                src={product.thumbnail_url}
                alt={product.name}
                className="w-24 h-24 rounded-lg border object-cover flex-shrink-0"
              />
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-3 gap-4">
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    {product.name}
                  </h1>
                  <p className="text-gray-600 mb-3">{product.tagline}</p>
                  {getStatusBadge()}
                </div>

                {product.website_link && (
                  <a
                    href={product.website_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors flex-shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Visit
                  </a>
                )}
              </div>

              {product.admin_feedback && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-900">
                    <span className="font-semibold">💬 Admin Feedback:</span>
                    <br />
                    {product.admin_feedback}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-sm font-medium">Upvotes</span>
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                  <ChevronUp className="w-5 h-5 text-orange-600" />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.upvotes}</p>
              <p className="text-xs text-gray-500 mt-1">Public metric</p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-sm font-medium">Views</span>
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Eye className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.views}</p>
              <p className="text-xs text-gray-500 mt-1">Private to you</p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-sm font-medium">Clicks</span>
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <MousePointerClick className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.clicks}</p>
              <p className="text-xs text-gray-500 mt-1">Website clicks</p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-sm font-medium">Comments</span>
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <Activity className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.comments}</p>
              <p className="text-xs text-gray-500 mt-1">Coming soon</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <div className="flex gap-8 px-6">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 border-b-2 font-medium transition-colors ${
                  activeTab === 'overview'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('edit')}
                className={`py-4 border-b-2 font-medium transition-colors ${
                  activeTab === 'edit'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Edit
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`py-4 border-b-2 font-medium transition-colors ${
                  activeTab === 'settings'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Settings
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>

                {activity.length > 0 ? (
                  <div className="space-y-3">
                    {activity.map((item) => (
                      <div key={item.id} className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
                        <div className="flex-shrink-0 mt-1">
                          {item.type === 'upvote' && (
                            <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                              <ChevronUp className="w-4 h-4 text-orange-600" />
                            </div>
                          )}
                          {item.type === 'status_change' && (
                            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                              <TrendingUp className="w-4 h-4 text-green-600" />
                            </div>
                          )}
                          {item.type === 'edit' && (
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                              <Edit className="w-4 h-4 text-blue-600" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">{item.description}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(item.created_at).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No activity yet</p>
                    <p className="text-sm text-gray-400 mt-1">Activity will appear here as users interact with your product</p>
                  </div>
                )}
              </div>
            )}

            {/* EDIT TAB */}
            {activeTab === 'edit' && (
              <div>
                <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg text-center">
                  <Edit className="w-12 h-12 text-blue-500 mx-auto mb-3" />
                  <p className="text-blue-900 font-semibold mb-2">Edit Feature Coming Soon</p>
                  <p className="text-sm text-blue-700">
                    We're building a complete product editor. For now, contact admin to update your product.
                  </p>
                </div>
              </div>
            )}

            {/* SETTINGS TAB */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Danger Zone</h3>
                  
                  <div className="border-2 border-red-200 rounded-lg p-6 bg-red-50">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h4 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                          <AlertCircle className="w-5 h-5" />
                          Delete This Product
                        </h4>
                        <p className="text-sm text-red-700 mb-3">
                          Permanently delete this product and all associated data including stats, activity history, and comments.
                        </p>
                        <p className="text-sm text-red-600 font-semibold">
                          ⚠️ This action cannot be undone!
                        </p>
                      </div>
                      <button
                        onClick={handleDelete}
                        disabled={deleting}
                        className="flex items-center gap-2 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0 font-medium"
                      >
                        <Trash2 className="w-4 h-4" />
                        {deleting ? 'Deleting...' : 'Delete Product'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductManageDashboard;