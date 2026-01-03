import { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';
import { formatCurrency, formatWeight } from '../../utils/formatters';
import {
    BarChart3,
    Users,
    FileText,
    TrendingUp,
    Loader2,
    AlertCircle,
    ArrowUpRight,
    ArrowDownLeft
} from 'lucide-react';
import Layout from '../../components/layout/Layout';

const StatCard = ({ icon: Icon, label, value, subLabel, color = 'blue' }) => (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between h-full">
        <div className="flex items-start justify-between mb-3">
            <div>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">{label}</p>
                <h3 className="text-xl font-bold text-gray-900 mt-1">{value}</h3>
            </div>
            <div className={`p-2 rounded-xl ${color === 'gold' ? 'bg-orange-50 text-[#FF9F29]' : 'bg-gray-50 text-gray-500'}`}>
                <Icon className="w-5 h-5" />
            </div>
        </div>
        {subLabel && <p className="text-xs text-gray-400 font-medium">{subLabel}</p>}
    </div>
);

const Reports = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [outstanding, setOutstanding] = useState(null);
    const [stockReport, setStockReport] = useState(null);

    const fetchReports = async () => {
        try {
            setLoading(true);
            const [outstandingRes, stockRes] = await Promise.all([
                reportsAPI.getOutstanding(),
                reportsAPI.getStock()
            ]);
            setOutstanding(outstandingRes.data);
            setStockReport(stockRes.data.data);
            setError(null);
        } catch (err) {
            console.error('Fetch reports error:', err);
            setError('Failed to load reports');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-[#F9F9F9]">
                <Loader2 className="w-8 h-8 animate-spin text-[#FF9F29]" />
            </div>
        );
    }

    if (error) {
        return (
            <Layout title="Reports" showBack={true}>
                <div className="flex flex-col items-center justify-center h-64 text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                    <p className="text-gray-500">{error}</p>
                    <button onClick={fetchReports} className="mt-4 text-[#FF9F29] font-bold">
                        Try Again
                    </button>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Reports" showBack={true}>
            <div className="space-y-6 pb-20">

                {/* Stock Summary Section */}
                <section>
                    <h2 className="text-lg font-bold text-gray-900 mb-4 px-1">Stock Overview</h2>
                    <div className="grid grid-cols-2 gap-3">
                        <StatCard
                            icon={TrendingUp}
                            label="Gold Stock"
                            value={formatWeight(stockReport?.shopStock?.gold?.fineWeight || 0)}
                            subLabel="Fine Weight"
                            color="gold"
                        />
                        <StatCard
                            icon={TrendingUp}
                            label="Silver Stock"
                            value={formatWeight(stockReport?.shopStock?.silver?.fineWeight || 0)}
                            subLabel="Fine Weight"
                            color="gray"
                        />
                        <div className="col-span-2">
                            <StatCard
                                icon={BarChart3}
                                label="Net Cash Position"
                                value={formatCurrency(stockReport?.netPosition?.cash || 0)}
                                subLabel="Total receivables from market"
                                color="gold"
                            />
                        </div>
                    </div>
                </section>

                {/* Outstanding Section */}
                <section>
                    <h2 className="text-lg font-bold text-gray-900 mb-4 px-1">Market Outstanding</h2>

                    {/* Totals Pills */}
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide mb-2">
                        <div className="bg-gray-900 text-white px-4 py-2 rounded-xl whitespace-nowrap">
                            <p className="text-xs text-gray-400">Total Gold</p>
                            <p className="font-bold">{formatWeight(outstanding?.totals?.fineGold || 0)}</p>
                        </div>
                        <div className="bg-white border border-gray-200 px-4 py-2 rounded-xl whitespace-nowrap">
                            <p className="text-xs text-gray-500">Total Silver</p>
                            <p className="font-bold text-gray-900">{formatWeight(outstanding?.totals?.fineSilver || 0)}</p>
                        </div>
                        <div className="bg-white border border-gray-200 px-4 py-2 rounded-xl whitespace-nowrap">
                            <p className="text-xs text-gray-500">Total Cash</p>
                            <p className="font-bold text-gray-900">{formatCurrency(outstanding?.totals?.cash || 0)}</p>
                        </div>
                    </div>

                    {/* Dealers List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="font-bold text-gray-900">Dealer Balances</h3>
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-lg font-medium">
                                {outstanding?.count || 0} Parties
                            </span>
                        </div>

                        {outstanding?.data?.length > 0 ? (
                            <div className="divide-y divide-gray-100">
                                {outstanding.data.map((dealer) => (
                                    <div key={dealer.id} className="p-4 hover:bg-gray-50 transition-colors">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="font-bold text-gray-900">{dealer.name}</div>
                                            <span className="text-[10px] uppercase bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded font-bold tracking-wider">
                                                {dealer.type}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 text-sm">
                                            {dealer.balances.fineGold !== 0 && (
                                                <div className="flex flex-col">
                                                    <span className="text-xs text-gray-400">Gold</span>
                                                    <span className={`font-semibold ${dealer.balances.fineGold > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {formatWeight(dealer.balances.fineGold)}
                                                    </span>
                                                </div>
                                            )}
                                            {dealer.balances.fineSilver !== 0 && (
                                                <div className="flex flex-col">
                                                    <span className="text-xs text-gray-400">Silver</span>
                                                    <span className={`font-semibold ${dealer.balances.fineSilver > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {formatWeight(dealer.balances.fineSilver)}
                                                    </span>
                                                </div>
                                            )}
                                            {dealer.balances.cash !== 0 && (
                                                <div className="flex flex-col">
                                                    <span className="text-xs text-gray-400">Cash</span>
                                                    <span className={`font-semibold ${dealer.balances.cash > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {formatCurrency(dealer.balances.cash)}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-10">
                                <Users className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                                <p className="text-gray-400 text-sm">No outstanding balances</p>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </Layout>
    );
};

export default Reports;
