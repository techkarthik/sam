import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CompanyLogo from '../components/CompanyLogo';
import api from '../utils/api';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        // DEBUG: Alert the API URL to verify connection on mobile
        alert(`Connecting to Server: ${api.defaults.baseURL}`);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(username, password);

        if (result.success) {
            if (result.user.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/employee');
            }
        } else {
            setError(result.error);
            alert(`Login Failed: ${result.error}\n\nTechnical Details: ${JSON.stringify(result.details)}`);
        }

        setLoading(false);
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #004E89 0%, #1a5a8a 50%, #1A1A2E 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            position: 'relative'
        }}>
            {/* Background Pattern */}
            <div style={{
                position: 'absolute',
                inset: 0,
                opacity: 0.1,
                backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                backgroundSize: '40px 40px'
            }}></div>

            <div style={{ position: 'relative', width: '100%', maxWidth: '450px' }}>
                {/* Login Card */}
                <div style={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '16px',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
                    padding: '40px',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                }}>
                    {/* Logo and Header */}
                    <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                            <CompanyLogo className="w-16 h-16" showText={false} />
                        </div>
                        <h1 style={{ fontSize: '32px', fontWeight: 900, color: '#1A1A2E', marginBottom: '4px' }}>
                            SAKSCODE
                        </h1>
                        <p style={{ fontSize: '11px', fontWeight: 700, color: '#6b7280', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '16px' }}>
                            IT Solutions Pvt Ltd
                        </p>
                        <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#374151' }}>
                            Marketing Expense System
                        </h2>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div style={{
                            marginBottom: '24px',
                            padding: '12px',
                            background: '#fee2e2',
                            border: '1px solid #fecaca',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            color: '#991b1b'
                        }}>
                            <span style={{ fontSize: '14px', fontWeight: 500 }}>⚠️ {error}</span>
                        </div>
                    )}

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} style={{ marginBottom: '32px' }}>
                        <div style={{ marginBottom: '20px' }}>
                            <label className="label">Username</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="input-field"
                                placeholder="Enter your username"
                                required
                                autoFocus
                            />
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label className="label">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-field"
                                placeholder="Enter your password"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary"
                            style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                opacity: loading ? 0.5 : 1,
                                cursor: loading ? 'not-allowed' : 'pointer'
                            }}
                        >
                            {loading ? (
                                <>
                                    <div style={{
                                        width: '20px',
                                        height: '20px',
                                        border: '2px solid white',
                                        borderTopColor: 'transparent',
                                        borderRadius: '50%',
                                        animation: 'spin 1s linear infinite'
                                    }}></div>
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    🔐 Sign In
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* Footer */}
                <div style={{ textAlign: 'center', marginTop: '24px' }}>
                    <p style={{
                        fontSize: '14px',
                        fontWeight: 700,
                        color: 'rgba(255, 255, 255, 0.8)',
                        letterSpacing: '0.05em'
                    }}>
                        Secure • Reliable • Professional
                    </p>
                </div>
            </div>

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default Login;
