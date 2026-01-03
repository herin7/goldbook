import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { entriesAPI } from '../../services/api';
import { formatCurrency, formatWeight, formatDate } from '../../utils/formatters';
import { ENTRY_TYPE_LABELS } from '../../utils/constants';
import {
    ArrowLeft,
    Edit,
    Trash2,
    Calendar,
    User,
    FileText,
    Loader2,
    AlertCircle,
    ArrowUpRight,
    ArrowDownLeft
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import toast from 'react-hot-toast';

const EntryDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [entry, setEntry] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const fetchEntry = async () => {
            try {
                setLoading(true);
                const response = await entriesAPI.getOne(id);
                setEntry(response.data);
                setError(null);
            } catch (err) {
                console.error('Fetch entry error:', err);
                setError('Failed to load entry details');
            } finally {
                setLoading(false);
            }
        };

        fetchEntry();
    }, [id]);

    const handleDelete = async () => {
        try {
            setDeleting(true);
            await entriesAPI.delete(id);
            toast.success('Entry deleted successfully');
            navigate('/entries');
        } catch (err) {
            console.error('Delete error:', err);
            toast.error('Failed to delete entry');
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

    if (error || !entry) {
        return (
            <Layout title="Entry Details" showBack={true}>
                <div className="flex flex-col items-center justify-center h-64 text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                    <p className="text-gray-500">{error || 'Entry not found'}</p>
                    <button onClick={() => navigate('/entries')} className="mt-4 text-[#FF9F29] font-bold">
                        Back to Entries
                    </button>
                </div>
            </Layout>
        );
    }

    const isGiven = entry.type.includes('Given') || entry.type.includes('Paid');

    return (
        <Layout title="Entry Details" showBack={true} actionIcon={Edit} onAction={() => navigate(`/entries/${id}/edit`)}>
            <div className="space-y-6 pb-20">

                {/* Header Card */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 relative overflow-hidden">
                    <div className={`absolute top-0 right-0 p-3 rounded-bl-2xl ${isGiven ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                        {isGiven ? <ArrowUpRight className="w-6 h-6" /> : <ArrowDownLeft className="w-6 h-6" />}
                    </div>

                    <div className="mb-4">
                        <span className={`inline-block px-2 py-1 rounded-lg text-xs font-bold uppercase tracking-wide mb-2 ${isGiven ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                            {ENTRY_TYPE_LABELS[entry.type] || entry.type}
                        </span>
                        <h2 className="text-xl font-bold text-gray-900">{entry.dealer?.name || 'Unknown Dealer'}</h2>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {formatDate(entry.date)}
                            </div>
                            <div className="flex items-center gap-1">
                                <span className={`w-2 h-2 rounded-full ${entry.isFinalized ? 'bg-green-500' : 'bg-yellow-500'}`} />
                                {entry.isFinalized ? 'Finalized' : 'Draft'}
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 mt-4 pt-4 border-t border-gray-50">
                        <button
                            onClick={() => setShowDeleteModal(true)}
                            className="text-red-500 text-sm font-semibold flex items-center gap-1 hover:text-red-600"
                        >
                            <Trash2 className="w-4 h-4" />
                            Delete Entry
                        </button>
                    </div>
                </div>

                {/* Items List */}
                {entry.items && entry.items.length > 0 && (
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-3 ml-1">Items ({entry.items.length})</h3>
                        <div className="space-y-3">
                            {entry.items.map((item, index) => (
                                <div key={index} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <p className="font-bold text-gray-900">{item.product?.name || 'Item'}</p>
                                            <p className="text-xs text-gray-500">
                                                {item.metalType} • {item.purity}% • {item.quantity} pcs
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-mono font-medium text-gray-900">{formatWeight(item.grossWeight)}g</p>
                                            <p className="text-xs text-gray-400">Gross Wt</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-50 text-sm">
                                        <div>
                                            <span className="text-gray-400 text-xs">Fine Weight</span>
                                            <p className="font-semibold text-gray-700">{formatWeight(item.fineWeight)}</p>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-gray-400 text-xs">Labour</span>
                                            <p className="font-semibold text-gray-700">{formatCurrency(item.labourAmount)}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Summary Card */}
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-5 shadow-lg text-white">
                    <h3 className="font-bold mb-4 opacity-90">Transaction Totals</h3>

                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between items-center py-2 border-b border-gray-700">
                            <span className="text-gray-400">Total Gross Weight</span>
                            <span className="font-mono">{formatWeight(entry.totalGrossWeight)}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-gray-700">
                            <span className="text-gray-400">Total Fine Weight</span>
                            <span className="font-mono text-[#FF9F29] font-bold">{formatWeight(entry.fineGoldChange || entry.fineSilverChange)}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-gray-700">
                            <span className="text-gray-400">Total Labour</span>
                            <span className="font-mono">{formatCurrency(entry.totalLabour)}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                            <span className="text-gray-400">Net Cash Amount</span>
                            <span className="font-bold text-xl">{formatCurrency(entry.cashChange)}</span>
                        </div>
                    </div>

                    {entry.narration && (
                        <div className="mt-4 pt-4 border-t border-gray-700">
                            <p className="text-xs text-gray-500 mb-1">Narration</p>
                            <p className="text-sm italic opacity-80">"{entry.narration}"</p>
                        </div>
                    )}
                </div>

                {/* Delete Modal */}
                {showDeleteModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
                        <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl">
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Entry?</h3>
                            <p className="text-gray-500 mb-6 text-sm leading-relaxed">
                                Are you sure you want to delete this entry? This will revert any balance changes made to the dealer's account.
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

export default EntryDetail;
