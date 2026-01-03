import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productsAPI } from '../../services/api';
import { Loader2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout';

const ProductForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);

    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        purity: 91.6,
        wastagePercentage: 0,
        description: ''
    });
    const [errors, setErrors] = useState({});

    // Predefined categories for suggestion
    const CATEGORIES = ['Chains', 'Bangles', 'Rings', 'Necklaces', 'Earrings', 'Coins', 'Bars'];

    useEffect(() => {
        if (isEdit) {
            fetchProduct();
        }
    }, [id]);

    const fetchProduct = async () => {
        try {
            const response = await productsAPI.getOne(id);
            const product = response.data.data;
            setFormData({
                name: product.name || '',
                category: product.category || '',
                purity: product.purity || 91.6,
                wastagePercentage: product.wastagePercentage || 0,
                description: product.description || ''
            });
        } catch (err) {
            console.error('Fetch product error:', err);
            toast.error('Failed to load product');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!formData.category.trim()) newErrors.category = 'Category is required';
        if (!formData.purity || formData.purity <= 0 || formData.purity > 100) newErrors.purity = 'Valid purity % required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        try {
            setSaving(true);
            const data = {
                ...formData,
                purity: parseFloat(formData.purity),
                wastagePercentage: parseFloat(formData.wastagePercentage)
            };

            if (isEdit) {
                await productsAPI.update(id, data);
                toast.success('Product updated');
            } else {
                await productsAPI.create(data);
                toast.success('Product created');
            }
            navigate('/products');
        } catch (err) {
            console.error('Save product error:', err);
            toast.error('Failed to save product');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-[#F9F9F9]">
                <Loader2 className="w-8 h-8 animate-spin text-[#FF9F29]" />
            </div>
        );
    }

    return (
        <Layout title={isEdit ? 'Edit Product' : 'New Product'} showBack={true}>
            <div className="max-w-xl mx-auto pb-20">
                <form onSubmit={handleSubmit} className="space-y-6">

                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-5">
                        <h3 className="font-bold text-gray-900 text-lg">Product Details</h3>

                        <div>
                            <label className="label-text block mb-1">Product Name <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                                placeholder="e.g. Kerala Design Necklace"
                            />
                            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                        </div>

                        <div>
                            <label className="label-text block mb-1">Category <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <input
                                    type="text"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    className={`input-field ${errors.category ? 'border-red-500' : ''}`}
                                    placeholder="Select or type category"
                                    list="categories"
                                />
                                <datalist id="categories">
                                    {CATEGORIES.map(cat => <option key={cat} value={cat} />)}
                                </datalist>
                            </div>
                            {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="label-text block mb-1">Purity (%)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    name="purity"
                                    value={formData.purity}
                                    onChange={handleChange}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="label-text block mb-1">Wastage (VA) %</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    name="wastagePercentage"
                                    value={formData.wastagePercentage}
                                    onChange={handleChange}
                                    className="input-field"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="label-text block mb-1">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={3}
                                className="input-field resize-none h-24"
                                placeholder="Optional details..."
                            />
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => navigate('/products')}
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
                                    Saving...
                                </div>
                            ) : (
                                <div className="flex items-center justify-center">
                                    <Save className="w-5 h-5 mr-2" />
                                    {isEdit ? 'Save Changes' : 'Create Product'}
                                </div>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
};

export default ProductForm;
