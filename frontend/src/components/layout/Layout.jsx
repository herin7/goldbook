import { Link, useLocation } from 'react-router-dom';
import { Home, Compass, Repeat, User, ChevronLeft, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const BottomNavigation = () => {
    const location = useLocation();

    const navItems = [
        { path: '/', icon: Home, label: 'Home' },
        { path: '/dealers', icon: Compass, label: 'Explore' }, // Using Dealers as Explore for now
        { path: '/entries', icon: Repeat, label: 'Transact' }, // Entries as Transactions
        { path: '/settings', icon: User, label: 'Profile' },
    ];

    return (
        <nav className="bottom-nav">
            {navItems.map((item) => {
                const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
                const Icon = item.icon;

                return (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`nav-item ${isActive ? 'active' : ''}`}
                    >
                        <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                        <span>{item.label}</span>
                    </Link>
                );
            })}
        </nav>
    );
};

const TopBar = ({ title, showBack = false, actionIcon: ActionIcon = null, onAction }) => {
    return (
        <header className="fixed top-0 left-0 right-0 bg-white/90 backdrop-blur-md z-40 px-5 py-4 flex items-center justify-between border-b border-gray-100">
            <div className="flex items-center gap-3">
                {showBack && (
                    <button onClick={() => window.history.back()} className="text-gray-800">
                        <ChevronLeft size={24} />
                    </button>
                )}
            </div>

            <h1 className="text-[17px] font-semibold text-center flex-1 text-gray-900">
                {title || 'GoldBook'}
            </h1>

            <div className="flex items-center gap-3">
                {ActionIcon ? (
                    <button onClick={onAction} className="text-gray-800">
                        <ActionIcon size={24} />
                    </button>
                ) : (
                    <div className="w-6" /> /* Spacer to balance layout */
                )}
            </div>
        </header>
    );
};

const Layout = ({ children, title = "GoldBook", showBack = false, actionIcon }) => {
    return (
        <div className="min-h-screen bg-[#F9F9F9] pb-24">
            {/* 
          We might not always want the fixed top bar in the layout itself if pages customization is needed,
          but for consistency we'll default it here. Use a prop to hide if needed.
      */}
            {!showBack && !title ? null : (
                <TopBar title={title} showBack={showBack} actionIcon={actionIcon} />
            )}

            {/* Main Content */}
            <main className={`p-5 ${title ? 'pt-20' : ''} animate-fade-in`}>
                {children}
            </main>

            <BottomNavigation />
        </div>
    );
};

export default Layout;
