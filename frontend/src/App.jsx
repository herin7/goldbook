import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/dashboard/Dashboard';
import DealerList from './pages/dealers/DealerList';
import DealerDetail from './pages/dealers/DealerDetail';
import DealerForm from './pages/dealers/DealerForm';
import EntryList from './pages/entries/EntryList';
import EntryDetail from './pages/entries/EntryDetail';
import EntryForm from './pages/entries/EntryForm';
import ProductList from './pages/products/ProductList';
import ProductForm from './pages/products/ProductForm';
import Reports from './pages/reports/Reports';
import Settings from './pages/settings/Settings';

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Layout is now handled by individual pages to allow custom headers/layouts
  return children;
};

// Public Route (redirects to dashboard if logged in)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-[#FF9F29] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// App Routes
const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* Protected routes */}
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

      {/* Dealers */}
      <Route path="/dealers" element={<ProtectedRoute><DealerList /></ProtectedRoute>} />
      <Route path="/dealers/new" element={<ProtectedRoute><DealerForm /></ProtectedRoute>} />
      <Route path="/dealers/:id" element={<ProtectedRoute><DealerDetail /></ProtectedRoute>} />
      <Route path="/dealers/:id/edit" element={<ProtectedRoute><DealerForm /></ProtectedRoute>} />

      {/* Entries */}
      <Route path="/entries" element={<ProtectedRoute><EntryList /></ProtectedRoute>} />
      <Route path="/entries/new" element={<ProtectedRoute><EntryForm /></ProtectedRoute>} />
      <Route path="/entries/:id" element={<ProtectedRoute><EntryDetail /></ProtectedRoute>} />
      <Route path="/entries/:id/edit" element={<ProtectedRoute><EntryForm /></ProtectedRoute>} />

      {/* Reports */}
      <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />

      {/* Products */}
      <Route path="/products" element={<ProtectedRoute><ProductList /></ProtectedRoute>} />
      <Route path="/products/new" element={<ProtectedRoute><ProductForm /></ProtectedRoute>} />
      <Route path="/products/:id/edit" element={<ProtectedRoute><ProductForm /></ProtectedRoute>} />

      {/* Settings */}
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#FFFFFF',
              color: '#1A1A1A',
              border: '1px solid #E5E7EB',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            },
            success: {
              iconTheme: {
                primary: '#10B981',
                secondary: '#FFFFFF'
              }
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#FFFFFF'
              }
            }
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
