import { useEffect, useState } from 'react';
import { Bell, Check, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  fetchNotifications,
  markAsRead,
  markAllAsRead
} from '../api/notifications';
import { formatDistanceToNow } from 'date-fns';

const NotificationDropdown = ({ onClose, onNavigate, onCountUpdate }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) loadNotifications();
  }, [user]);

  const loadNotifications = async () => {
    setLoading(true);
    const { data } = await fetchNotifications(user.id, 10);
    setNotifications(data || []);
    setLoading(false);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationClick = async (n) => {
    // 1. Mark as read logic
    if (!n.read) {
      await markAsRead(n.id);
      setNotifications(prev =>
        prev.map(x => (x.id === n.id ? { ...x, read: true } : x))
      );
      // Update the parent count
      onCountUpdate(unreadCount - 1);
    }

    // 2. Smart Navigation based on Type
    
    // Path: Product Dashboard
if (['product_approved', 'product_rejected', 'changes_requested', 'product_submitted'].includes(n.type)) {      const productId = n.metadata?.product_id;
      if (productId) {
        onNavigate('product-manage', productId);
        onClose();
        return;
      }
    }

    // Path: User Profile
    if (n.type === 'new_follower') {
      const username = n.metadata?.username;
      if (username) {
        onNavigate('profile', username);
        onClose();
        return;
      }
    }

    // Path: Default Link or Home
    if (n.link) {
      onNavigate(n.link);
    } else {
      onNavigate('home');
    }
    
    onClose();
  };

  const handleMarkAll = async () => {
    await markAllAsRead(user.id);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    onCountUpdate(0);
  };

  return (
    <div className="absolute right-0 mt-4 w-[400px] max-h-[600px] bg-white border-t-4 border-black shadow-[0_20px_50px_rgba(0,0,0,0.1)] z-50 flex flex-col overflow-hidden">
      
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-900">
          Inbox {unreadCount > 0 && <span className="text-orange-600 ml-1">({unreadCount})</span>}
        </h3>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAll}
            className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-black flex items-center gap-1 transition-colors"
          >
            <Check className="w-3 h-3" /> Mark Read
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {loading ? (
          <div className="p-10 text-center">
            <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center">
            <Bell className="w-8 h-8 mx-auto mb-3 text-gray-200" />
            <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400">All caught up</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {notifications.map(n => (
              <button
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                className="w-full px-6 py-5 text-left hover:bg-gray-50 transition-all flex gap-4 group"
              >
                <div className="mt-1.5 flex-shrink-0">
                  <div className={`w-2 h-2 rounded-full ${!n.read ? 'bg-orange-600' : 'bg-transparent border border-gray-200'}`} />
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <p className={`text-[13px] leading-tight ${!n.read ? 'font-black text-gray-900' : 'font-medium text-gray-500'}`}>
                      {n.title}
                    </p>
                    <span className="text-[10px] font-bold text-gray-300 whitespace-nowrap ml-4">
                      {formatDistanceToNow(new Date(n.created_at), { addSuffix: false })}
                    </span>
                  </div>
                  <p className="text-[12px] text-gray-500 line-clamp-2 leading-relaxed font-medium">
                    {n.message}
                  </p>
                  
                  <div className="mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[9px] font-black uppercase tracking-widest text-orange-600">View Details</span>
                    <ArrowRight className="w-2 h-2 text-orange-600" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <button
          onClick={() => {
            onNavigate('notifications');
            onClose();
          }}
          className="w-full py-4 bg-black text-white text-[10px] font-black uppercase tracking-[0.2em] hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
        >
          See All Activity <ArrowRight className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};

export default NotificationDropdown;