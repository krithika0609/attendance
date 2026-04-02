import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    CheckSquare,
    BarChart3,
    LogOut,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { useState } from 'react';
import { motion } from 'framer-motion';

const Sidebar = ({ onLogout }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Students', path: '/students', icon: Users },
        { name: 'Attendance', path: '/attendance', icon: CheckSquare },
        { name: 'Reports', path: '/reports', icon: BarChart3 },
    ];

    return (
        <motion.div
            animate={{ width: isCollapsed ? '80px' : '260px' }}
            className="h-full bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ease-in-out relative group"
        >
            <div className="p-6 flex items-center justify-between border-b border-slate-50 shrink-0">
                {!isCollapsed && (
                    <motion.h1
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-xl font-bold text-turquoise-600 tracking-tight"
                    >
                        Attendance<span className="text-slate-400 font-normal">Hub</span>
                    </motion.h1>
                )}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="p-1.5 rounded-lg bg-slate-50 text-slate-500 hover:bg-turquoise-50 hover:text-turquoise-600 transition-colors"
                >
                    {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                </button>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `
              flex items-center px-4 py-3 rounded-xl transition-all duration-200 group
              ${isActive
                                ? 'bg-turquoise-500 text-white shadow-lg shadow-turquoise-200'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-turquoise-600'}
            `}
                    >
                        <item.icon size={20} />
                        {!isCollapsed && (
                            <motion.span
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="ml-3 font-medium"
                            >
                                {item.name}
                            </motion.span>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-50 shrink-0 mb-2">
                <button
                    onClick={onLogout}
                    className="flex items-center w-full px-4 py-3 text-slate-600 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all duration-200"
                >
                    <LogOut size={20} />
                    {!isCollapsed && <span className="ml-3 font-medium">Logout</span>}
                </button>
            </div>
        </motion.div>
    );
};

export default Sidebar;
