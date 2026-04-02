import { useState, useRef, useEffect } from 'react';
import { Bell, Search, User, LogOut, Settings, ShieldCheck, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = ({ onLogout }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const dropdownRef = useRef(null);
    const notifyRef = useRef(null);

    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isNotifyOpen, setIsNotifyOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setUserData(JSON.parse(savedUser));
        }
    }, []);

    const pageTitle = location.pathname.split('/')[1] || 'Dashboard';

    const notifications = [
        { id: 1, type: 'success', text: 'Attendance marked for CSE-A', time: '5m ago', icon: CheckCircle2, color: 'emerald' },
        { id: 2, type: 'alert', text: '3 students flagged for low attendance', time: '1h ago', icon: AlertCircle, color: 'rose' },
        { id: 3, type: 'info', text: 'System backup completed successfully', time: '2h ago', icon: Clock, color: 'turquoise' },
    ];

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
            if (notifyRef.current && !notifyRef.current.contains(event.target)) {
                setIsNotifyOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
        }
    };

    return (
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 px-8 flex items-center justify-between sticky top-0 z-50">
            <h2 className="text-2xl font-bold capitalize text-slate-800">
                {pageTitle}
            </h2>

            <div className="flex items-center space-x-6">
                {pageTitle !== 'Dashboard' && (
                    <div className="relative hidden md:block">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search anything..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleSearch}
                            className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-full w-64 focus:ring-2 focus:ring-turquoise-500 transition-all text-sm outline-none"
                        />
                    </div>
                )}

                <div className="flex items-center space-x-4">
                    <div className="relative" ref={notifyRef}>
                        <button
                            onClick={() => setIsNotifyOpen(!isNotifyOpen)}
                            className={`p-2 rounded-full relative transition-all ${isNotifyOpen ? 'bg-slate-100 text-turquoise-600 scale-110' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            <Bell size={20} />
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
                        </button>

                        <AnimatePresence>
                            {isNotifyOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute right-0 mt-3 w-80 bg-white rounded-3xl border border-slate-100 shadow-2xl p-4 z-50"
                                >
                                    <div className="flex items-center justify-between mb-4 px-2">
                                        <h4 className="font-bold text-slate-800">Notifications</h4>
                                        <span className="text-[10px] font-bold text-turquoise-600 uppercase tracking-widest bg-turquoise-50 px-2 py-0.5 rounded">3 New</span>
                                    </div>
                                    <div className="space-y-2">
                                        {notifications.map(n => (
                                            <div key={n.id} className="flex items-start space-x-3 p-3 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group">
                                                <div className={`p-2 rounded-xl bg-${n.color}-50 text-${n.color}-600 group-hover:scale-110 transition-transform shadow-sm`}>
                                                    <n.icon size={16} />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-xs font-bold text-slate-700 leading-tight">{n.text}</p>
                                                    <p className="text-[10px] text-slate-400 mt-1 font-medium">{n.time}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <button className="w-full mt-4 py-2 text-[11px] font-bold text-slate-400 hover:text-turquoise-600 uppercase tracking-widest transition-colors">
                                        View All Activity
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="relative" ref={dropdownRef}>
                        <div
                            className="flex items-center space-x-3 pl-4 border-l border-slate-100 cursor-pointer group"
                            onClick={() => setIsProfileOpen(!isProfileOpen)}
                        >
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-semibold text-slate-800 leading-none group-hover:text-turquoise-600 transition-colors">
                                    {userData?.name || 'Admin User'}
                                </p>
                                <p className="text-xs text-slate-400 mt-1">
                                    {userData?.email || 'Administrator'}
                                </p>
                            </div>
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all overflow-hidden ${isProfileOpen ? 'bg-turquoise-500 text-white translate-y-[-2px]' : 'bg-turquoise-100 text-turquoise-600 group-hover:bg-turquoise-200'}`}>
                                {userData?.picture ? (
                                    <img src={userData.picture} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <User size={20} />
                                )}
                            </div>
                        </div>

                        <AnimatePresence>
                            {isProfileOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute right-0 mt-3 w-64 bg-white rounded-3xl border border-slate-100 shadow-2xl p-4 z-50 overflow-hidden"
                                >
                                    <div className="p-4 bg-slate-50 rounded-2xl mb-3">
                                        <div className="flex items-center space-x-3 mb-3">
                                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-turquoise-600 shadow-sm border border-slate-100">
                                                <ShieldCheck size={20} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-turquoise-600 uppercase tracking-wider">Super Admin</p>
                                                <p className="text-[10px] text-slate-400 font-medium">Full System Access</p>
                                            </div>
                                        </div>
                                        <div className="h-0.5 w-full bg-slate-200 rounded-full overflow-hidden">
                                            <div className="h-full bg-turquoise-500 w-full" />
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <button
                                            onClick={() => { setIsProfileOpen(false); navigate('/profile'); }}
                                            className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors group"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center group-hover:bg-white border border-transparent group-hover:border-slate-100 transition-all">
                                                <User size={16} />
                                            </div>
                                            <span className="text-sm font-semibold">My Profile</span>
                                        </button>
                                        <button
                                            onClick={() => { setIsProfileOpen(false); navigate('/settings'); }}
                                            className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors group"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center group-hover:bg-white border border-transparent group-hover:border-slate-100 transition-all">
                                                <Settings size={16} />
                                            </div>
                                            <span className="text-sm font-semibold">Account Settings</span>
                                        </button>
                                        <div className="h-px bg-slate-100 my-2 mx-2" />
                                        <button
                                            onClick={onLogout}
                                            className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-rose-50 text-rose-500 transition-all group"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center group-hover:bg-white border border-transparent group-hover:border-rose-100 transition-all">
                                                <LogOut size={16} />
                                            </div>
                                            <span className="text-sm font-bold">Sign Out</span>
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
