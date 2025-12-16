import { Link, useLocation } from 'react-router-dom';
import { Home, Car, Plus, Search, User } from 'lucide-react';

const BottomNav = () => {
    const location = useLocation();

    // Simple helper to check active state
    const isActive = (path) => location.pathname === path;
    const baseClass = "flex flex-col items-center justify-center w-full h-full transition-all duration-200 mt-2";
    const activeClass = "text-wheel-orange";
    const inactiveClass = "text-gray-500 hover:text-gray-300";

    return (
        <nav className="fixed bottom-0 left-0 w-full h-16 bg-card-bg/95 backdrop-blur-xl border-t border-gray-900 pb-safe z-50 md:hidden flex justify-around items-end pb-2">
            <Link to="/feed" className={`${baseClass} ${isActive('/feed') ? activeClass : inactiveClass}`}>
                <Home strokeWidth={isActive('/feed') ? 2.5 : 2} size={24} />
            </Link>

            <Link to="/collection" className={`${baseClass} ${isActive('/collection') ? activeClass : inactiveClass}`}>
                <div className="relative">
                    <Car strokeWidth={isActive('/collection') ? 2.5 : 2} size={24} />
                </div>
            </Link>

            <Link to="/add-car" className="flex flex-col items-center justify-center -mt-8">
                <div className="w-14 h-14 bg-wheel-orange rounded-full flex items-center justify-center shadow-lg shadow-orange-500/20 text-white transform active:scale-95 transition-all outline outline-4 outline-dark-bg">
                    <Plus size={32} strokeWidth={2.5} />
                </div>
            </Link>

            <Link to="/search" className={`${baseClass} ${isActive('/search') ? activeClass : inactiveClass}`}>
                <Search strokeWidth={isActive('/search') ? 2.5 : 2} size={24} />
            </Link>

            <Link to="/profile" className={`${baseClass} ${isActive('/profile') ? activeClass : inactiveClass}`}>
                <User strokeWidth={isActive('/profile') ? 2.5 : 2} size={24} />
            </Link>
        </nav>
    );
};

export default BottomNav;
