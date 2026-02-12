import { useState, useEffect } from "react";
import { ChevronUp, Flag, ExternalLink, ArrowLeft, Mail, MessageCircle, Disc } from "lucide-react";
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

const ProductDetailPage = ({ product, onBack }) => {
  const { user } = useAuth();
  const [fullProduct, setFullProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Voting States
  const [upvoted, setUpvoted] = useState(false);
  const [streaked, setStreaked] = useState(false);
  const [upvoteCount, setUpvoteCount] = useState(0);
  const [streakCount, setStreakCount] = useState(0);

  useEffect(() => {
    if (product?.id) {
      fetchFullProduct();
    }
  }, [product?.id, user]);

  const fetchFullProduct = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          profiles:user_id (name, username)
        `)
        .eq('id', product.id)
        .single();

      if (error) throw error;

      setFullProduct(data);
      setUpvoteCount(data.upvotes_count || 0);
      setStreakCount(data.streak_count || 0);

      if (user) {
        checkUserInteractions(data.id);
      }
    } catch (err) {
      console.error('Error fetching product:', err);
      setFullProduct(product); // Fallback to passed prop
    } finally {
      setLoading(false);
    }
  };

  const checkUserInteractions = async (productId) => {
    try {
      const [upvoteRes, streakRes] = await Promise.all([
        supabase.from('upvotes').select('id').eq('user_id', user.id).eq('product_id', productId).maybeSingle(),
        supabase.from('streak_votes').select('id').eq('user_id', user.id).eq('product_id', productId).maybeSingle()
      ]);

      if (upvoteRes.data) setUpvoted(true);
      if (streakRes.data) setStreaked(true);
    } catch (err) {
      console.error('Error checking status:', err);
    }
  };

  const handleUpvote = async () => {
    if (!user) return alert('Please sign in to upvote');
    setActionLoading(true);
    try {
      if (upvoted) {
        await supabase.from('upvotes').delete().eq('user_id', user.id).eq('product_id', fullProduct.id);
        setUpvoted(false);
        setUpvoteCount(prev => prev - 1);
      } else {
        await supabase.from('upvotes').insert({ user_id: user.id, product_id: fullProduct.id });
        setUpvoted(true);
        setUpvoteCount(prev => prev + 1);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleStreak = async () => {
    if (!user) return alert('Please sign in to vote');
    setActionLoading(true);
    try {
      if (streaked) {
        await supabase.from('streak_votes').delete().eq('user_id', user.id).eq('product_id', fullProduct.id);
        setStreaked(false);
        setStreakCount(prev => prev - 1);
      } else {
        await supabase.from('streak_votes').insert({ user_id: user.id, product_id: fullProduct.id });
        setStreaked(true);
        setStreakCount(prev => prev + 1);
      }
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const makerName = fullProduct.profiles?.name || fullProduct.maker || "Unknown Maker";
  const techStack = fullProduct.tech_stack || [];

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-5xl mx-auto px-4 py-10">
        
        {/* Navigation */}
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to products
        </button>

        {/* HERO SECTION */}
        <section className="flex flex-col md:flex-row justify-between items-start gap-6 pb-10 border-b border-gray-100">
          <div className="flex gap-6">
            <img 
              src={fullProduct.thumbnail_url || 'https://via.placeholder.com/150'} 
              alt={fullProduct.name}
              className="w-32 h-32 rounded-2xl border border-gray-100 object-cover shadow-sm"
            />
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{fullProduct.name}</h1>
              <p className="text-xl text-gray-500 mb-4">{fullProduct.tagline}</p>
              <div className="flex items-center gap-3 text-sm text-gray-400">
                <span className="bg-gray-100 px-3 py-1 rounded-full text-gray-600 font-medium">{fullProduct.category}</span>
                <span>•</span>
                <span>by <span className="text-gray-900 font-semibold">{makerName}</span></span>
                {fullProduct.city && <><span>•</span><span>{fullProduct.city}</span></>}
              </div>
            </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            {fullProduct.website_link && (
              <a 
                href={fullProduct.website_link} 
                target="_blank" 
                rel="noopener"
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 rounded-xl font-medium hover:bg-gray-50 transition-all"
              >
                Visit Website <ExternalLink className="w-4 h-4" />
              </a>
            )}
            <button 
              onClick={handleUpvote}
              disabled={actionLoading}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-bold transition-all ${
                upvoted ? "bg-orange-500 text-white shadow-lg shadow-orange-200" : "bg-white border-2 border-orange-500 text-orange-500 hover:bg-orange-50"
              }`}
            >
              <ChevronUp className="w-6 h-6" />
              UPVOTE {upvoteCount}
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-10">
          {/* LEFT COLUMN: CONTENT */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Description */}
            <article>
    <h2 className="text-2xl font-bold text-gray-900 mb-4">Problem Solved</h2>
    <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-wrap break-words overflow-hidden">
      {fullProduct.problem_solved || "No description provided."}
    </p>
  </article>

            {/* Screenshots */}
            {fullProduct.screenshots?.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Gallery</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {fullProduct.screenshots.map((url, i) => (
                    <img key={i} src={url} className="rounded-xl border border-gray-200 w-full object-cover aspect-video hover:shadow-md transition-shadow" alt="Product view" />
                  ))}
                </div>
              </section>
            )}

            {/* Video */}
            {fullProduct.demo_video && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Product Demo</h2>
                <div className="aspect-video rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                  <iframe src={fullProduct.demo_video} className="w-full h-full" allowFullScreen />
                </div>
              </section>
            )}

            {/* Builder's Decisions */}
            {fullProduct.builder_decisions && (
              <article className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-3">Builder's Decisions</h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{fullProduct.builder_decisions}</p>
              </article>
            )}
          </div>

          {/* RIGHT COLUMN: SIDEBAR */}
          <div className="space-y-8">
            
            {/* Streak Counter */}
            <div className="p-6 border border-gray-100 rounded-2xl bg-white shadow-sm">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Support the builder</h3>
              <button 
                onClick={handleStreak}
                disabled={actionLoading}
                className={`w-full flex items-center justify-between p-4 rounded-xl transition-all ${
                  streaked ? "bg-green-600 text-white" : "bg-green-50 text-green-700 hover:bg-green-100"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Flag className="w-5 h-5" />
                  <span className="font-bold">India needs this!</span>
                </div>
                <span className="text-lg font-black">{streakCount}</span>
              </button>
            </div>

            {/* Tech Stack */}
            {techStack.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Built with</h3>
                <div className="flex flex-wrap gap-2">
                  {techStack.map((tech, i) => (
                    <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-md text-sm font-medium">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Product Details Grid */}
            <div className="pt-6 border-t border-gray-100 space-y-4">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Product Info</h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <p className="text-xs text-gray-400">Launch Date</p>
                  <p className="font-medium text-gray-900">{new Date(fullProduct.created_at).toLocaleDateString()}</p>
                </div>
                {fullProduct.type && (
                  <div>
                    <p className="text-xs text-gray-400">Project Type</p>
                    <p className="font-medium text-gray-900 capitalize">{fullProduct.type}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Contact */}
            <div className="pt-6 border-t border-gray-100">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Contact</h3>
              <div className="space-y-3">
                {fullProduct.contact_email && (
                  <a href={`mailto:${fullProduct.contact_email}`} className="flex items-center gap-3 text-gray-600 hover:text-orange-500 transition-colors">
                    <Mail className="w-4 h-4" /> Email Builder
                  </a>
                )}
                {fullProduct.contact_whatsapp && (
                  <a href={`https://wa.me/${fullProduct.contact_whatsapp.replace(/\D/g, '')}`} target="_blank" className="flex items-center gap-3 text-gray-600 hover:text-green-600 transition-colors">
                    <MessageCircle className="w-4 h-4" /> WhatsApp
                  </a>
                )}
              </div>
            </div>

            {/* Beta Banner */}
            {fullProduct.needs_beta_testers && (
              <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                <p className="text-sm text-blue-800 font-medium">🚀 Seeking Beta Testers</p>
                <p className="text-xs text-blue-600 mt-1">This builder is looking for feedback. Reach out to collaborate!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;