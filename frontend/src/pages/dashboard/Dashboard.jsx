import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { reportsAPI } from '../../services/api';
import { formatWeight, formatCurrency, formatDate } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import {
    Bell,
    Search,
    TrendingUp,
    ChevronRight,
    Plus,
    ArrowUpRight,
    ArrowDownLeft,
    Loader2,
    Users,
    FileText
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { ENTRY_TYPE_LABELS } from '../../utils/constants';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await reportsAPI.getDashboard();
                setData(response.data.data);
            } catch (error) {
                console.error('Failed to fetch dashboard:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-[#F9F9F9]">
                <Loader2 className="w-8 h-8 animate-spin text-[#FF9F29]" />
            </div>
        );
    }

    const { rates, inventory, dealerStats, todayEntriesCount, recentEntries } = data || {};
    const goldBalance = inventory?.gold?.fineWeight || 0;

    return (
        <Layout title={null}>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between pt-2">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">Welcome, {user?.name?.split(' ')[0]}</h1>
                        <p className="text-xs text-gray-400">Your update for today</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link to="/products" className="p-2 rounded-full bg-white shadow-sm border border-gray-100 text-gray-600">
                            <Search size={20} />
                        </Link>
                        <button className="relative p-2 rounded-full bg-white shadow-sm border border-gray-100 text-gray-600">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                        </button>
                    </div>
                </div>

                {/* Portfolio Card */}
                <div className="card-gold-gradient shadow-xl rounded-3xl p-6 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <TrendingUp size={100} />
                    </div>

                    <div className="relative z-10">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <p className="text-yellow-100 text-xs font-medium mb-1 uppercase tracking-wider">Total Gold Stock</p>
                                <h2 className="text-4xl font-bold text-white tracking-tight">{formatWeight(goldBalance)}</h2>
                            </div>
                            <div className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-2 border border-white/10">
                                <TrendingUp size={16} className="text-white" />
                                <span className="text-xs font-bold text-white">Live</span>
                            </div>
                        </div>

                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-yellow-100 text-xs mb-1">Market Rate (24K)</p>
                                <p className="text-white font-bold text-lg">
                                    {rates?.goldRate24K ? formatCurrency(rates.goldRate24K) : 'N/A'}
                                    <span className="text-yellow-200 text-xs font-normal ml-1">/10g</span>
                                </p>
                            </div>
                            <Link to="/entries/new" className="bg-white text-[#FF9F29] px-6 py-3 rounded-2xl text-sm font-bold shadow-lg active:scale-95 transition-transform flex items-center gap-2">
                                <Plus size={18} />
                                New Entry
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between h-28">
                        <div className="flex justify-between items-start">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                                <Users size={20} />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">{dealerStats?.count || 0}</span>
                        </div>
                        <div>
                            <p className="font-bold text-gray-900 text-sm">Active Dealers</p>
                            <p className="text-xs text-gray-400">In your network</p>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between h-28">
                        <div className="flex justify-between items-start">
                            <div className="p-2 bg-green-50 text-green-600 rounded-xl">
                                <FileText size={20} />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">{todayEntriesCount || 0}</span>
                        </div>
                        <div>
                            <p className="font-bold text-gray-900 text-sm">Today's Entries</p>
                            <p className="text-xs text-gray-400">Transactions processed</p>
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div>
                    <div className="flex items-center justify-between mb-4 px-1">
                        <h3 className="font-bold text-gray-900 text-lg">Recent Activity</h3>
                        <Link to="/entries" className="text-[#FF9F29] text-xs font-bold hover:underline">View All</Link>
                    </div>

                    {recentEntries && recentEntries.length > 0 ? (
                        <div className="space-y-3">
                            {recentEntries.map((entry) => {
                                const isGiven = entry.type.includes('Given') || entry.type.includes('Paid');
                                return (
                                    <div
                                        key={entry._id}
                                        onClick={() => navigate(`/entries/${entry._id}`)}
                                        className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between active:bg-gray-50 transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isGiven ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                                                {isGiven ? <ArrowUpRight size={20} /> : <ArrowDownLeft size={20} />}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-gray-900 text-sm">{entry.dealer?.name || 'Unknown'}</h4>
                                                <p className="text-xs text-gray-500">{ENTRY_TYPE_LABELS[entry.type] || entry.type}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className={`font-bold text-sm ${isGiven ? 'text-red-600' : 'text-green-600'}`}>
                                                {entry.cashChange !== 0 ? formatCurrency(entry.cashChange) :
                                                    entry.fineGoldChange !== 0 ? formatWeight(entry.fineGoldChange) :
                                                        formatWeight(entry.fineSilverChange) + ' (Ag)'}
                                            </p>
                                            <p className="text-[10px] text-gray-400 font-medium">{formatDate(entry.date)}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-10 bg-white rounded-2xl border border-gray-100 border-dashed">
                            <p className="text-gray-400 text-sm">No recent activity</p>
                            <Link to="/entries/new" className="text-[#FF9F29] text-xs font-bold mt-2 inline-block">Start a transaction</Link>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;
