import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    UserPlus,
    UserCheck,
    UserX,
    TrendingUp,
    CalendarDays,
    ArrowUpRight,
    ArrowDownRight,
    CheckSquare
} from 'lucide-react';
import { api } from '../api';

const StatCard = ({ title, value, icon: Icon, trend, color, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
    >
        <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-2xl bg-${color}-50 text-${color}-600 group-hover:scale-110 transition-transform`}>
                <Icon size={24} />
            </div>
            {trend !== undefined && (
                <div className={`flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${trend >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                    {trend >= 0 ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
                    {Math.abs(trend)}%
                </div>
            )}
        </div>
        <p className="text-slate-500 text-sm font-medium">{title}</p>
        <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{value}</h3>
    </motion.div>
);

const QuickAction = ({ title, icon: Icon, color, delay, onClick }) => (
    <motion.button
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay }}
        onClick={onClick}
        className="flex flex-col items-center justify-center p-6 bg-white border border-slate-100 rounded-3xl hover:bg-turquoise-50 hover:border-turquoise-100 transition-all group w-full"
    >
        <div className={`p-4 rounded-2xl bg-${color}-50 text-${color}-600 mb-3 group-hover:scale-110 transition-transform`}>
            <Icon size={28} />
        </div>
        <span className="font-bold text-slate-700 text-sm">{title}</span>
    </motion.button>
);

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalStudents: 0,
        todayPresent: 0,
        todayAbsent: 0,
        avgAttendance: 0
    });
    const [isLoading, setIsLoading] = useState(true);
    const [recentLogs, setRecentLogs] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setIsLoading(true);
        try {
            // 1. Fetch students for total count
            const students = await api.get('/students') || [];
            const totalCount = Array.isArray(students) ? students.length : 0;

            // 2. Fetch today's attendance
            const localToday = new Date().toISOString().split('T')[0];
            let todayAttendance = [];
            try {
                todayAttendance = await api.get(`/attendance?date=${localToday}`);
            } catch (e) {
                console.warn("Today's attendance fetch failed:", e);
            }

            // 3. Fetch overall statistics for lifetime average
            let lifetimeAvg = 0;
            try {
                const statsMap = await api.get('/attendance/stats');
                if (statsMap) {
                    const values = Object.values(statsMap);
                    if (values.length > 0) {
                        // Extract percentages from the object { studentId: { percentage, ... } }
                        const percentages = values.map(v => (v && typeof v === 'object') ? (v.percentage || 0) : (v || 0));
                        lifetimeAvg = Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length);
                    }
                }
            } catch (e) {
                console.warn("Stats API failed:", e);
            }

            const presentCount = Array.isArray(todayAttendance) ? todayAttendance.filter(a => a.status === 'PRESENT').length : 0;
            const absentCount = Array.isArray(todayAttendance) ? todayAttendance.filter(a => a.status === 'ABSENT').length : 0;

            setStats({
                totalStudents: totalCount,
                todayPresent: presentCount,
                todayAbsent: absentCount,
                avgAttendance: lifetimeAvg
            });

            // Calculate "Recent Activity" by grouping today's records by department
            if (Array.isArray(todayAttendance) && todayAttendance.length > 0) {
                const deptMap = {};
                todayAttendance.forEach(record => {
                    const student = students.find(s => s.id === record.studentId);
                    if (student) {
                        const dept = student.department || student.dept || 'General';
                        if (!deptMap[dept]) deptMap[dept] = { present: 0, absent: 0, section: student.section || 'A' };
                        if (record.status === 'PRESENT') deptMap[dept].present++;
                        else deptMap[dept].absent++;
                    }
                });

                const logs = Object.entries(deptMap).map(([dept, data]) => ({
                    dept,
                    section: data.section,
                    time: 'Today',
                    present: data.present,
                    absent: data.absent
                })).slice(0, 3);

                setRecentLogs(logs);
            } else {
                setRecentLogs([]);
            }

        } catch (err) {
            console.error("Dashboard primary fetch error:", err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-8 pb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Students"
                    value={isLoading ? "..." : stats.totalStudents.toLocaleString()}
                    icon={Users}
                    color="turquoise"
                    delay={0.1}
                />
                <StatCard
                    title="Today Present"
                    value={isLoading ? "..." : stats.todayPresent}
                    icon={UserCheck}
                    color="emerald"
                    delay={0.2}
                />
                <StatCard
                    title="Today Absent"
                    value={isLoading ? "..." : stats.todayAbsent}
                    icon={UserX}
                    color="rose"
                    delay={0.3}
                />
                <StatCard
                    title="Overall Avg"
                    value={isLoading ? "..." : `${stats.avgAttendance}%`}
                    icon={TrendingUp}
                    color="amber"
                    delay={0.4}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm"
                    >
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-slate-800">Department Activity (Today)</h3>
                            <button className="text-turquoise-600 font-bold text-sm hover:underline" onClick={fetchDashboardData}>Refresh</button>
                        </div>

                        <div className="space-y-6">
                            {isLoading ? (
                                [1, 2, 3].map(i => <div key={i} className="h-20 bg-slate-50 animate-pulse rounded-2xl" />)
                            ) : recentLogs.length > 0 ? (
                                recentLogs.map((log, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors cursor-pointer group">
                                        <div className="flex items-center space-x-4">
                                            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-400 group-hover:text-turquoise-500 transition-colors shadow-sm">
                                                <CalendarDays size={20} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800">
                                                    {log.dept} Department
                                                </p>
                                                <p className="text-xs text-slate-400 font-medium mt-0.5">
                                                    Section {log.section} • {log.time}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-emerald-600">{log.present} Present</p>
                                            <p className="text-xs text-rose-500 font-medium">{log.absent} Absent</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-10 text-center text-slate-400 italic">No attendance marked yet for today.</div>
                            )}
                        </div>
                    </motion.div>
                </div>

                <div className="space-y-8">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-turquoise-600 p-8 rounded-[2rem] text-white shadow-xl shadow-turquoise-200 relative overflow-hidden"
                    >
                        <div className="relative z-10">
                            <h3 className="text-xl font-bold mb-2">System Status</h3>
                            <p className="text-turquoise-100 text-sm mb-6 leading-relaxed">
                                {isLoading ? "Updating system status..." : stats.totalStudents > 0
                                    ? `Live tracking active. Showing data for ${stats.totalStudents} enrolled students.`
                                    : "No students currently enrolled in the system."}
                            </p>
                            <button className="w-full py-3 bg-white text-turquoise-600 font-bold rounded-xl hover:bg-turquoise-50 transition-colors" onClick={() => navigate('/reports')}>View Reports</button>
                        </div>
                        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
                    </motion.div>

                    <div className="grid grid-cols-2 gap-4">
                        <QuickAction
                            title="Add Student"
                            icon={UserPlus}
                            color="indigo"
                            delay={0.5}
                            onClick={() => navigate('/students')}
                        />
                        <QuickAction
                            title="Mark Now"
                            icon={CheckSquare}
                            color="emerald"
                            delay={0.6}
                            onClick={() => navigate('/attendance')}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};
export default Dashboard;
