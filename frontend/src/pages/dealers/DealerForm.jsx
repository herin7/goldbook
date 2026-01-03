import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { dealersAPI } from '../../services/api';
import { DEALER_TYPES } from '../../utils/constants';
import { Loader2, Save, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout';

const DealerForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);

    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        type: 'Dealer',
        phone: '',
        altPhone: '',
        email: '',
        address: {
            street: '',
            city: '',
            state: '',
            pincode: ''
        },
        gstin: '',
        pan: '',
        openingBalances: {
            fineGold: 0,
            fineSilver: 0,
            cash: 0
        },
        notes: ''
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isEdit) {
            fetchDealer();
        }
    }, [id]);

    const fetchDealer = async () => {
        try {
            const response = await dealersAPI.getOne(id);
            const dealer = response.data.data;
            setFormData({
                name: dealer.name || '',
                type: dealer.type || 'Dealer',
                phone: dealer.phone || '',
                altPhone: dealer.altPhone || '',
                email: dealer.email || '',
                address: dealer.address || { street: '', city: '', state: '', pincode: '' },
                gstin: dealer.gstin || '',
                pan: dealer.pan || '',
                openingBalances: dealer.openingBalances || { fineGold: 0, fineSilver: 0, cash: 0 },
                notes: dealer.notes || ''
            });
        } catch (err) {
            console.error('Fetch dealer error:', err);
            toast.error('Failed to load dealer');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: { ...prev[parent], [child]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (formData.phone && !/^[6-9]\d{9}$/.test(formData.phone)) {
            newErrors.phone = 'Enter valid 10-digit mobile number';
        }

        if (formData.gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.gstin.toUpperCase())) {
            newErrors.gstin = 'Enter valid GST number';
        }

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
                gstin: formData.gstin.toUpperCase(),
                pan: formData.pan.toUpperCase()
            };

            if (isEdit) {
                await dealersAPI.update(id, data);
                toast.success('Dealer updated successfully');
            } else {
                await dealersAPI.create(data);
                toast.success('Dealer created successfully');
            }

            navigate('/dealers');
        } catch (err) {
            console.error('Save dealer error:', err);
            toast.error(err.response?.data?.message || 'Failed to save dealer');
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
        <Layout title={isEdit ? 'Edit Dealer' : 'Add Dealer'} showBack={true}>
            <div className="max-w-2xl mx-auto pb-20">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                        <h3 className="font-bold text-gray-900 mb-4 text-lg">Basic Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="label-text block mb-1">Name <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                                    placeholder="Dealer / Party name"
                                />
                                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                            </div>

                            <div>
                                <label className="label-text block mb-1">Type</label>
                                <div className="relative">
                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleChange}
                                        className="input-field appearance-none"
                                    >
                                        {Object.values(DEALER_TYPES).map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="label-text block mb-1">Phone</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className={`input-field ${errors.phone ? 'border-red-500' : ''}`}
                                    placeholder="10-digit mobile"
                                />
                                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Address */}
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                        <h3 className="font-bold text-gray-900 mb-4 text-lg">Address</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="label-text block mb-1">Street Address</label>
                                <input
                                    type="text"
                                    name="address.street"
                                    value={formData.address.street}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="Street address"
                                />
                            </div>
                            <div>
                                <label className="label-text block mb-1">City</label>
                                <input
                                    type="text"
                                    name="address.city"
                                    value={formData.address.city}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="City"
                                />
                            </div>
                            <div>
                                <label className="label-text block mb-1">State</label>
                                <input
                                    type="text"
                                    name="address.state"
                                    value={formData.address.state}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="State"
                                />
                            </div>
                            <div>
                                <label className="label-text block mb-1">Pincode</label>
                                <input
                                    type="text"
                                    name="address.pincode"
                                    value={formData.address.pincode}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="6-digit pincode"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Tax Info */}
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                        <h3 className="font-bold text-gray-900 mb-4 text-lg">Tax Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="label-text block mb-1">GSTIN</label>
                                <input
                                    type="text"
                                    name="gstin"
                                    value={formData.gstin}
                                    onChange={handleChange}
                                    className={`input-field uppercase ${errors.gstin ? 'border-red-500' : ''}`}
                                    placeholder="22AAAAA0000A1Z5"
                                />
                                {errors.gstin && <p className="text-red-500 text-xs mt-1">{errors.gstin}</p>}
                            </div>
                            <div>
                                <label className="label-text block mb-1">PAN</label>
                                <input
                                    type="text"
                                    name="pan"
                                    value={formData.pan}
                                    onChange={handleChange}
                                    className="input-field uppercase"
                                    placeholder="AAAAA0000A"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Opening Balances (only for new dealers) */}
                    {!isEdit && (
                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-2 text-lg">Opening Balances</h3>
                            <p className="text-gray-400 text-xs mb-4">
                                Enter positive values (+ve) if we have to pay them (Credit). <br />
                                Enter negative values (-ve) if they have to pay us (Debit).
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="label-text block mb-1">Fine Gold (g)</label>
                                    <input
                                        type="number"
                                        step="0.001"
                                        name="openingBalances.fineGold"
                                        value={formData.openingBalances.fineGold}
                                        onChange={handleChange}
                                        className="input-field"
                                    />
                                </div>
                                <div>
                                    <label className="label-text block mb-1">Fine Silver (g)</label>
                                    <input
                                        type="number"
                                        step="0.001"
                                        name="openingBalances.fineSilver"
                                        value={formData.openingBalances.fineSilver}
                                        onChange={handleChange}
                                        className="input-field"
                                    />
                                </div>
                                <div>
                                    <label className="label-text block mb-1">Cash (₹)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        name="openingBalances.cash"
                                        value={formData.openingBalances.cash}
                                        onChange={handleChange}
                                        className="input-field"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Notes */}
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                        <label className="font-bold text-gray-900 mb-2 block text-lg">Notes</label>
                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            rows={3}
                            className="input-field resize-none h-24"
                            placeholder="Any additional notes..."
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => navigate('/dealers')}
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
                                    {isEdit ? 'Save Changes' : 'Create Dealer'}
                                </div>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
};

export default DealerForm;
