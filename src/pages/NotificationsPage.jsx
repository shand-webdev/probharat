import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { fetchNotifications, markAsRead, markAllAsRead, deleteNotification } from '../api/notifications';
import { formatDistanceToNow } from 'date-fns';
import { Bell, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';

const NotificationsPage = ({ onNavigate }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (user) loadNotifications();
  }, [user]);

  const loadNotifications = async () => {
    setLoading(true);
    const { data } = await fetchNotifications(user.id, 50);
    setNotifications(data || []);
    setLoading(false);
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.read) {
      await markAsRead(notification.id);
      setNotifications(prev =>
        prev.map(n => n.id === notification.id ? { ...n, read: true } : n)
      );
    }

if (['product_approved', 'product_rejected', 'changes_requested', 'product_submitted'].includes(notification.type)) {
      const productId = notification.metadata?.product_id;
      if (productId) {
        onNavigate('product-manage', productId);
        return;
      }
    }

    if (notification.type === 'new_follower') {
      const username = notification.metadata?.username;
      if (username) {
        onNavigate('profile', username);
        return;
      }
    }

    if (notification.link) {
      if (notification.link.startsWith('/product/manage/')) {
        const productId = notification.link.split('/').pop();
        onNavigate('product-manage', productId);
      } else {
        onNavigate('home');
      }
    }
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead(user.id);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleDelete = async (notificationId, e) => {
    e.stopPropagation();
    await deleteNotification(notificationId);
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'product_approved': return '✅';
      case 'product_rejected': return '❌';
      case 'changes_requested': return '💬';
      case 'product_submitted': return '📦';
      case 'new_follower': return '👤';
      default: return '🔔';
    }
  };

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.read)
    : notifications;

  const unreadCount = notifications.filter(n => !n.read).length;

  if (!user) return null;

  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-4xl mx-auto px-6">
        
        {/* Header: Fixed Authority Look */}
        <div className="mb-12 border-t-4 border-black pt-6">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-orange-600 mb-6 transition-colors"
          >
            <ArrowLeft className="w-3 h-3" /> Back to Dashboard
          </button>
          
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-2">
                Activity Feed
              </h1>
              <p className="text-sm font-medium text-gray-500">
                {unreadCount > 0 ? `${unreadCount} unread updates` : 'Your inbox is clear.'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-[10px] font-black uppercase tracking-widest text-orange-600 hover:underline mb-2"
              >
                Mark all as read
              </button>
            )}
          </div>
        </div>

        {/* Custom Tab Filter: Sharp Underlines */}
        <div className="flex gap-8 mb-8 border-b border-gray-100">
          {['all', 'unread'].map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`pb-4 text-[11px] font-black uppercase tracking-[0.2em] transition-all ${
                filter === t ? 'border-b-2 border-black text-black' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {t} {t === 'unread' && `(${unreadCount})`}
            </button>
          ))}
        </div>

        {/* List: White Background, Sharp Lines */}
        <div className="bg-white">
          {loading ? (
            <div className="py-20 text-center">
              <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="py-24 text-center border-2 border-dashed border-gray-100 rounded-xl">
              <Bell className="w-10 h-10 text-gray-200 mx-auto mb-4" />
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400">
                No notifications found
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className="group py-8 cursor-pointer flex gap-6 items-start transition-all"
                >
                  <div className="text-2xl mt-1 opacity-80">{getNotificationIcon(n.type)}</div>

                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                        <h3 className={`text-lg leading-none ${!n.read ? 'font-black text-gray-900' : 'font-bold text-gray-500'}`}>
                          {n.title}
                        </h3>
                        {!n.read && <div className="w-1.5 h-1.5 bg-orange-600 rounded-full" />}
                      </div>
                      <span className="text-[10px] font-bold text-gray-300 uppercase whitespace-nowrap">
                        {formatDistanceToNow(new Date(n.created_at), { addSuffix: false })}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 text-[15px] leading-relaxed mb-4 max-w-2xl">
                      {n.message}
                    </p>

                    {n.metadata?.feedback && (
                      <div className="mb-4 p-4 border-l-4 border-orange-600 bg-gray-50">
                        <p className="text-sm font-bold text-gray-900 mb-1 uppercase tracking-widest text-[10px]">Official Feedback</p>
                        <p className="text-sm text-gray-600 leading-relaxed italic">"{n.metadata.feedback}"</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all transform translate-x-[-10px] group-hover:translate-x-0">
                         <span className="text-[10px] font-black uppercase tracking-widest text-orange-600">Action Required</span>
                         <ArrowRight className="w-3 h-3 text-orange-600" />
                      </div>

                      <button
                        onClick={(e) => handleDelete(n.id, e)}
                        className="text-gray-300 hover:text-red-600 transition-colors p-1"
                        title="Dismiss"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;