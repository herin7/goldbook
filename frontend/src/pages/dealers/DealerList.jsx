import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { dealersAPI } from '../../services/api';
import { formatCurrency, formatWeight, formatPhone } from '../../utils/formatters';
import { DEALER_TYPES } from '../../utils/constants';
import {
    Plus,
    Search,
    Filter,
    Users,
    Phone,
    ChevronRight,
    Loader2,
    AlertCircle
} from 'lucide-react';
import Layout from '../../components/layout/Layout';

const DealerCard = ({ dealer, onClick }) => {
    const getBalanceColor = (value) => {
        if (value === 0) return 'text-gray-400';
        return value > 0 ? 'text-green-600' : 'text-red-600';
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'Dealer': return 'bg-orange-100 text-orange-700';
            case 'Customer': return 'bg-green-100 text-green-700';
            case 'JobWorker': return 'bg-blue-100 text-blue-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div
            onClick={onClick}
            className="card cursor-pointer hover:shadow-lg transition-shadow duration-200 group border border-transparent hover:border-gray-200"
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center border border-orange-100">
                        <span className="text-xl font-bold text-[#FF9F29]">
                            {dealer.name.charAt(0).toUpperCase()}
                        </span>
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900 text-lg group-hover:text-[#FF9F29] transition-colors">
                            {dealer.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getTypeColor(dealer.type)}`}>
                                {dealer.type}
                            </span>
                            {dealer.phone && (
                                <span className="text-xs text-gray-500 flex items-center gap-1">
                                    <Phone className="w-3 h-3" />
                                    {formatPhone(dealer.phone)}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-[#FF9F29] transition-colors" />
            </div>

            {/* Balances */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-100">
                <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Gold</p>
                    <p className={`text-sm font-bold ${getBalanceColor(dealer.balances?.fineGold)}`}>
                        {formatWeight(dealer.balances?.fineGold || 0)}
                    </p>
                </div>
                <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Silver</p>
                    <p className={`text-sm font-bold ${getBalanceColor(dealer.balances?.fineSilver)}`}>
                        {formatWeight(dealer.balances?.fineSilver || 0)}
                    </p>
                </div>
                <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Cash</p>
                    <p className={`text-sm font-bold ${getBalanceColor(dealer.balances?.cash)}`}>
                        {formatCurrency(dealer.balances?.cash || 0, false)}
                    </p>
                </div>
            </div>
        </div>
    );
};

const DealerList = () => {
    const navigate = useNavigate();
    const [dealers, setDealers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    const fetchDealers = async () => {
        try {
            setLoading(true);
            const params = {};
            if (search) params.search = search;
            if (filterType) params.type = filterType;

            const response = await dealersAPI.getAll(params);
            setDealers(response.data.data);
            setError(null);
        } catch (err) {
            console.error('Fetch dealers error:', err);
            setError('Failed to load dealers');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(fetchDealers, 300);
        return () => clearTimeout(timer);
    }, [search, filterType]);

    // Action button for the top bar
    const handleAddClick = () => navigate('/dealers/new');

    return (
        <Layout title="Dealers & Parties" actionIcon={Plus} onAction={handleAddClick}>
            <div className="space-y-6 pb-20">

                {/* Search & Filters */}
                <div className="flex flex-col gap-3 sticky top-[73px] z-30 bg-[#F9F9F9] pt-2 pb-2">
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search Name/Phone..."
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

                    {/* Filter Options */}
                    {showFilters && (
                        <div className="flex flex-wrap gap-2 animate-fade-in pb-2">
                            <button
                                onClick={() => setFilterType('')}
                                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${!filterType
                                        ? 'bg-gray-800 text-white'
                                        : 'bg-white border border-gray-200 text-gray-600'
                                    }`}
                            >
                                All
                            </button>
                            {Object.values(DEALER_TYPES).map((type) => (
                                <button
                                    key={type}
                                    onClick={() => setFilterType(type)}
                                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${filterType === type
                                            ? 'bg-[#FF9F29] text-white shadow-md'
                                            : 'bg-white border border-gray-200 text-gray-600'
                                        }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Dealers Grid */}
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <Loader2 className="w-8 h-8 animate-spin text-[#FF9F29]" />
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center h-64 text-center">
                        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                        <p className="text-gray-500">{error}</p>
                        <button onClick={fetchDealers} className="mt-4 text-[#FF9F29] font-semibold">
                            Try Again
                        </button>
                    </div>
                ) : dealers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-center px-4">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <Users className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">No dealers found</h3>
                        <p className="text-gray-500 mb-6 text-sm">
                            {search ? 'Try a different search term' : 'Add your first dealer to get started'}
                        </p>
                        {!search && (
                            <button onClick={handleAddClick} className="btn-primary w-auto px-8">
                                <Plus className="w-4 h-4 mr-2" />
                                Add Dealer
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {dealers.map((dealer) => (
                            <DealerCard
                                key={dealer._id}
                                dealer={dealer}
                                onClick={() => navigate(`/dealers/${dealer._id}`)}
                            />
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default DealerList;
