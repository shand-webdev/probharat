import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { addNews } from '../api/news';

const AdminNewsPage = ({ onNavigate }) => {
  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    fullContent: '',
    source: '',
    category: 'Funding',
    link: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [newsList, setNewsList] = useState([]);
  const [loadingNews, setLoadingNews] = useState(true);

  // ---------------------------------------------------------------------------
  // Load existing news
  // ---------------------------------------------------------------------------
  useEffect(() => {
    loadNews();
  }, []);

  const loadNews = async () => {
    setLoadingNews(true);

    try {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .order('published_at', { ascending: false });

      if (error) throw error;
      setNewsList(data || []);
    } catch (err) {
      console.error('Error loading news:', err);
    } finally {
      setLoadingNews(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Add news
  // ---------------------------------------------------------------------------
  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const { error } = await addNews({
        title: formData.title,
        excerpt: formData.excerpt,
        fullContent: formData.fullContent,
        source: formData.source,
        category: formData.category,
        link: formData.link,
        publishedAt: new Date().toISOString()
      });

      if (error) throw error;

      alert('News added successfully ✅');

      setFormData({
        title: '',
        excerpt: '',
        fullContent: '',
        source: '',
        category: 'Funding',
        link: ''
      });

      loadNews(); // refresh list
    } catch (err) {
      console.error(err);
      alert('Failed to add news');
    } finally {
      setSubmitting(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Delete news
  // ---------------------------------------------------------------------------
  const deleteNews = async (id) => {
    if (!confirm('Delete this news item permanently?')) return;

    try {
      const { error } = await supabase
        .from('news')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setNewsList(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete news');
    }
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 space-y-10">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Admin – News</h1>
            <p className="text-gray-600">Add and manage startup news</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => onNavigate('admin-products')}
              className="px-4 py-2 border rounded"
            >
              Manage Products
            </button>
            <button
              onClick={() => onNavigate('home')}
              className="px-4 py-2 bg-gray-200 rounded"
            >
              ← Home
            </button>
          </div>
        </div>

        {/* Add News */}
        <div className="bg-white p-8 rounded border">
          <h2 className="text-xl font-semibold mb-6">Add News</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              placeholder="Title"
              value={formData.title}
              onChange={e => updateField('title', e.target.value)}
              required
              className="w-full p-3 border rounded"
            />

            <textarea
              placeholder="Excerpt"
              rows="2"
              value={formData.excerpt}
              onChange={e => updateField('excerpt', e.target.value)}
              required
              className="w-full p-3 border rounded"
            />

            <textarea
              placeholder="Full content"
              rows="6"
              value={formData.fullContent}
              onChange={e => updateField('fullContent', e.target.value)}
              required
              className="w-full p-3 border rounded"
            />

            <input
              placeholder="Source"
              value={formData.source}
              onChange={e => updateField('source', e.target.value)}
              required
              className="w-full p-3 border rounded"
            />

            <select
              value={formData.category}
              onChange={e => updateField('category', e.target.value)}
              className="w-full p-3 border rounded"
            >
              <option value="Funding">Funding</option>
              <option value="Policy">Policy</option>
              <option value="Technology">Technology</option>
              <option value="Ecosystem">Ecosystem</option>
            </select>

            <input
              type="url"
              placeholder="Source link"
              value={formData.link}
              onChange={e => updateField('link', e.target.value)}
              required
              className="w-full p-3 border rounded"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-orange-500 text-white rounded font-semibold"
            >
              {submitting ? 'Adding…' : 'Add News'}
            </button>
          </form>
        </div>

        {/* Manage News */}
        <div className="bg-white p-6 rounded border">
          <h2 className="text-xl font-semibold mb-4">Published News</h2>

          {loadingNews ? (
            <p className="text-gray-500">Loading…</p>
          ) : newsList.length === 0 ? (
            <p className="text-gray-500">No news yet</p>
          ) : (
            <div className="space-y-3">
              {newsList.map(news => (
                <div
                  key={news.id}
                  className="flex items-start justify-between border p-4 rounded"
                >
                  <div>
                    <h3 className="font-semibold">{news.title}</h3>
                    <p className="text-sm text-gray-500">
                      {news.category} • {new Date(news.published_at).toDateString()}
                    </p>
                  </div>

                  <button
                    onClick={() => deleteNews(news.id)}
                    className="text-red-600 text-sm hover:underline"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminNewsPage;
