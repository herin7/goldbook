import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { entriesAPI, dealersAPI, productsAPI, ratesAPI } from '../../services/api';
import { calculateItemValues } from '../../utils/calculations';
import { formatCurrency, formatWeight } from '../../utils/formatters';
import { ENTRY_TYPES, ENTRY_TYPE_LABELS, METALS, CARATS } from '../../utils/constants';
import {
    ArrowLeft,
    Plus,
    Trash2,
    Loader2,
    Save,
    Calculator,
    Package
} from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout';

const EntryForm = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const preselectedDealer = searchParams.get('dealer');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [dealers, setDealers] = useState([]);
    const [products, setProducts] = useState([]);
    const [currentRate, setCurrentRate] = useState(null);

    const [formData, setFormData] = useState({
        dealer: preselectedDealer || '',
        date: new Date().toISOString().split('T')[0],
        type: ENTRY_TYPES.GOLD_GIVEN,
        narration: '',
        items: [createEmptyItem()]
    });

    function createEmptyItem() {
        return {
            id: Date.now(),
            product: '',
            productName: '',
            metal: METALS.GOLD,
            pieces: 1,
            grossWeight: '',
            netWeight: '',
            carat: '22K',
            labourRate: '',
            labourRateType: 'PerGram',
            fineWeight: 0,
            metalValue: 0,
            labourAmount: 0,
            totalAmount: 0
        };
    }

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [dealersRes, productsRes, ratesRes] = await Promise.all([
                    dealersAPI.getAll({ limit: 100 }),
                    productsAPI.getAll({ limit: 100 }),
                    ratesAPI.getToday()
                ]);

                setDealers(dealersRes.data.data);
                setProducts(productsRes.data.data);
                setCurrentRate(ratesRes.data.data);
            } catch (err) {
                console.error('Fetch data error:', err);
                toast.error('Failed to load form data');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleItemChange = (index, field, value) => {
        setFormData(prev => {
            const newItems = [...prev.items];
            newItems[index] = { ...newItems[index], [field]: value };

            // Auto-fill product details
            if (field === 'product' && value) {
                const product = products.find(p => p._id === value);
                if (product) {
                    newItems[index].productName = product.name;
                    newItems[index].metal = product.metal;
                    newItems[index].carat = product.carat || '22K';
                    newItems[index].labourRate = product.defaultLabourRate || '';
                    newItems[index].labourRateType = product.labourRateType || 'PerGram';
                }
            }

            // Calculate values when weight or carat changes
            if (['netWeight', 'grossWeight', 'carat', 'labourRate', 'metal'].includes(field)) {
                const item = newItems[index];
                const rate = item.metal === METALS.GOLD
                    ? currentRate?.goldRate24K || 0
                    : currentRate?.silverRate || 0;

                const calculated = calculateItemValues(item, rate, item.metal);
                newItems[index] = { ...newItems[index], ...calculated };
            }

            return { ...prev, items: newItems };
        });
    };

    const addItem = () => {
        setFormData(prev => ({
            ...prev,
            items: [...prev.items, createEmptyItem()]
        }));
    };

    const removeItem = (index) => {
        if (formData.items.length === 1) return;
        setFormData(prev => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index)
        }));
    };

    const calculateTotals = () => {
        return formData.items.reduce((acc, item) => ({
            totalGrossWeight: acc.totalGrossWeight + (parseFloat(item.grossWeight) || 0),
            totalFineWeight: acc.totalFineWeight + (item.fineWeight || 0),
            totalMetalValue: acc.totalMetalValue + (item.metalValue || 0),
            totalLabour: acc.totalLabour + (item.labourAmount || 0),
            grandTotal: acc.grandTotal + (item.totalAmount || 0)
        }), {
            totalGrossWeight: 0,
            totalFineWeight: 0,
            totalMetalValue: 0,
            totalLabour: 0,
            grandTotal: 0
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.dealer) {
            toast.error('Please select a dealer');
            return;
        }

        if (!formData.items.some(i => i.grossWeight || i.netWeight)) {
            toast.error('Please add at least one item with weight');
            return;
        }

        try {
            setSaving(true);

            const response = await entriesAPI.create({
                dealer: formData.dealer,
                date: formData.date,
                type: formData.type,
                narration: formData.narration,
                items: formData.items.filter(i => i.grossWeight || i.netWeight).map(item => ({
                    product: item.product || undefined,
                    productName: item.productName,
                    metal: item.metal,
                    pieces: parseInt(item.pieces) || 1,
                    grossWeight: parseFloat(item.grossWeight) || 0,
                    netWeight: parseFloat(item.netWeight) || parseFloat(item.grossWeight) || 0,
                    carat: item.carat,
                    labourRate: parseFloat(item.labourRate) || 0,
                    labourRateType: item.labourRateType
                }))
            });

            toast.success('Entry created successfully');
            navigate('/entries'); // Redirect to list instead of detail for now
        } catch (err) {
            console.error('Create entry error:', err);
            toast.error(err.response?.data?.message || 'Failed to create entry');
        } finally {
            setSaving(false);
        }
    };

    const totals = calculateTotals();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-[#F9F9F9]">
                <Loader2 className="w-8 h-8 animate-spin text-[#FF9F29]" />
            </div>
        );
    }

    return (
        <Layout title="New Entry" showBack={true}>
            <div className="max-w-4xl mx-auto pb-20">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="label-text block mb-1">Dealer / Party *</label>
                                <div className="relative">
                                    <select
                                        name="dealer"
                                        value={formData.dealer}
                                        onChange={handleChange}
                                        className="input-field appearance-none"
                                        required
                                    >
                                        <option value="">Select dealer...</option>
                                        {dealers.map(dealer => (
                                            <option key={dealer._id} value={dealer._id}>
                                                {dealer.name} ({dealer.type})
                                            </option>
                                        ))}
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="label-text block mb-1">Entry Type *</label>
                                <div className="relative">
                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleChange}
                                        className="input-field appearance-none"
                                    >
                                        {Object.entries(ENTRY_TYPE_LABELS).map(([value, label]) => (
                                            <option key={value} value={value}>{label}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="label-text block mb-1">Date</label>
                                <input
                                    type="date"
                                    name="date"
                                    value={formData.date}
                                    onChange={handleChange}
                                    className="input-field"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Items */}
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-gray-900 text-lg">Transaction Items</h3>
                            <div className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded">
                                Rate: ₹{currentRate?.goldRate24K?.toLocaleString() || 0}/10g (Au) |
                                ₹{currentRate?.silverRate?.toLocaleString() || 0}/kg (Ag)
                            </div>
                        </div>

                        <div className="space-y-4">
                            {formData.items.map((item, index) => (
                                <div key={item.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100 relative group">
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                        <div className="col-span-2">
                                            <label className="label-text text-xs mb-1 block">Product</label>
                                            <div className="relative">
                                                <select
                                                    value={item.product}
                                                    onChange={(e) => handleItemChange(index, 'product', e.target.value)}
                                                    className="input-field text-sm"
                                                >
                                                    <option value="">Select or type...</option>
                                                    {products.map(product => (
                                                        <option key={product._id} value={product._id}>
                                                            {product.name} ({product.metal})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="label-text text-xs mb-1 block">Metal</label>
                                            <select
                                                value={item.metal}
                                                onChange={(e) => handleItemChange(index, 'metal', e.target.value)}
                                                className="input-field text-sm"
                                            >
                                                {Object.values(METALS).map(metal => (
                                                    <option key={metal} value={metal}>{metal}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="label-text text-xs mb-1 block">Carat</label>
                                            <select
                                                value={item.carat}
                                                onChange={(e) => handleItemChange(index, 'carat', e.target.value)}
                                                className="input-field text-sm"
                                                disabled={item.metal !== METALS.GOLD}
                                            >
                                                {Object.keys(CARATS).map(carat => (
                                                    <option key={carat} value={carat}>{carat}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="label-text text-xs mb-1 block">Pieces</label>
                                            <input
                                                type="number"
                                                value={item.pieces}
                                                onChange={(e) => handleItemChange(index, 'pieces', e.target.value)}
                                                className="input-field text-sm"
                                                min="1"
                                            />
                                        </div>

                                        <div>
                                            <label className="label-text text-xs mb-1 block">Gross Wt (g)</label>
                                            <input
                                                type="number"
                                                step="0.001"
                                                value={item.grossWeight}
                                                onChange={(e) => handleItemChange(index, 'grossWeight', e.target.value)}
                                                className="input-field text-sm font-medium"
                                                placeholder="0.000"
                                            />
                                        </div>

                                        <div>
                                            <label className="label-text text-xs mb-1 block">Net Wt (g)</label>
                                            <input
                                                type="number"
                                                step="0.001"
                                                value={item.netWeight}
                                                onChange={(e) => handleItemChange(index, 'netWeight', e.target.value)}
                                                className="input-field text-sm"
                                                placeholder="Same as gross"
                                            />
                                        </div>

                                        <div>
                                            <label className="label-text text-xs mb-1 block">Labour</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={item.labourRate}
                                                onChange={(e) => handleItemChange(index, 'labourRate', e.target.value)}
                                                className="input-field text-sm"
                                                placeholder="0.00"
                                            />
                                        </div>
                                    </div>

                                    {/* Calculated values */}
                                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
                                        <div className="flex flex-wrap gap-4 text-xs">
                                            <span className="text-gray-500">
                                                Fine: <span className="text-[#B71C1C] font-semibold">{formatWeight(item.fineWeight)}</span>
                                            </span>
                                            <span className="text-gray-500">
                                                Metal Val: <span className="text-gray-900 font-medium">{formatCurrency(item.metalValue)}</span>
                                            </span>
                                            <span className="text-gray-500">
                                                Labour: <span className="text-gray-900 font-medium">{formatCurrency(item.labourAmount)}</span>
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="font-bold text-gray-900 text-sm">
                                                {formatCurrency(item.totalAmount)}
                                            </span>
                                            {formData.items.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(index)}
                                                    className="p-1 text-red-500 hover:bg-red-50 rounded"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={addItem}
                            className="mt-4 w-full py-3 border border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-[#FF9F29] hover:text-[#FF9F29] transition-colors flex items-center justify-center font-medium"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Item
                        </button>
                    </div>

                    {/* Totals */}
                    <div className="card-gold-gradient p-5 rounded-2xl shadow-lg">
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
                            <div>
                                <p className="text-yellow-100/80 text-xs mb-1">Gross Weight</p>
                                <p className="text-lg font-bold text-white">{formatWeight(totals.totalGrossWeight)}</p>
                            </div>
                            <div>
                                <p className="text-yellow-100/80 text-xs mb-1">Fine Weight</p>
                                <p className="text-lg font-bold text-white">{formatWeight(totals.totalFineWeight)}</p>
                            </div>
                            <div>
                                <p className="text-yellow-100/80 text-xs mb-1">Metal Value</p>
                                <p className="text-lg font-bold text-white">{formatCurrency(totals.totalMetalValue)}</p>
                            </div>
                            <div>
                                <p className="text-yellow-100/80 text-xs mb-1">Labour</p>
                                <p className="text-lg font-bold text-white">{formatCurrency(totals.totalLabour)}</p>
                            </div>
                            <div className="col-span-2 md:col-span-1 border-t md:border-t-0 border-white/20 pt-2 md:pt-0 mt-2 md:mt-0">
                                <p className="text-yellow-100/80 text-xs mb-1">Grand Total</p>
                                <p className="text-xl font-black text-white">{formatCurrency(totals.grandTotal)}</p>
                            </div>
                        </div>
                    </div>

                    {/* Narration */}
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                        <label className="font-bold text-gray-900 mb-2 block">Narration / Notes</label>
                        <textarea
                            name="narration"
                            value={formData.narration}
                            onChange={handleChange}
                            rows={2}
                            className="input-field resize-none h-20"
                            placeholder="Any additional notes..."
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => navigate('/entries')}
                            className="btn-secondary flex-1 border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="btn-primary flex-1 bg-[#FF9F29] hover:bg-[#F57C00] text-white"
                        >
                            {saving ? (
                                <div className="flex items-center justify-center">
                                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                                    Creating...
                                </div>
                            ) : (
                                <div className="flex items-center justify-center">
                                    <Save className="w-5 h-5 mr-2" />
                                    Create Entry
                                </div>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
};

export default EntryForm;
