import { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getUnreadCount, subscribeToNotifications } from '../api/notifications';
import NotificationDropdown from './NotificationDropdown';

const NotificationBell = ({ onNavigate }) => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!user) return;

    loadUnreadCount();

    const subscription = subscribeToNotifications(user.id, loadUnreadCount);
    return () => subscription.unsubscribe();
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleClickOutside);
    return () => document.removeEventListener('pointerdown', handleClickOutside);
  }, []);

  const loadUnreadCount = async () => {
    const { count } = await getUnreadCount(user.id);
    setUnreadCount(count || 0);
  };

  if (!user) return null;

  return (
    <div ref={wrapperRef} className="relative z-50">
      <button
        onClick={() => setIsOpen(prev => !prev)}
        className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-600 hover:text-gray-900"
      >
        <Bell className="w-5 h-5" />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <NotificationDropdown
          onClose={() => setIsOpen(false)}
          onNavigate={onNavigate}
          onCountUpdate={setUnreadCount}
        />
      )}
    </div>
  );
};

export default NotificationBell;
