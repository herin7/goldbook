import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { entriesAPI } from '../../services/api';
import { formatCurrency, formatWeight, formatDate } from '../../utils/formatters';
import { ENTRY_TYPE_LABELS } from '../../utils/constants';
import {
    Plus,
    Search,
    Filter,
    FileText,
    Loader2,
    AlertCircle,
    Calendar,
    ArrowUpRight,
    ArrowDownLeft
} from 'lucide-react';
import Layout from '../../components/layout/Layout';

const EntryList = () => {
    const navigate = useNavigate();
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    const fetchEntries = async () => {
        try {
            setLoading(true);
            const params = { limit: 50 };
            if (filterType) params.type = filterType;
            if (search) params.search = search;

            const response = await entriesAPI.getAll(params);
            setEntries(response.data.data);
            setError(null);
        } catch (err) {
            console.error('Fetch entries error:', err);
            setError('Failed to load entries');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(fetchEntries, 300);
        return () => clearTimeout(timer);
    }, [filterType, search]);

    const getTypeColor = (type) => {
        if (type.includes('Given') || type.includes('Paid') || type.includes('Sale')) {
            return 'text-red-600 bg-red-50';
        }
        if (type.includes('Taken') || type.includes('Received') || type.includes('Purchase')) {
            return 'text-green-600 bg-green-50';
        }
        return 'text-blue-600 bg-blue-50';
    };

    const handleAddClick = () => navigate('/entries/new');

    return (
        <Layout title="Entries" actionIcon={Plus} onAction={handleAddClick}>
            <div className="space-y-6 pb-20">

                {/* Search & Filters */}
                <div className="sticky top-[73px] z-30 bg-[#F9F9F9] pt-2 pb-2">
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search party or status..."
                                className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#FF9F29] shadow-sm"
                            />
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`px-3 rounded-xl border flex items-center justify-center transition-colors ${showFilters
                                    ? 'bg-[#FF9F29] border-[#FF9F29] text-white'
                                    : 'bg-white border-gray-200 text-gray-600'
                                }`}
                        >
                            <Filter className="w-5 h-5" />
                        </button>
                    </div>

                    {showFilters && (
                        <div className="flex flex-wrap gap-2 animate-fade-in mt-2 pb-2">
                            <button
                                onClick={() => setFilterType('')}
                                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${!filterType
                                        ? 'bg-gray-800 text-white'
                                        : 'bg-white border border-gray-200 text-gray-600'
                                    }`}
                            >
                                All
                            </button>
                            {Object.entries(ENTRY_TYPE_LABELS).map(([value, label]) => (
                                <button
                                    key={value}
                                    onClick={() => setFilterType(value)}
                                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${filterType === value
                                            ? 'bg-[#FF9F29] text-white shadow-md'
                                            : 'bg-white border border-gray-200 text-gray-600'
                                        }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Entries List */}
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <Loader2 className="w-8 h-8 animate-spin text-[#FF9F29]" />
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center h-64 text-center">
                        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                        <p className="text-gray-500">{error}</p>
                        <button onClick={fetchEntries} className="mt-4 text-[#FF9F29] font-semibold">
                            Try Again
                        </button>
                    </div>
                ) : entries.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-center px-4">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <FileText className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">No entries yet</h3>
                        <p className="text-gray-500 mb-6 text-sm">Start recording your transactions.</p>
                        <button onClick={handleAddClick} className="btn-primary w-auto px-8">
                            <Plus className="w-4 h-4 mr-2" />
                            New Entry
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {entries.map((entry) => (
                            <div
                                key={entry._id}
                                onClick={() => navigate(`/entries/${entry._id}`)}
                                className="card group hover:shadow-md cursor-pointer transition-all border border-transparent hover:border-gray-200"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getTypeColor(entry.type)}`}>
                                            {entry.type.includes('Given') || entry.type.includes('Paid') ? (
                                                <ArrowUpRight className="w-5 h-5" />
                                            ) : (
                                                <ArrowDownLeft className="w-5 h-5" />
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-gray-900 text-base">
                                                    {entry.dealer?.name || 'Unknown'}
                                                </span>
                                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${entry.isFinalized ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                                    }`}>
                                                    {entry.isFinalized ? 'Done' : 'Draft'}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
                                                <span className="font-medium">{ENTRY_TYPE_LABELS[entry.type] || entry.type}</span>
                                                <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    {formatDate(entry.date)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        {entry.fineGoldChange !== 0 && (
                                            <p className={`text-sm font-bold ${entry.fineGoldChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {entry.fineGoldChange > 0 ? '+' : ''}{formatWeight(entry.fineGoldChange)} Au
                                            </p>
                                        )}
                                        {entry.fineSilverChange !== 0 && (
                                            <p className={`text-sm font-bold ${entry.fineSilverChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {entry.fineSilverChange > 0 ? '+' : ''}{formatWeight(entry.fineSilverChange)} Ag
                                            </p>
                                        )}
                                        {entry.cashChange !== 0 && (
                                            <p className={`text-sm font-bold ${entry.cashChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {formatCurrency(entry.cashChange)}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default EntryList;
