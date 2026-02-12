import { useAuth } from '../contexts/AuthContext';
import NotificationBell from './NotificationBell';
import { Plus, LogOut, LayoutDashboard } from 'lucide-react'; // Added icons for luxury feel

const Header = ({ onNavigate }) => {
  const { user, profile, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    onNavigate('home');
  };

  return (
    <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-gray-100 z-50 transition-all">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-20"> {/* Increased height for airiness */}

          {/* Left: Brand & Nav */}
          <div className="flex items-center gap-10">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 group"
            >
              <div className="w-9 h-9 bg-black rounded-xl flex items-center justify-center group-hover:bg-orange-600 transition-colors shadow-lg shadow-gray-200">
                <span className="text-white font-black text-xs tracking-widest">PB</span>
              </div>
              <span className="font-black text-2xl text-gray-900 tracking-tighter hidden sm:block">
                Pro<span className="text-orange-600">Bharat</span>
              </span>
            </button>

            <nav className="hidden md:flex items-center gap-8">
              <button
                onClick={() => onNavigate('news')}
                className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 hover:text-orange-600 transition-colors"
              >
                Journal
              </button>
              
            </nav>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <div className="flex items-center gap-2 mr-2">
                   <NotificationBell onNavigate={onNavigate} />
                </div>

                <button
                  onClick={() => onNavigate('submit')}
                  className="hidden sm:flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-2xl hover:bg-orange-600 font-bold text-xs uppercase tracking-widest transition-all shadow-xl shadow-gray-200 hover:shadow-orange-200 active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  Submit
                </button>

                {/* Profile Section */}
                <div className="h-8 w-[1px] bg-gray-100 mx-2 hidden md:block"></div>

                <button
                  onClick={() => onNavigate('profile', profile?.username)}
                  className="flex items-center gap-3 pl-1 pr-3 py-1 rounded-full hover:bg-gray-50 transition-colors group"
                >
                  <div className="w-9 h-9 rounded-full bg-orange-100 border-2 border-white shadow-sm flex items-center justify-center font-bold text-orange-600 text-xs overflow-hidden">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="profile" className="w-full h-full object-cover" />
                    ) : (
                      profile?.name?.charAt(0) || 'U'
                    )}
                  </div>
                  <div className="hidden md:flex flex-col items-start leading-none">
                    <span className="text-[11px] font-black text-gray-900 uppercase tracking-tight">
                      @{profile?.username}
                    </span>
                    {profile?.role === 'admin' && (
                       <span className="text-[9px] font-bold text-orange-500 uppercase tracking-tighter">Admin</span>
                    )}
                  </div>
                </button>

                {profile?.role === 'admin' && (
                  <button
                    onClick={() => onNavigate('admin-products')}
                    className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all"
                    title="Admin Dashboard"
                  >
                    <LayoutDashboard className="w-5 h-5" />
                  </button>
                )}

                <button
                  onClick={handleSignOut}
                  className="p-2 text-gray-400 hover:text-black transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <button
                onClick={() => onNavigate('login')}
                className="px-6 py-2.5 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.15em] hover:bg-orange-600 transition-all shadow-lg active:scale-95"
              >
                Sign in
              </button>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};

export default Header;