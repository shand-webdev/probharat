import { supabase } from '../lib/supabase';

// ============================================================================
// PRODUCTS API - All product operations
// ============================================================================

/**
 * Fetch all approved products (for homepage)
 * Sorted by created_at (newest first)
 */
export const fetchProducts = async () => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        profiles:user_id (
          id,
          username,
          name,
          city
        )
      `)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Transform data to match our UI format
    const products = data.map(product => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      tagline: product.tagline,
      image: product.thumbnail_url,
      websiteLink: product.website_link,
      
      maker: product.profiles.name,
      username: product.profiles.username,
      city: product.city,
      
      type: product.type,
      category: product.category,
      problemSolved: product.problem_solved,
      builderDecisions: product.builder_decisions,
      
      upvotes: product.upvotes_count,
      streak: product.streak_count,
      comments: product.comments_count,
      
      techStack: product.tech_stack || [],
      
      betaTesting: product.needs_beta_testers ? {
        whatsapp: product.contact_whatsapp,
        discord: product.contact_discord,
        email: product.contact_email,
        testersCount: 0 // TODO: Track actual testers
      } : null,
      
      screenshots: product.screenshots || [],
      demoVideo: product.demo_video,
      
      createdAt: product.created_at
    }));

    return { data: products, error: null };
  } catch (error) {
    console.error('Error fetching products:', error);
    return { data: null, error };
  }
};

/**
 * Fetch single product by slug
 */
export const fetchProductBySlug = async (slug) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        profiles:user_id (
          id,
          username,
          name,
          city,
          avatar_url
        )
      `)
      .eq('slug', slug)
      .single();

    if (error) throw error;

    const product = {
      id: data.id,
      name: data.name,
      slug: data.slug,
      tagline: data.tagline,
      image: data.thumbnail_url,
      websiteLink: data.website_link,
      
      maker: data.profiles.name,
      username: data.profiles.username,
      userId: data.profiles.id,
      city: data.city,
      
      type: data.type,
      category: data.category,
      description: data.problem_solved,
      builderDecisions: data.builder_decisions,
      
      upvotes: data.upvotes_count,
      streak: data.streak_count,
      comments: data.comments_count,
      
      techStack: data.tech_stack || [],
      
      betaTesting: data.needs_beta_testers ? {
        whatsapp: data.contact_whatsapp,
        discord: data.contact_discord,
        email: data.contact_email,
      } : null,
      
      screenshots: data.screenshots || [],
      demoVideo: data.demo_video,
      
      status: data.status,
      createdAt: data.created_at
    };

    return { data: product, error: null };
  } catch (error) {
    console.error('Error fetching product:', error);
    return { data: null, error };
  }
};

/**
 * Fetch products by user ID (for profile page)
 */
export const fetchUserProducts = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const products = data.map(product => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      tagline: product.tagline,
      image: product.thumbnail_url,
      upvotes: product.upvotes_count,
      streak: product.streak_count,
      category: product.category,
      city: product.city,
      status: product.status,
      createdAt: product.created_at
    }));

    return { data: products, error: null };
  } catch (error) {
    console.error('Error fetching user products:', error);
    return { data: null, error };
  }
};

/**
 * Submit new product
 * Generates slug from product name
 */
export const submitProduct = async (productData, userId) => {
  try {
    // Generate slug from product name
    const slug = productData.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Check if slug exists
    const { data: existing } = await supabase
      .from('products')
      .select('slug')
      .eq('slug', slug)
      .single();

    // Add number suffix if slug exists
    const finalSlug = existing ? `${slug}-${Date.now()}` : slug;

    const { data, error } = await supabase
      .from('products')
      .insert({
        user_id: userId,
        
        // Basic info
        name: productData.name,
        slug: finalSlug,
        tagline: productData.tagline,
        website_link: productData.websiteLink,
        thumbnail_url: productData.thumbnailUrl,
        
        // Type & category
        type: productData.type,
        category: productData.category,
        
        // Details
        problem_solved: productData.problemSolved,
        builder_decisions: productData.builderDecisions || '',
        tech_stack: productData.techStack,
        
        // Location & contact
        city: productData.city,
        contact_whatsapp: productData.contactWhatsapp || null,
        contact_discord: productData.contactDiscord || null,
        contact_email: productData.contactEmail || null,
        needs_beta_testers: productData.needsBetaTesters,
        
        // Media
        screenshots: productData.screenshots.filter(s => s),
        demo_video: productData.demoVideo || null,
        
        // Status
        status: 'pending' // Admin approval required
      })
      .select()
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error submitting product:', error);
    return { data: null, error };
  }
};

/**
 * Update product (owner only)
 */
export const updateProduct = async (productId, updates, userId) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', productId)
      .eq('user_id', userId) // Ensure owner
      .select()
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error updating product:', error);
    return { data: null, error };
  }
};

/**
 * Delete product (owner only)
 */
export const deleteProduct = async (productId, userId) => {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId)
      .eq('user_id', userId); // Ensure owner

    if (error) throw error;

    return { error: null };
  } catch (error) {
    console.error('Error deleting product:', error);
    return { error };
  }
};

/**
 * Search products by query
 */
export const searchProducts = async (query) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        profiles:user_id (username, name, city)
      `)
      .eq('status', 'approved')
      .or(`name.ilike.%${query}%,tagline.ilike.%${query}%,category.ilike.%${query}%`)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error searching products:', error);
    return { data: null, error };
  }
};

/**
 * Filter products by category
 */
export const filterProductsByCategory = async (category) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        profiles:user_id (username, name, city)
      `)
      .eq('status', 'approved')
      .eq('category', category)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error filtering products:', error);
    return { data: null, error };
  }
};