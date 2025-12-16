import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, User } from 'lucide-react';


const Navbar = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [showNotif, setShowNotif] = useState(false);


    useEffect(() => {
        const checkUser = () => {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                const u = JSON.parse(storedUser);
                setUser(u);
                fetchStats(u.id);
            } else {
                setUser(null);
            }
        };

        checkUser(); // Initial check
        window.addEventListener('auth-change', checkUser);

        // Poll for notifications every 30 seconds
        const interval = setInterval(checkUser, 30000);

        return () => {
            window.removeEventListener('auth-change', checkUser);
            clearInterval(interval);
        };
    }, []);

    const fetchStats = async (userId) => {
        try {
            const res = await fetch(`http://localhost/wheelhunter/api/get_user_stats.php?user_id=${userId}`);
            const data = await res.json();
            if (data.unread_notifications) setUnreadCount(data.unread_notifications);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchNotifications = async () => {
        if (!user) return;
        try {
            const res = await fetch(`http://localhost/wheelhunter/api/get_notifications.php?user_id=${user.id}`);
            const data = await res.json();
            setNotifications(data);
            setUnreadCount(0); // Mark as read locally
        } catch (err) {
            console.error(err);
        }
    };

    // Helper for notification text
    const getNotifText = (type) => {
        switch (type) {
            case 'like': return 'liked your post';
            case 'comment': return 'commented on your post';
            case 'follow': return 'followed you';
            default: return 'interacted with you';
        }
    };


    const handleLogout = () => {
        localStorage.removeItem('user');
        setUser(null);
        navigate('/login');
    };

    return (
        <nav className="hidden md:block fixed top-0 left-0 w-full bg-card-bg/90 backdrop-blur-md border-b border-gray-900 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Link to="/" className="text-xl font-bold text-white tracking-tight">
                        WheelHunter
                    </Link>


                    <div className="flex items-center gap-6">
                        {user ? (
                            <>
                                <Link to="/feed" className="text-sm font-medium text-gray-400 hover:text-white transition">Feed</Link>
                                <Link to="/collection" className="text-sm font-medium text-gray-400 hover:text-white transition">Collection</Link>

                                <div className="flex items-center gap-4 pl-4 border-l border-gray-800">
                                    <Link to="/profile" className="flex items-center gap-3 group">
                                        <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center overflow-hidden border border-gray-700 group-hover:border-gray-500 transition">
                                            {user.avatar_url ? (
                                                <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                <User size={16} className="text-gray-400" />
                                            )}
                                        </div>
                                        <div className="hidden lg:block text-right">
                                            <div className="text-sm font-bold text-white leading-tight group-hover:text-wheel-orange transition">{user.username}</div>
                                        </div>
                                    </Link>

                                    <div className="relative">
                                        <button
                                            onClick={() => {
                                                setShowNotif(!showNotif);
                                                if (!showNotif) fetchNotifications();
                                            }}
                                            className="relative p-2 text-gray-400 hover:text-white transition rounded-full hover:bg-gray-800"
                                        >
                                            <Bell size={20} />
                                            {unreadCount > 0 && (
                                                <span className="absolute top-1.5 right-1.5 bg-wheel-orange text-white text-[10px] font-bold rounded-full w-2 h-2 pointer-events-none"></span>
                                            )}
                                        </button>

                                        {showNotif && (
                                            <div className="absolute right-0 mt-2 w-80 bg-card-bg border border-gray-800 rounded-xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                                <div className="p-3 bg-gray-900/50 border-b border-gray-800 font-bold text-sm text-gray-200 flex justify-between items-center">
                                                    <span>Notifications</span>
                                                    {unreadCount > 0 && <span className="text-xs text-wheel-orange font-normal">Mark read</span>}
                                                </div>
                                                <div className="max-h-80 overflow-y-auto">
                                                    {notifications.length === 0 ? (
                                                        <div className="p-8 text-center text-gray-500 text-sm">No new notifications</div>
                                                    ) : (
                                                        notifications.map(n => (
                                                            <div
                                                                key={n.id}
                                                                onClick={() => {
                                                                    setShowNotif(false);
                                                                    if (n.type === 'follow') navigate(`/user/${n.actor_id}`);
                                                                    else if (n.reference_id) navigate(`/post/${n.reference_id}`);
                                                                }}
                                                                className="p-3 border-b border-gray-800 hover:bg-gray-800/50 transition flex gap-3 cursor-pointer"
                                                            >
                                                                <div className="w-8 h-8 rounded-full bg-gray-800 flex-shrink-0 overflow-hidden border border-gray-700">
                                                                    {n.avatar_url ? <img src={n.avatar_url} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xs text-gray-500 font-bold">{n.username[0]}</div>}
                                                                </div>
                                                                <div className="text-sm">
                                                                    <span className="font-bold text-white hover:underline cursor-pointer">{n.username}</span>
                                                                    <span className="text-gray-400"> {getNotifText(n.type)}</span>
                                                                </div>
                                                            </div>
                                                        ))
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        onClick={handleLogout}
                                        title="Logout"
                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-full transition"
                                    >
                                        <LogOut size={20} />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-gray-300 hover:text-white font-medium text-sm">Login</Link>
                                <Link to="/register" className="px-4 py-2 bg-wheel-orange hover:bg-orange-600 text-white rounded-lg font-medium text-sm transition shadow-lg shadow-orange-900/20">
                                    Join Now
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile Bottom Navigation */}
            <div className="md:hidden fixed bottom-0 left-0 w-full bg-card-bg/90 backdrop-blur-md border-t border-gray-900 flex justify-around items-center h-16 pb-safe-bottom px-2 z-50">
                <Link to="/feed" className="p-2 flex flex-col items-center gap-1 text-gray-400 hover:text-wheel-orange transition">
                    <User size={24} />
                    <span className="text-[10px] font-bold">Feed</span>
                </Link>
                <Link to="/search" className="p-2 flex flex-col items-center gap-1 text-gray-400 hover:text-wheel-orange transition">
                    <div className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center">
                        <div className="w-2 h-2 bg-current rounded-full" />
                    </div>
                    <span className="text-[10px] font-bold">Discover</span>
                </Link>
                <Link to="/add-car" className="p-2 -mt-8">
                    <div className="w-14 h-14 rounded-full bg-wheel-orange text-white flex items-center justify-center shadow-lg shadow-orange-900/40">
                        <span className="text-2xl font-bold mb-1">+</span>
                    </div>
                </Link>
                <Link to="/collection" className="p-2 flex flex-col items-center gap-1 text-gray-400 hover:text-wheel-orange transition">
                    <div className="w-6 h-6 border-2 border-current rounded-md" />
                    <span className="text-[10px] font-bold">Garage</span>
                </Link>
                <Link to="/profile" className="p-2 flex flex-col items-center gap-1 text-gray-400 hover:text-wheel-orange transition">
                    <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-800">
                        {user?.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" /> : null}
                    </div>
                    <span className="text-[10px] font-bold">Profile</span>
                </Link>
            </div>
        </nav>
    );
};

export default Navbar;
