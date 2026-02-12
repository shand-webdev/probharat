import { supabase } from '../lib/supabase';

export const searchAll = async (query, limit = 5) => {
  if (!query || query.trim().length < 2) {
    return { products: [], users: [] };
  }

  const q = query.trim();

  const [productsRes, usersRes] = await Promise.all([
    supabase
      .from('products')
      .select('id, name, tagline, category, city')
      .eq('status', 'approved')
      .or(
        `name.ilike.%${q}%,tagline.ilike.%${q}%,category.ilike.%${q}%`
      )
      .limit(limit),

    supabase
      .from('profiles')
      .select('id, username, name, bio, city')
      .or(
        `username.ilike.%${q}%,name.ilike.%${q}%,bio.ilike.%${q}%`
      )
      .limit(limit)
  ]);

  return {
    products: productsRes.data || [],
    users: usersRes.data || []
  };
};
