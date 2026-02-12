import { supabase } from '../lib/supabase';

// ============================================================================
// VOTES API - Upvotes and Streak Votes
// ============================================================================

/**
 * Check if user has upvoted a product
 */
export const checkUpvote = async (productId, userId) => {
  try {
    const { data, error } = await supabase
      .from('upvotes')
      .select('id')
      .eq('product_id', productId)
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    return { hasUpvoted: !!data, error: null };
  } catch (error) {
    console.error('Error checking upvote:', error);
    return { hasUpvoted: false, error };
  }
};

/**
 * Upvote a product
 */
export const upvoteProduct = async (productId, userId) => {
  try {
    const { data, error } = await supabase
      .from('upvotes')
      .insert({
        product_id: productId,
        user_id: userId
      })
      .select()
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    // Check if already upvoted
    if (error.code === '23505') {
      return { data: null, error: { message: 'Already upvoted' } };
    }
    console.error('Error upvoting product:', error);
    return { data: null, error };
  }
};

/**
 * Remove upvote
 */
export const removeUpvote = async (productId, userId) => {
  try {
    const { error } = await supabase
      .from('upvotes')
      .delete()
      .eq('product_id', productId)
      .eq('user_id', userId);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    console.error('Error removing upvote:', error);
    return { error };
  }
};

/**
 * Toggle upvote (upvote if not upvoted, remove if upvoted)
 */
export const toggleUpvote = async (productId, userId) => {
  try {
    // Check current status
    const { hasUpvoted } = await checkUpvote(productId, userId);

    if (hasUpvoted) {
      // Remove upvote
      return await removeUpvote(productId, userId);
    } else {
      // Add upvote
      return await upvoteProduct(productId, userId);
    }
  } catch (error) {
    console.error('Error toggling upvote:', error);
    return { error };
  }
};

// ============================================================================
// STREAK VOTES (India Flag)
// ============================================================================

/**
 * Check if user has streak voted a product
 */
export const checkStreakVote = async (productId, userId) => {
  try {
    const { data, error } = await supabase
      .from('streak_votes')
      .select('id')
      .eq('product_id', productId)
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    return { hasVoted: !!data, error: null };
  } catch (error) {
    console.error('Error checking streak vote:', error);
    return { hasVoted: false, error };
  }
};

/**
 * Add streak vote
 */
export const addStreakVote = async (productId, userId) => {
  try {
    const { data, error } = await supabase
      .from('streak_votes')
      .insert({
        product_id: productId,
        user_id: userId
      })
      .select()
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    if (error.code === '23505') {
      return { data: null, error: { message: 'Already voted' } };
    }
    console.error('Error adding streak vote:', error);
    return { data: null, error };
  }
};

/**
 * Remove streak vote
 */
export const removeStreakVote = async (productId, userId) => {
  try {
    const { error } = await supabase
      .from('streak_votes')
      .delete()
      .eq('product_id', productId)
      .eq('user_id', userId);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    console.error('Error removing streak vote:', error);
    return { error };
  }
};

/**
 * Toggle streak vote
 */
export const toggleStreakVote = async (productId, userId) => {
  try {
    const { hasVoted } = await checkStreakVote(productId, userId);

    if (hasVoted) {
      return await removeStreakVote(productId, userId);
    } else {
      return await addStreakVote(productId, userId);
    }
  } catch (error) {
    console.error('Error toggling streak vote:', error);
    return { error };
  }
};

/**
 * Get user's votes for multiple products
 * Useful for showing vote state on homepage
 */
export const getUserVotes = async (userId, productIds) => {
  try {
    // Fetch upvotes
    const { data: upvotes, error: upvoteError } = await supabase
      .from('upvotes')
      .select('product_id')
      .eq('user_id', userId)
      .in('product_id', productIds);

    if (upvoteError) throw upvoteError;

    // Fetch streak votes
    const { data: streakVotes, error: streakError } = await supabase
      .from('streak_votes')
      .select('product_id')
      .eq('user_id', userId)
      .in('product_id', productIds);

    if (streakError) throw streakError;

    const votes = {
      upvotes: upvotes.map(v => v.product_id),
      streakVotes: streakVotes.map(v => v.product_id)
    };

    return { data: votes, error: null };
  } catch (error) {
    console.error('Error getting user votes:', error);
    return { data: null, error };
  }
};