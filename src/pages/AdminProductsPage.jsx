import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Package, Check, X, MessageCircle } from 'lucide-react';

const AdminProductsPage = ({ onNavigate }) => {
  const { user, profile } = useAuth();
  const [pendingProducts, setPendingProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState(null); // { type: 'reject'|'changes', productId }
  const [feedback, setFeedback] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (user && profile?.role === 'admin') {
      loadPendingProducts();
    }
  }, [user, profile]);

  const loadPendingProducts = async () => {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          profiles:user_id (
            name,
            username,
            city
          )
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setPendingProducts(data || []);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const approveProduct = async (productId) => {
    if (!confirm('Approve this product?')) return;

    setProcessing(true);

    try {
      const { error } = await supabase
        .from('products')
        .update({ 
          status: 'approved',
          approved_at: new Date().toISOString()
        })
        .eq('id', productId);

      if (error) throw error;

      alert('Product approved! ✅');
      loadPendingProducts();
    } catch (error) {
      console.error('Error approving product:', error);
      alert('Failed to approve product');
    } finally {
      setProcessing(false);
    }
  };

  const rejectProduct = async () => {
    if (!feedback.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    setProcessing(true);

    try {
      const { error } = await supabase
        .from('products')
        .update({ 
          status: 'rejected',
          admin_feedback: feedback
        })
        .eq('id', actionModal.productId);

      if (error) throw error;

      alert('Product rejected');
      setActionModal(null);
      setFeedback('');
      loadPendingProducts();
    } catch (error) {
      console.error('Error rejecting product:', error);
      alert('Failed to reject product');
    } finally {
      setProcessing(false);
    }
  };

  const requestChanges = async () => {
    if (!feedback.trim()) {
      alert('Please provide feedback on what needs to change');
      return;
    }

    setProcessing(true);

    try {
      const { error } = await supabase
        .from('products')
        .update({ 
          status: 'changes_requested',
          admin_feedback: feedback
        })
        .eq('id', actionModal.productId);

      if (error) throw error;

      alert('Feedback sent to user');
      setActionModal(null);
      setFeedback('');
      loadPendingProducts();
    } catch (error) {
      console.error('Error requesting changes:', error);
      alert('Failed to request changes');
    } finally {
      setProcessing(false);
    }
  };

  if (!user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Please sign in</p>
        </div>
      </div>
    );
  }

  if (profile.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Access Denied - Admin Only</p>
          <button
            onClick={() => onNavigate('home')}
            className="px-4 py-2 bg-gray-500 text-white rounded"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Product Approvals</h1>
            <p className="text-gray-600 mt-1">{pendingProducts.length} pending products</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => onNavigate('admin-news')}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-100"
            >
              Manage News
            </button>
            <button
              onClick={() => onNavigate('home')}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
            >
              ← Back to Home
            </button>
          </div>
        </div>

        {/* Pending Products */}
        {loading ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading products...</p>
          </div>
        ) : pendingProducts.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No pending products! 🎉</p>
            <p className="text-gray-400 text-sm mt-2">All products have been reviewed</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex gap-6">
                  {/* Thumbnail */}
                  <div className="flex-shrink-0">
                    <img
                      src={product.thumbnail_url}
                      alt={product.name}
                      className="w-32 h-32 object-cover rounded border border-gray-200"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">
                          {product.name}
                        </h3>
                        <p className="text-gray-600">{product.tagline}</p>
                      </div>
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-full">
                        Pending
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                      <div>
                        <span className="text-gray-500">Type:</span>
                        <span className="ml-2 font-medium text-gray-900 capitalize">{product.type}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Category:</span>
                        <span className="ml-2 font-medium text-gray-900">{product.category}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Maker:</span>
                        <span className="ml-2 font-medium text-gray-900">
                          {product.profiles.name} (@{product.profiles.username})
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">City:</span>
                        <span className="ml-2 font-medium text-gray-900">{product.city}</span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Problem Solved:</span> {product.problem_solved}
                      </p>
                    </div>

                    {product.tech_stack && product.tech_stack.length > 0 && (
                      <div className="mb-4">
                        <span className="text-sm font-medium text-gray-700">Tech Stack: </span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {product.tech_stack.map((tech, idx) => (
                            <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="text-sm text-gray-500 mb-4">
                      <a 
                        href={product.website_link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        🔗 {product.website_link}
                      </a>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <button
                        onClick={() => approveProduct(product.id)}
                        disabled={processing}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium disabled:opacity-50"
                      >
                        <Check className="w-4 h-4" />
                        Approve
                      </button>
                      
                      <button
                        onClick={() => setActionModal({ type: 'changes', productId: product.id })}
                        disabled={processing}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium disabled:opacity-50"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Request Changes
                      </button>
                      
                      <button
                        onClick={() => setActionModal({ type: 'reject', productId: product.id })}
                        disabled={processing}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 font-medium disabled:opacity-50"
                      >
                        <X className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {actionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              {actionModal.type === 'reject' ? 'Reject Product' : 'Request Changes'}
            </h3>
            
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder={actionModal.type === 'reject' 
                ? 'Explain why this product is being rejected...'
                : 'What changes need to be made?'
              }
              rows="4"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500 mb-4"
            />

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setActionModal(null);
                  setFeedback('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={actionModal.type === 'reject' ? rejectProduct : requestChanges}
                disabled={processing}
                className={`flex-1 px-4 py-2 text-white rounded-lg font-medium disabled:opacity-50 ${
                  actionModal.type === 'reject' 
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'bg-blue-500 hover:bg-blue-600'
                }`}
              >
                {processing ? 'Sending...' : 'Send'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
