import { useState, useEffect } from 'react';
import { ChevronUp, Flag } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toggleUpvote, toggleStreakVote, checkUpvote, checkStreakVote } from '../api/votes';

const ProductCard = ({ product, rank, onClick }) => {
  const { user } = useAuth();
  const [upvoted, setUpvoted] = useState(false);
  const [flagged, setFlagged] = useState(false);
  const [upvoteCount, setUpvoteCount] = useState(product.upvotes || 0);
  const [streakCount, setStreakCount] = useState(product.streak || 0);
  const [loading, setLoading] = useState(false);

  // Check if user has already voted when component mounts
  useEffect(() => {
    if (user && product.id) {
      checkUserVotes();
    }
  }, [user, product.id]);

  const checkUserVotes = async () => {
    if (!user) return;

    const [upvoteResult, streakResult] = await Promise.all([
      checkUpvote(product.id, user.id),
      checkStreakVote(product.id, user.id)
    ]);

    if (upvoteResult.hasUpvoted) setUpvoted(true);
    if (streakResult.hasVoted) setFlagged(true);
  };

  const handleUpvote = async (e) => {
    e.stopPropagation();

    if (!user) {
      alert('Please sign in to upvote');
      return;
    }

    if (loading) return;
    setLoading(true);

    try {
      const { error } = await toggleUpvote(product.id, user.id);

      if (error) {
        console.error('Error toggling upvote:', error);
        alert('Failed to update vote');
        return;
      }

      // Toggle state and update count
      if (upvoted) {
        setUpvoted(false);
        setUpvoteCount(prev => prev - 1);
      } else {
        setUpvoted(true);
        setUpvoteCount(prev => prev + 1);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStreakVote = async (e) => {
    e.stopPropagation();

    if (!user) {
      alert('Please sign in to vote');
      return;
    }

    if (loading) return;
    setLoading(true);

    try {
      const { error } = await toggleStreakVote(product.id, user.id);

      if (error) {
        console.error('Error toggling streak vote:', error);
        alert('Failed to update vote');
        return;
      }

      // Toggle state and update count
      if (flagged) {
        setFlagged(false);
        setStreakCount(prev => prev - 1);
      } else {
        setFlagged(true);
        setStreakCount(prev => prev + 1);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="flex items-center gap-4 py-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
      onClick={onClick}
    >
      {rank && (
        <div className="w-8 text-center text-sm text-gray-400 font-medium">
          #{rank}
        </div>
      )}

      <div className="w-20 h-20 flex-shrink-0">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover rounded border border-gray-200"
        />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="text-base font-semibold text-gray-900 mb-1">
          {product.name}
        </h3>
        <p className="text-sm text-gray-600 mb-2 line-clamp-1">
          {product.tagline}
        </p>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span>by {product.maker}</span>
          <span>•</span>
          <span>{product.category}</span>
          <span>•</span>
          <span>{product.city}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleUpvote}
          disabled={loading}
          className={`flex flex-col items-center gap-0.5 px-3 py-2 border rounded hover:border-gray-400 transition-colors ${
            upvoted ? 'border-orange-500 bg-orange-50' : 'border-gray-300'
          } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <ChevronUp className={`w-4 h-4 ${upvoted ? 'text-orange-500' : 'text-gray-500'}`} />
          <span className={`text-xs font-medium ${upvoted ? 'text-orange-500' : 'text-gray-700'}`}>
            {upvoteCount}
          </span>
        </button>

        <button
          onClick={handleStreakVote}
          disabled={loading}
          className={`flex flex-col items-center gap-0.5 px-3 py-2 border rounded hover:border-gray-400 transition-colors ${
            flagged ? 'border-green-500 bg-green-50' : 'border-gray-300'
          } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <Flag className={`w-4 h-4 ${flagged ? 'text-green-600' : 'text-gray-500'}`} />
          <span className={`text-xs font-medium ${flagged ? 'text-green-600' : 'text-gray-700'}`}>
            {streakCount}
          </span>
        </button>
      </div>
    </div>
  );
};

export default ProductCard;