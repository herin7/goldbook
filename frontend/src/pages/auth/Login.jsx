import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';

const Login = () => {
    const navigate = useNavigate();
    const { login, error } = useAuth();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [localError, setLocalError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setLocalError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setLocalError('');

        const result = await login(formData.email, formData.password);

        if (result.success) {
            navigate('/');
        } else {
            setLocalError(result.error);
        }

        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-white flex flex-col px-6 py-8">
            {/* Header */}
            <div className="mb-8 pt-4">
                <button onClick={() => navigate(-1)} className="text-gray-800 mb-6">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="h1 mb-2">Login</h1>
                <p className="body-text text-gray-500">Welcome back to GoldBook</p>
            </div>

            {/* Error Message */}
            {(localError || error) && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-500 text-sm flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    {localError || error}
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-5">
                <div className="space-y-1">
                    <label className="label-text">Email Address</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="Enter your email"
                        required
                    />
                </div>

                <div className="space-y-1">
                    <label className="label-text">Password</label>
                    <div className="relative">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="input-field"
                            placeholder="Enter your password"
                            style={{ paddingRight: '40px' }}
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>
                </div>

                <div className="flex items-center justify-end">
                    <Link to="/forgot-password" className="text-sm font-medium text-[#FF9F29]">
                        Forgot Password?
                    </Link>
                </div>

                <div className="mt-auto mb-6">
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin mr-2" size={20} />
                        ) : 'Log In'}
                    </button>

                    <p className="text-center mt-6 text-gray-500 text-sm">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-[#FF9F29] font-semibold">
                            Create account
                        </Link>
                    </p>
                </div>
            </form>

            {/* Demo Notice */}
            <div className="text-center pb-4">
                <p className="text-xs text-gray-400 bg-gray-50 py-2 px-4 rounded-full inline-block">
                    Demo: rajesh@goldbook.com / password123
                </p>
            </div>
        </div>
    );
};

export default Login;
