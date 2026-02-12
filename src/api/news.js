import { supabase } from '../lib/supabase';

// ============================================================================
// NEWS API - Fetch news articles
// ============================================================================

/**
 * Fetch all news (sorted by newest first)
 */
export const fetchNews = async () => {
  try {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .order('published_at', { ascending: false });

    if (error) throw error;

    // Transform to match UI format
    const news = data.map(item => ({
      id: item.id,
      title: item.title,
      excerpt: item.excerpt,
      fullContent: item.full_content,
      source: item.source,
      category: item.category,
      link: item.link,
      date: new Date(item.published_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    }));

    return { data: news, error: null };
  } catch (error) {
    console.error('Error fetching news:', error);
    return { data: null, error };
  }
};

/**
 * Fetch news by category
 */
export const fetchNewsByCategory = async (category) => {
  try {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('category', category)
      .order('published_at', { ascending: false });

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching news by category:', error);
    return { data: null, error };
  }
};

/**
 * Fetch single news by ID
 */
export const fetchNewsById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching news:', error);
    return { data: null, error };
  }
};

/**
 * Fetch recent news (for sidebar - limit 4)
 */
export const fetchRecentNews = async (limit = 4) => {
  try {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .order('published_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    const news = data.map(item => ({
      id: item.id,
      title: item.title,
      excerpt: item.excerpt,
      source: item.source,
      category: item.category,
      link: item.link,
      date: new Date(item.published_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    }));

    return { data: news, error: null };
  } catch (error) {
    console.error('Error fetching recent news:', error);
    return { data: null, error };
  }
};

/**
 * Add news (admin only - for now just a function)
 */
export const addNews = async (newsData) => {
  try {
    const { data, error } = await supabase
      .from('news')
      .insert({
        title: newsData.title,
        excerpt: newsData.excerpt,
        full_content: newsData.fullContent,
        source: newsData.source,
        category: newsData.category,
        link: newsData.link,
        published_at: newsData.publishedAt || new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error adding news:', error);
    return { data: null, error };
  }
};