import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productsAPI } from '../../services/api';
import { formatCurrency, formatWeight } from '../../utils/formatters';
import { Plus, Search, Tag, Edit, Trash2, Package, Layers, AlertCircle, Loader2 } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import toast from 'react-hot-toast';

const ProductCard = ({ product, onEdit }) => {
    return (
        <div className="card group cursor-pointer hover:shadow-lg transition-all duration-200">
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center">
                        <Package className="w-6 h-6 text-[#FF9F29]" />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900 text-lg group-hover:text-[#FF9F29] transition-colors">
                            {product.name}
                        </h3>
                        <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">
                            {product.category}
                        </p>
                    </div>
                </div>
                <button
                    onClick={(e) => { e.stopPropagation(); onEdit(product._id); }}
                    className="p-2 text-gray-400 hover:text-[#FF9F29] hover:bg-orange-50 rounded-full transition-colors"
                >
                    <Edit className="w-4 h-4" />
                </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3">
                <div>
                    <p className="text-xs text-gray-400 mb-0.5">Purity</p>
                    <p className="text-sm font-semibold text-gray-900">{product.purity}%</p>
                </div>
                <div>
                    <p className="text-xs text-gray-400 mb-0.5">VA/Wastage</p>
                    <p className="text-sm font-semibold text-gray-900">{product.wastagePercentage}%</p>
                </div>
            </div>

            {/* Quick Stats or Tags could go here */}
            {product.description && (
                <p className="text-xs text-gray-400 mt-3 line-clamp-1">{product.description}</p>
            )}
        </div>
    );
};

const ProductList = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const params = {};
            if (search) params.search = search;

            const response = await productsAPI.getAll(params);
            setProducts(response.data.data);
            setError(null);
        } catch (err) {
            console.error('Fetch products error:', err);
            setError('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(fetchProducts, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const handleAddClick = () => navigate('/products/new');
    const handleEdit = (id) => navigate(`/products/${id}/edit`);

    return (
        <Layout title="Products" actionIcon={Plus} onAction={handleAddClick}>
            <div className="space-y-6 pb-20">

                {/* Search */}
                <div className="sticky top-[73px] z-30 bg-[#F9F9F9] pt-2 pb-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search Catalogue..."
                            className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#FF9F29] shadow-sm"
                        />
                    </div>
                </div>

                {/* Categories Pills (Mocked for now, could be dynamic) */}
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {['All', 'Chains', 'Bangles', 'Rings', 'Necklaces'].map((cat, i) => (
                        <button
                            key={cat}
                            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${i === 0
                                    ? 'bg-[#FF9F29] text-white shadow-md'
                                    : 'bg-white border border-gray-200 text-gray-600'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Grid */}
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <Loader2 className="w-8 h-8 animate-spin text-[#FF9F29]" />
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center h-64 text-center">
                        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                        <p className="text-gray-500">{error}</p>
                        <button onClick={fetchProducts} className="mt-4 text-[#FF9F29] font-semibold">
                            Try Again
                        </button>
                    </div>
                ) : products.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-center px-4">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <Tag className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">No products found</h3>
                        <p className="text-gray-500 mb-6 text-sm">
                            Add items to your catalogue to manage inventory easier.
                        </p>
                        {!search && (
                            <button onClick={handleAddClick} className="btn-primary w-auto px-8">
                                <Plus className="w-4 h-4 mr-2" />
                                Add Product
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {products.map((product) => (
                            <ProductCard
                                key={product._id}
                                product={product}
                                onEdit={handleEdit}
                            />
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default ProductList;
