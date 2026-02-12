import { supabase } from '../lib/supabase';

// ============================================================================
// USERS API - Profile and Follow operations
// ============================================================================

/**
 * Fetch user profile by username
 */
export const fetchUserByUsername = async (username) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', username)
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching user:', error);
    return { data: null, error };
  }
};

/**
 * Fetch user profile by ID
 */
export const fetchUserById = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching user:', error);
    return { data: null, error };
  }
};

/**
 * Update user profile
 */
export const updateUserProfile = async (userId, updates) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        name: updates.name,
        bio: updates.bio,
        city: updates.city,
        looking_for_job: updates.lookingForJob,
        looking_for_collab: updates.lookingForCollab,
        twitter: updates.twitter,
        github: updates.github,
        linkedin: updates.linkedin,
        website: updates.website,
        avatar_url: updates.avatarUrl,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error updating profile:', error);
    return { data: null, error };
  }
};

/**
 * Check if username is available
 */
export const checkUsernameAvailable = async (username) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('username')
      .eq('username', username)
      .single();

    if (error && error.code === 'PGRST116') {
      // No rows = available
      return { available: true, error: null };
    }

    if (error) throw error;

    return { available: false, error: null };
  } catch (error) {
    console.error('Error checking username:', error);
    return { available: false, error };
  }
};

// ============================================================================
// FOLLOW SYSTEM
// ============================================================================

/**
 * Check if user is following another user
 */
export const checkFollowing = async (followerId, followingId) => {
  try {
    const { data, error } = await supabase
      .from('follows')
      .select('id')
      .eq('follower_id', followerId)
      .eq('following_id', followingId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    return { isFollowing: !!data, error: null };
  } catch (error) {
    console.error('Error checking follow:', error);
    return { isFollowing: false, error };
  }
};

/**
 * Follow a user
 */
export const followUser = async (followerId, followingId) => {
  try {
    const { data, error } = await supabase
      .from('follows')
      .insert({
        follower_id: followerId,
        following_id: followingId
      })
      .select()
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    if (error.code === '23505') {
      return { data: null, error: { message: 'Already following' } };
    }
    console.error('Error following user:', error);
    return { data: null, error };
  }
};

/**
 * Unfollow a user
 */
export const unfollowUser = async (followerId, followingId) => {
  try {
    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower_id', followerId)
      .eq('following_id', followingId);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    console.error('Error unfollowing user:', error);
    return { error };
  }
};

/**
 * Toggle follow
 */
export const toggleFollow = async (followerId, followingId) => {
  try {
    const { isFollowing } = await checkFollowing(followerId, followingId);

    if (isFollowing) {
      return await unfollowUser(followerId, followingId);
    } else {
      return await followUser(followerId, followingId);
    }
  } catch (error) {
    console.error('Error toggling follow:', error);
    return { error };
  }
};

/**
 * Get user's followers
 */
export const fetchFollowers = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('follows')
      .select(`
        follower_id,
        profiles:follower_id (
          id,
          username,
          name,
          avatar_url,
          city
        )
      `)
      .eq('following_id', userId);

    if (error) throw error;

    const followers = data.map(f => f.profiles);
    return { data: followers, error: null };
  } catch (error) {
    console.error('Error fetching followers:', error);
    return { data: null, error };
  }
};

/**
 * Get users that this user is following
 */
export const fetchFollowing = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('follows')
      .select(`
        following_id,
        profiles:following_id (
          id,
          username,
          name,
          avatar_url,
          city
        )
      `)
      .eq('follower_id', userId);

    if (error) throw error;

    const following = data.map(f => f.profiles);
    return { data: following, error: null };
  } catch (error) {
    console.error('Error fetching following:', error);
    return { data: null, error };
  }
};

/**
 * Search users by name or username
 */
export const searchUsers = async (query) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, name, avatar_url, city, products_count')
      .or(`username.ilike.%${query}%,name.ilike.%${query}%`)
      .limit(10);

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error searching users:', error);
    return { data: null, error };
  }
};