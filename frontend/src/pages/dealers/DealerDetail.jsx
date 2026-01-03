import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { dealersAPI } from '../../services/api';
import { formatCurrency, formatWeight, formatDate, formatPhone } from '../../utils/formatters';
import { ENTRY_TYPE_LABELS } from '../../utils/constants';
import {
    ArrowLeft,
    Edit,
    Trash2,
    Plus,
    Phone,
    MapPin,
    FileText,
    Loader2,
    AlertCircle,
    MoreVertical,
    ArrowUpRight,
    ArrowDownLeft
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import toast from 'react-hot-toast';

const BalanceCard = ({ label, value, unit }) => {
    const isPositive = value > 0;
    const isZero = value === 0;

    return (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
            <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">{label}</p>
            <p className={`text-xl font-bold ${isZero ? 'text-gray-400' : isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {unit === '₹' ? formatCurrency(Math.abs(value)) : formatWeight(Math.abs(value))}
            </p>
            <span className={`text-[10px] font-medium mt-1 px-2 py-0.5 rounded-full ${isZero ? 'bg-gray-100 text-gray-500' :
                    isPositive ? 'bg-green-50 text-green-700' :
                        'bg-red-50 text-red-700'
                }`}>
                {isZero ? 'Settled' : isPositive ? 'We Owe' : 'To Receive'}
            </span>
        </div>
    );
};

const DealerDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [dealer, setDealer] = useState(null);
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const fetchDealer = async () => {
        try {
            setLoading(true);
            const [dealerRes, accountRes] = await Promise.all([
                dealersAPI.getOne(id),
                dealersAPI.getAccount(id, { limit: 20 })
            ]);
            setDealer(dealerRes.data.data);
            setEntries(accountRes.data.data.entries);
            setError(null);
        } catch (err) {
            console.error('Fetch dealer error:', err);
            setError('Failed to load dealer details');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDealer();
    }, [id]);

    const handleDelete = async () => {
        try {
            setDeleting(true);
            await dealersAPI.delete(id);
            toast.success('Dealer deleted successfully');
            navigate('/dealers');
        } catch (err) {
            console.error('Delete error:', err);
            toast.error('Failed to delete dealer');
        } finally {
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-[#F9F9F9]">
                <Loader2 className="w-8 h-8 animate-spin text-[#FF9F29]" />
            </div>
        );
    }

    if (error || !dealer) {
        return (
            <Layout title="Dealer Details" showBack={true}>
                <div className="flex flex-col items-center justify-center h-64 text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                    <p className="text-gray-500">{error || 'Dealer not found'}</p>
                    <Link to="/dealers" className="mt-4 text-[#FF9F29] font-bold">
                        Back to Dealers
                    </Link>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title={dealer.name} showBack={true} actionIcon={Edit} onAction={() => navigate(`/dealers/${id}/edit`)}>
            <div className="space-y-6 pb-20">

                {/* Dealer Info Card */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 relative">
                    <div className="flex items-start justify-between mb-4">
                        <div>
                            <span className="inline-block px-2 py-1 bg-yellow-50 text-yellow-700 text-xs font-bold rounded-lg uppercase tracking-wide mb-2">
                                {dealer.type}
                            </span>
                            {dealer.phone && (
                                <div className="flex items-center gap-2 text-gray-600 mb-1">
                                    <Phone className="w-4 h-4" />
                                    <a href={`tel:${dealer.phone}`} className="hover:text-[#FF9F29] underline decoration-dotted">{formatPhone(dealer.phone)}</a>
                                </div>
                            )}
                            {dealer.fullAddress && (
                                <div className="flex items-start gap-2 text-gray-500 text-sm">
                                    <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                                    <p className="line-clamp-2">{dealer.fullAddress}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <button
                        onClick={() => setShowDeleteModal(true)}
                        className="absolute bottom-4 right-4 p-2 text-red-400 hover:bg-red-50 rounded-full transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>

                {/* Balances */}
                <div>
                    <h3 className="text-sm font-bold text-gray-900 mb-3 ml-1">Current Balance</h3>
                    <div className="grid grid-cols-3 gap-3">
                        <BalanceCard
                            label="Gold"
                            value={dealer.balances?.fineGold || 0}
                            unit="g"
                        />
                        <BalanceCard
                            label="Silver"
                            value={dealer.balances?.fineSilver || 0}
                            unit="g"
                        />
                        <BalanceCard
                            label="Cash"
                            value={dealer.balances?.cash || 0}
                            unit="₹"
                        />
                    </div>
                </div>

                {/* Account History */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                        <h3 className="font-bold text-gray-900">Recent Transactions</h3>
                        <Link
                            to={`/entries/new?dealer=${id}`}
                            className="bg-[#FF9F29] text-white p-2 rounded-xl shadow-lg shadow-orange-200"
                        >
                            <Plus className="w-5 h-5" />
                        </Link>
                    </div>

                    {entries.length === 0 ? (
                        <div className="text-center py-10">
                            <FileText className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                            <p className="text-gray-400 text-sm">No transactions found</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {entries.map((entry) => (
                                <div
                                    key={entry._id}
                                    onClick={() => navigate(`/entries/${entry._id}`)}
                                    className="p-4 hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className={`p-1.5 rounded-lg ${entry.type.includes('Given') || entry.type.includes('Paid')
                                                    ? 'bg-red-50 text-red-600'
                                                    : 'bg-green-50 text-green-600'
                                                }`}>
                                                {entry.type.includes('Given') || entry.type.includes('Paid') ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 text-sm">{ENTRY_TYPE_LABELS[entry.type] || entry.type}</p>
                                                <p className="text-xs text-gray-400">{formatDate(entry.date)}</p>
                                            </div>
                                        </div>
                                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${entry.isFinalized ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                            {entry.isFinalized ? 'Done' : 'Draft'}
                                        </span>
                                    </div>

                                    <div className="flex justify-end gap-3 text-sm">
                                        {entry.fineGoldChange !== 0 && (
                                            <span className={`font-semibold ${entry.fineGoldChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {entry.fineGoldChange > 0 ? '+' : ''}{formatWeight(entry.fineGoldChange)} Au
                                            </span>
                                        )}
                                        {entry.fineSilverChange !== 0 && (
                                            <span className={`font-semibold ${entry.fineSilverChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {entry.fineSilverChange > 0 ? '+' : ''}{formatWeight(entry.fineSilverChange)} Ag
                                            </span>
                                        )}
                                        {entry.cashChange !== 0 && (
                                            <span className={`font-semibold ${entry.cashChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {formatCurrency(entry.cashChange)}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Delete Modal */}
                {showDeleteModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
                        <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl">
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Dealer?</h3>
                            <p className="text-gray-500 mb-6 text-sm leading-relaxed">
                                Are you sure you want to delete <span className="font-bold text-gray-800">{dealer.name}</span>? This action cannot be undone.
                            </p>
                            <div className="flex gap-3">
                                <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors">
                                    Cancel
                                </button>
                                <button onClick={handleDelete} disabled={deleting} className="flex-1 py-3 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 shadow-lg shadow-red-200 transition-colors flex items-center justify-center">
                                    {deleting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Delete'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default DealerDetail;
