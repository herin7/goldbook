import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, User, Shield, Info, FileText } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import toast from 'react-hot-toast';

const Settings = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        navigate('/login');
    };

    const menuItems = [
        {
            icon: User,
            label: 'Profile Information',
            desc: 'Name, Email, Shop details',
            action: () => toast('Profile editing coming soon!', { icon: '🚧' })
        },
        {
            icon: Shield,
            label: 'Security',
            desc: 'Password, Two-factor authentication',
            action: () => toast('Security settings coming soon!', { icon: '🚧' })

        },
        {
            icon: FileText,
            label: 'Reports',
            desc: 'View detailed business reports',
            action: () => navigate('/reports')
        },
        {
            icon: Info,
            label: 'About GoldBook',
            desc: 'Version 1.0.0',
            action: () => { }
        }
    ];

    return (
        <Layout title="Profile">
            <div className="space-y-6 pb-20">

                {/* User Profile Card */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-[#FF9F29]/10 flex items-center justify-center text-[#FF9F29] text-2xl font-bold">
                        {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
                        <p className="text-gray-500 text-sm">{user?.email}</p>
                        <span className="inline-block mt-2 px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600 font-medium uppercase tracking-wide">
                            {user?.role || 'User'}
                        </span>
                    </div>
                </div>

                {/* Menu Items */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {menuItems.map((item, index) => (
                        <div
                            key={index}
                            onClick={item.action}
                            className={`p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors cursor-pointer ${index !== menuItems.length - 1 ? 'border-b border-gray-50' : ''
                                }`}
                        >
                            <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500">
                                <item.icon className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-900">{item.label}</h3>
                                <p className="text-xs text-gray-500">{item.desc}</p>
                            </div>
                            <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                        </div>
                    ))}
                </div>

                {/* Logout Button */}
                <button
                    onClick={handleLogout}
                    className="w-full bg-red-50 text-red-600 font-semibold py-4 rounded-2xl border border-red-100 hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                >
                    <LogOut className="w-5 h-5" />
                    Logout
                </button>

                <p className="text-center text-gray-400 text-xs mt-8">
                    GoldBook App v1.0.0
                </p>
            </div>
        </Layout>
    );
};

export default Settings;
