import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, KeyRound, Mail } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed');
        }
    };

    return (
        <div className="flex bg-background min-h-screen items-center justify-center p-4 relative overflow-hidden">
            {/* Decorative gradient orb */}
            <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none animate-pulse-slow"></div>

            <div className="card w-full max-w-md p-8 animate-slide-up z-10 glass-effect relative">
                <div className="flex flex-col items-center mb-8">
                    <div className="p-3 bg-primary/10 rounded-full mb-4">
                        <LogIn className="w-8 h-8 text-primary" />
                    </div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primaryHover bg-clip-text text-transparent">
                        Welcome Back
                    </h1>
                    <p className="text-textMuted mt-2">Sign in to your AI processing dashboard</p>
                </div>

                {error && (
                    <div className="bg-danger/10 border border-danger/50 text-danger p-3 rounded-lg mb-6 text-sm flex items-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="relative group">
                        <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-textMuted group-focus-within:text-primary transition-colors" />
                        <input
                            type="email"
                            placeholder="Email address"
                            className="input-field pl-10 h-12"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="relative group">
                        <KeyRound className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-textMuted group-focus-within:text-primary transition-colors" />
                        <input
                            type="password"
                            placeholder="Password"
                            className="input-field pl-10 h-12"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn-primary w-full h-12 text-lg mt-4 flex items-center justify-center">
                        Sign In
                    </button>
                </form>

                <div className="mt-6 text-center text-textMuted">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-primary hover:underline font-medium">
                        Register here
                    </Link>
                </div>
            </div>
        </div>
    );
}
