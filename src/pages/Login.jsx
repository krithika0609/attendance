import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, User, Lock, AlertCircle } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode";
import { API_URL } from '../config';

const Login = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            await new Promise(resolve => setTimeout(resolve, 1000));

            if (username === 'admin' && password === 'admin') {
                const adminUser = {
                    id: 999, // Changed from 1 to 999 to avoid collision with Google Users
                    name: 'System Admin',
                    email: 'admin@sairam.edu',
                    picture: null // Default icon will show
                };
                localStorage.setItem('token', 'dummy-token');
                localStorage.setItem('user', JSON.stringify(adminUser));
                onLogin();
            } else {
                setError('Invalid username or password');
            }
        } catch (err) {
            setError(err.message || 'Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        setIsLoading(true);
        setError('');

        try {
            const decoded = jwtDecode(credentialResponse.credential);

            const googleUser = {
                email: decoded.email,
                name: decoded.name,
                picture: decoded.picture,
                googleId: decoded.sub
            };

            // Send to our backend to store/sync user
            const response = await fetch(`${API_URL}/auth/google`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(googleUser)
            });

            if (response.ok) {
                const userData = await response.json();
                localStorage.setItem('token', 'google-token-' + userData.googleId);
                localStorage.setItem('user', JSON.stringify(userData));
                onLogin();
            } else {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Server responded with ${response.status}`);
            }
        } catch (err) {
            setError('Google Sign-In failed: ' + err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-slate-50 font-sans overflow-hidden">
            {/* Left Side: Student Photo with Diagonal Cut */}
            <motion.div
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative hidden sm:block sm:w-[45%] lg:w-[55%] h-screen z-10 shadow-2xl overflow-hidden bg-turquoise-500/10"
                style={{
                    clipPath: 'polygon(0 0, 100% 0, 85% 100%, 0% 100%)',
                }}
            >
                <img
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop"
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                />
                {/* Fallback pattern in case image fails */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#14b8a6_1px,transparent_1px)] [background-size:20px_20px]" />
            </motion.div>

            {/* Right Side: Original Login Content */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 relative">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md bg-white p-10 rounded-[2.5rem] shadow-xl border border-slate-100 z-10"
                >
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-turquoise-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-turquoise-600">
                            <LogIn size={32} />
                        </div>
                        <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Welcome Back</h2>
                        <p className="text-slate-500 mt-2 font-medium">Sign in to manage student attendance</p>
                    </div>

                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="mb-6 p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl flex items-center space-x-3"
                            >
                                <AlertCircle size={18} />
                                <span className="text-sm font-semibold">{error}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-1.5">
                            <label className="block text-sm font-bold text-slate-700 ml-1">Username</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-turquoise-500 transition-colors" size={18} />
                                <input
                                    type="text"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter your username"
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-turquoise-500 focus:bg-white outline-none transition-all font-medium text-slate-800"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-sm font-bold text-slate-700 ml-1">Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-turquoise-500 transition-colors" size={18} />
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-turquoise-500 focus:bg-white outline-none transition-all font-medium text-slate-800"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-between px-1">
                            <label className="flex items-center space-x-2 cursor-pointer group">
                                <input type="checkbox" className="w-4 h-4 rounded-lg border-slate-300 text-turquoise-500 focus:ring-turquoise-500 transition-all" />
                                <span className="text-sm text-slate-500 group-hover:text-slate-700 transition-colors font-medium">Remember me</span>
                            </label>
                            <a href="#" className="text-sm font-bold text-turquoise-600 hover:text-turquoise-700 transition-colors">Forgot Password?</a>
                        </div>

                        <div className="space-y-4 pt-2">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-4 bg-turquoise-600 hover:bg-turquoise-700 text-white font-black rounded-2xl shadow-lg shadow-turquoise-500/20 transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center space-x-2 disabled:bg-slate-300 disabled:shadow-none disabled:translate-y-0"
                            >
                                {isLoading ? (
                                    <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <span>Sign In</span>
                                        <LogIn size={18} />
                                    </>
                                )}
                            </button>

                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-slate-200"></div>
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-4 bg-white text-slate-400 font-medium">Or continue with</span>
                                </div>
                            </div>

                            <div className="flex justify-center w-full">
                                <GoogleLogin
                                    onSuccess={handleGoogleSuccess}
                                    onError={() => setError('Google Sign-In failed')}
                                    useOneTap
                                    theme="outline"
                                    size="large"
                                    shape="rectangular"
                                    width="384"
                                />
                            </div>
                        </div>
                    </form>

                    <p className="text-center mt-8 text-slate-500 text-sm font-medium">
                        Don't have an account? <a href="#" className="font-bold text-turquoise-600 hover:underline underline-offset-4">Contact Admin</a>
                    </p>
                </motion.div>

                {/* Visual Glow Background on Right */}
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-turquoise-50 blur-[100px] rounded-full pointer-events-none z-0"></div>
            </div>
        </div>
    );
};

export default Login;
