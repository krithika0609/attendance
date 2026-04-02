import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {
    BarChart3,
    Calendar,
    Download,
    Filter,
    Eye,
    AlertCircle,
    ChevronRight,
    User,
    X,
    TrendingUp,
    CheckCircle2,
    CalendarDays
} from 'lucide-react';
import { api } from '../api';

const AttendanceRing = ({ percentage, color = 'turquoise' }) => {
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    const colors = {
        turquoise: '#0ea5e9',
        emerald: '#10b981',
        amber: '#f59e0b',
        rose: '#f43f5e'
    };

    const activeColor = percentage < 75 ? colors.rose : percentage < 85 ? colors.amber : colors.turquoise;

    return (
        <div className="relative flex items-center justify-center">
            <svg className="w-24 h-24 transform -rotate-90">
                <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-slate-100"
                />
                <motion.circle
                    cx="48"
                    cy="48"
                    r={radius}
                    stroke={activeColor}
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1.5, ease: "easeInOut" }}
                    strokeLinecap="round"
                />
            </svg>
            <div className="absolute flex flex-col items-center">
                <span className="text-xl font-extrabold text-slate-800">{Math.round(percentage)}%</span>
            </div>
        </div>
    );
};

const StudentReportModal = ({ student, onClose, onDownload }) => {
    const [history, setHistory] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const data = await api.get(`/attendance/student/${student.id}`);
                setHistory(data);
            } catch (err) {
                console.error("Failed to load history:", err);
            } finally {
                setLoadingHistory(false);
            }
        };
        fetchHistory();
    }, [student.id]);

    if (!student) return null;

    const color = student.attendance < 75 ? 'rose' : student.attendance < 85 ? 'amber' : 'emerald';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-white w-full max-w-xl max-h-[90vh] rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden flex flex-col"
            >
                {/* Modal Header */}
                <div className="p-8 flex items-center justify-between border-b border-slate-100 shrink-0">
                    <div>
                        <h3 className="text-2xl font-extrabold text-slate-800">Student Preview</h3>
                        <p className="text-slate-400 font-medium">Detailed Attendance Record</p>
                    </div>
                    <div className="flex items-center space-x-3">
                        <button
                            onClick={() => onDownload(student)}
                            className="flex items-center space-x-2 px-4 py-2 bg-turquoise-50 text-turquoise-600 font-bold rounded-xl hover:bg-turquoise-100 transition-all"
                        >
                            <Download size={18} />
                            <span>Download PDF</span>
                        </button>
                        <button onClick={onClose} className="p-3 hover:bg-slate-50 rounded-2xl transition-colors text-slate-400">
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Preview Content (PDF Parity) */}
                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50/50">
                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-10 min-h-full">
                        {/* 1. Header Like PDF */}
                        <div className="flex justify-between items-start mb-10 border-b border-slate-100 pb-8">
                            <div>
                                <h1 className="text-3xl font-black text-turquoise-600 mb-1">Student Report</h1>
                                <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Individual Attendance Record</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-bold text-slate-800">Date: {new Date().toLocaleDateString()}</p>
                            </div>
                        </div>

                        {/* 2. Student Information Box */}
                        <div className="bg-slate-50 rounded-[2rem] p-8 mb-10 flex justify-between items-center border border-slate-100">
                            <div>
                                <h2 className="text-2xl font-black text-slate-800 mb-2">{student.name} {student.lastName}</h2>
                                <div className="space-y-1">
                                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">Roll Number: <span className="text-slate-600 ml-1">{student.rollNo}</span></p>
                                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">Department: <span className="text-slate-600 ml-1">{student.department || student.dept}</span></p>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center min-w-[120px]">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total</p>
                                <p className={`text-3xl font-black text-${color}-600`}>{student.attendance}%</p>
                            </div>
                        </div>

                        {/* 3. Stats Row */}
                        <div className="grid grid-cols-3 gap-6 mb-12">
                            {[
                                { label: 'Total Classes', value: student.totalClasses || 0 },
                                { label: 'Attended', value: student.attended || 0 },
                                { label: 'Status', value: student.status, color: color }
                            ].map((stat, i) => (
                                <div key={i} className="px-2">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{stat.label}</p>
                                    <p className={`text-xl font-black ${stat.color ? `text-${stat.color}-600` : 'text-slate-800'}`}>{stat.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* 4. History Table */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest ml-1">Recent Activity History</h3>
                            <div className="overflow-x-auto border border-slate-100 rounded-2xl bg-white shadow-sm custom-scrollbar">
                                <table className="w-full min-w-[800px] text-left">
                                    <thead className="bg-turquoise-600 text-white whitespace-nowrap">
                                        <tr>
                                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest">Date</th>
                                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50 whitespace-nowrap">
                                        {loadingHistory ? (
                                            <tr><td colSpan="2" className="px-6 py-10 text-center text-slate-400 italic font-medium">Fetching history...</td></tr>
                                        ) : history.length > 0 ? (
                                            history.map((record, i) => (
                                                <tr key={i} className={`${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'} hover:bg-slate-50 transition-colors`}>
                                                    <td className="px-6 py-4 text-sm font-bold text-slate-700">{record.date}</td>
                                                    <td className="px-6 py-4 text-right">
                                                        <span className={`px-4 py-1.5 rounded-xl font-black text-[10px] uppercase border-2 ${record.status === 'PRESENT' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                                            {record.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr><td colSpan="2" className="px-6 py-10 text-center text-slate-400 italic font-medium">No records found.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Footer Info Like PDF */}
                        <div className="mt-12 pt-8 border-t border-slate-100 flex justify-between items-center text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                            <p>© {new Date().getFullYear()} AttendanceHub • Confidential Record</p>
                            <p>Ref: {student.rollNo}</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-white border-t border-slate-100 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-8 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-black transition-all"
                    >
                        Close Preview
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

const OverallReportPreviewModal = ({ students, filters, onClose, onDownload }) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-white w-full max-w-2xl max-h-[90vh] rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden flex flex-col"
            >
                <div className="p-8 flex items-center justify-between border-b border-slate-100 shrink-0">
                    <div>
                        <h3 className="text-2xl font-extrabold text-slate-800">Report Preview</h3>
                        <p className="text-slate-400 font-medium">Department: {filters.department} • {new Date().toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                        <button
                            onClick={onDownload}
                            className="flex items-center space-x-2 px-4 py-2 bg-turquoise-50 text-turquoise-600 font-bold rounded-xl hover:bg-turquoise-100 transition-all"
                        >
                            <Download size={18} />
                            <span>Download PDF</span>
                        </button>
                        <button onClick={onClose} className="p-3 hover:bg-slate-50 rounded-2xl transition-colors text-slate-400">
                            <X size={24} />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50/50">
                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden min-h-full p-8">
                        {/* Paper-like layout */}
                        <div className="flex justify-between items-start mb-10 border-b border-slate-100 pb-8">
                            <div>
                                <h1 className="text-3xl font-black text-turquoise-600 mb-1">Attendance Report</h1>
                                <p className="text-slate-400 font-bold uppercase tracking-wider text-xs">Generated by AttendanceHub System</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-bold text-slate-800">Date: {new Date().toLocaleDateString()}</p>
                                <p className="text-sm font-medium text-slate-400">Filter: {filters.department}</p>
                            </div>
                        </div>

                        <div className="overflow-x-auto custom-scrollbar">
                            <table className="w-full min-w-[1200px] text-left">
                                <thead className="whitespace-nowrap">
                                    <tr className="border-b-2 border-slate-100">
                                        <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Roll No</th>
                                        <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Student Name</th>
                                        <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Department</th>
                                        <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Attendance %</th>
                                        <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 whitespace-nowrap">
                                    {students.map((s, idx) => {
                                        const color = s.attendance < 75 ? 'rose' : s.attendance < 85 ? 'amber' : 'emerald';
                                        return (
                                            <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="py-4 px-2 font-bold text-slate-600">{s.rollNo}</td>
                                                <td className="py-4 px-2 font-extrabold text-slate-800">{s.name} {s.lastName}</td>
                                                <td className="py-4 px-2 font-medium text-slate-500">{s.department || s.dept}</td>
                                                <td className="py-4 px-2 text-center">
                                                    <span className={`font-black text-${color}-600`}>{s.attendance}%</span>
                                                </td>
                                                <td className="py-4 px-2 text-right">
                                                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase bg-${color}-50 text-${color}-600`}>
                                                        {s.attended}/{s.totalClasses}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {students.length === 0 && (
                            <div className="py-20 text-center text-slate-400 italic">No students match the current filters.</div>
                        )}

                        <div className="mt-12 pt-8 border-t border-slate-100 flex justify-between items-center text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                            <p>© {new Date().getFullYear()} AttendanceHub • Confidential Report</p>
                            <p>Page 1 of 1</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-white border-t border-slate-100 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-8 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-black transition-all"
                    >
                        Close Preview
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

const Reports = () => {
    const [students, setStudents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('Overview');
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [showOverallPreview, setShowOverallPreview] = useState(false);
    const [downloadingStudentId, setDownloadingStudentId] = useState(null);
    const [filters, setFilters] = useState({
        month: '',
        department: 'All Departments',
        lowAttendance: false
    });
    const [isExporting, setIsExporting] = useState(false);
    const reportTableRef = useRef(null);

    const downloadStudentPDF = async (student) => {
        setDownloadingStudentId(student.id);
        try {
            // Fetch history first if not already loaded (standard for quick download)
            const history = await api.get(`/attendance/student/${student.id}`);
            
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pageWidth = pdf.internal.pageSize.getWidth();
            const margin = 20;
            let currentY = 25;

            // Header
            pdf.setFontSize(22);
            pdf.setTextColor(13, 148, 136);
            pdf.setFont("helvetica", "bold");
            pdf.text("Student Attendance Report", margin, currentY);

            pdf.setFontSize(10);
            pdf.setTextColor(100, 116, 139);
            pdf.setFont("helvetica", "normal");
            pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, margin, currentY + 7);

            currentY += 20;

            // Student Info
            pdf.setFillColor(248, 250, 252);
            pdf.rect(margin, currentY, pageWidth - (margin * 2), 35, 'F');
            pdf.setFontSize(14);
            pdf.setTextColor(30, 41, 59);
            pdf.setFont("helvetica", "bold");
            pdf.text(student.name + " " + (student.lastName || ""), margin + 10, currentY + 12);
            pdf.setFontSize(10);
            pdf.setFont("helvetica", "normal");
            pdf.setTextColor(100, 116, 139);
            pdf.text(`Roll Number: ${student.rollNo}`, margin + 10, currentY + 20);
            pdf.text(`Department: ${student.department || student.dept}`, margin + 10, currentY + 26);

            // Summary
            pdf.setFillColor(255, 255, 255);
            pdf.roundedRect(pageWidth - margin - 50, currentY + 5, 40, 25, 3, 3, 'F');
            pdf.setFontSize(12);
            pdf.setTextColor(13, 148, 136);
            pdf.setFont("helvetica", "bold");
            pdf.text(`${student.attendance}%`, pageWidth - margin - 35, currentY + 18, { align: 'center' });

            currentY += 45;

            // Stats
            const stats = [
                { label: 'Total Classes', value: student.totalClasses || 0 },
                { label: 'Attended', value: student.attended || 0 },
                { label: 'Status', value: student.status }
            ];
            stats.forEach((stat, i) => {
                const xPos = margin + (i * 55);
                pdf.setFontSize(8);
                pdf.text(stat.label.toUpperCase(), xPos, currentY);
                pdf.setFontSize(12);
                pdf.text(stat.value.toString(), xPos, currentY + 7);
            });

            currentY += 20;

            // History Table
            pdf.setFontSize(12);
            pdf.text("Recent Activity History", margin, currentY);
            currentY += 8;

            pdf.setFillColor(13, 148, 136);
            pdf.rect(margin, currentY, pageWidth - (margin * 2), 10, 'F');
            pdf.setFontSize(10);
            pdf.setTextColor(255, 255, 255);
            pdf.text("Date", margin + 5, currentY + 7);
            pdf.text("Status", pageWidth - margin - 30, currentY + 7);

            currentY += 10;
            pdf.setTextColor(30, 41, 59);

            history.forEach((record, index) => {
                if (currentY > 270) { pdf.addPage(); currentY = 20; }
                if (index % 2 === 0) {
                    pdf.setFillColor(252, 252, 253);
                    pdf.rect(margin, currentY, pageWidth - (margin * 2), 8, 'F');
                }
                pdf.text(record.date, margin + 5, currentY + 5);
                const statusColor = record.status === 'PRESENT' ? [16, 185, 129] : [244, 63, 94];
                pdf.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
                pdf.text(record.status, pageWidth - margin - 30, currentY + 5);
                pdf.setTextColor(30, 41, 59);
                currentY += 8;
            });

            const fileName = `${student.name}_${(student.lastName || '').trim()}_Report.pdf`.replace(/\s+/g, '_');
            pdf.save(fileName);
        } catch (error) {
            console.error("PDF Export failed:", error);
            alert("Failed to generate PDF. Please try again.");
        } finally {
            setDownloadingStudentId(null);
        }
    };

    const exportOverallPDF = async () => {
        if (isExporting) return;
        setIsExporting(true);

        try {
            const pdf = new jsPDF('l', 'mm', 'a4'); // Switch to Landscape for better width
            const pageWidth = pdf.internal.pageSize.getWidth();

            // PDF Header
            pdf.setFontSize(22);
            pdf.setTextColor(14, 165, 233); // Turquoise
            pdf.text("Attendance Report", 14, 20);

            pdf.setFontSize(10);
            pdf.setTextColor(100, 116, 139); // Slate
            pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);
            pdf.text(`Department: ${filters.department}`, 14, 33);

            // Table Header: CSV Style (Tabular) - Spread out for Landscape
            const columns = ["Roll No", "Name", "Department", "Attendance %", "Present/Total"];
            let startY = 45;

            pdf.setFillColor(248, 250, 252);
            pdf.rect(14, startY, pageWidth - 28, 10, 'F');
            pdf.setFont("helvetica", "bold");
            pdf.setTextColor(30, 41, 59);
            pdf.text("Roll No", 18, startY + 7);
            pdf.text("Name", 60, startY + 7);
            pdf.text("Department", 140, startY + 7);
            pdf.text("Attendance %", 200, startY + 7);
            pdf.text("Present/Total", 240, startY + 7);

            startY += 10;
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(10);

            filteredStudents.forEach((s, index) => {
                if (startY > 185) { // Adjusted for Landscape height
                    pdf.addPage();
                    startY = 20;
                }

                // Zebra striping
                if (index % 2 === 0) {
                    pdf.setFillColor(252, 252, 253);
                    pdf.rect(14, startY, pageWidth - 28, 8, 'F');
                }

                pdf.text(s.rollNo || "", 18, startY + 5);
                pdf.text(`${s.name} ${s.lastName || ""}`, 60, startY + 5);
                pdf.text(s.department || s.dept || "", 140, startY + 5);
                pdf.text(`${s.attendance}%`, 200, startY + 5);
                pdf.text(`${s.attended}/${s.totalClasses}`, 240, startY + 5);

                startY += 8;
            });

            pdf.save(`Attendance_Report_${filters.department.replace(/\s+/g, '_')}.pdf`);
        } catch (error) {
            console.error("Overall PDF Export failed:", error);
            alert(`Failed to export: ${error.message}`);
        } finally {
            setIsExporting(false);
        }
    };

    useEffect(() => {
        fetchReportData();
    }, []);

    const fetchReportData = async () => {
        setIsLoading(true);
        try {
            const studentsData = await api.get('/students');
            const statsData = await api.get('/attendance/stats'); // Real Backend stats

            const enrichedData = studentsData.map(s => {
                const studentStats = statsData[s.id];
                const attendancePct = studentStats !== undefined ? Math.round(studentStats.percentage) : 0;

                return {
                    ...s,
                    attendance: attendancePct,
                    totalClasses: studentStats ? studentStats.total : 0,
                    attended: studentStats ? studentStats.present : 0,
                    medicalLeave: 0, // Placeholder for future feature
                    status: attendancePct < 75 ? 'Critical' : attendancePct < 85 ? 'Warning' : 'Excellent'
                };
            });

            setStudents(enrichedData);
        } catch (err) {
            console.error("Report fetch error:", err);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusColor = (attendance) => {
        if (attendance < 75) return 'rose';
        if (attendance < 85) return 'amber';
        return 'emerald';
    };

    const filteredStudents = students.filter(s => {
        const matchesDept = filters.department === 'All Departments' || (s.department || s.dept) === filters.department;
        const matchesLow = !filters.lowAttendance || s.attendance < 75;
        return matchesDept && matchesLow;
    });

    return (
        <div className="space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex p-1.5 bg-white rounded-2xl border border-slate-100 shadow-sm w-fit">
                    {['Overview', 'By Student', 'By Dept'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${activeTab === tab ? 'bg-turquoise-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="flex items-center space-x-3">
                    <button
                        onClick={() => setShowOverallPreview(true)}
                        className="flex items-center space-x-2 px-6 py-3 bg-white hover:bg-slate-50 text-turquoise-600 border border-turquoise-100 font-bold rounded-2xl transition-all shadow-sm"
                    >
                        <BarChart3 size={18} />
                        <span>View Report</span>
                    </button>
                    <button
                        onClick={exportOverallPDF}
                        disabled={isExporting}
                        className={`flex items-center space-x-2 px-6 py-3 ${isExporting ? 'bg-slate-100 text-slate-400' : 'bg-turquoise-600 hover:bg-turquoise-700 text-white'} font-bold rounded-2xl transition-all shadow-md shadow-turquoise-200`}
                    >
                        <Download size={18} />
                        <span>{isExporting ? 'Exporting...' : 'Export PDF'}</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm space-y-6">
                        <div className="flex items-center space-x-2 text-slate-800 font-bold mb-4">
                            <Filter size={18} className="text-turquoise-600" />
                            <span>Filters</span>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Month / Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input
                                        type="month"
                                        value={filters.month}
                                        onChange={(e) => setFilters({ ...filters, month: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-turquoise-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Department</label>
                                <select
                                    value={filters.department}
                                    onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-turquoise-500 appearance-none cursor-pointer"
                                >
                                    <option>All Departments</option>
                                    <option>CSE</option>
                                    <option>ECE</option>
                                    <option>MECH</option>
                                    <option>IT</option>
                                </select>
                            </div>

                            <label className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer group transition-colors ${filters.lowAttendance ? 'bg-rose-100' : 'bg-rose-50 hover:bg-rose-100/50'}`}>
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-white rounded-lg text-rose-500">
                                        <AlertCircle size={16} />
                                    </div>
                                    <span className="text-sm font-bold text-rose-700">Below 75%</span>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={filters.lowAttendance}
                                    onChange={(e) => setFilters({ ...filters, lowAttendance: e.target.checked })}
                                    className="w-5 h-5 rounded-lg border-rose-200 text-rose-500 focus:ring-rose-500 bg-white"
                                />
                            </label>
                        </div>

                        <button
                            onClick={fetchReportData}
                            className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-lg shadow-slate-200"
                        >
                            Refresh Data
                        </button>
                    </div>
                </div>

                <div className="lg:col-span-3 space-y-8">
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden min-h-[500px]" ref={reportTableRef}>
                        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-slate-800">Attendance Log</h3>
                            <div className="text-sm font-medium text-slate-400">
                                {isLoading ? "Analyzing..." : `Showing ${filteredStudents.length} results`}
                            </div>
                        </div>

                        <div className="divide-y divide-slate-50">
                            {isLoading ? (
                                <div className="p-20 text-center text-slate-400">Fetching student reports...</div>
                            ) : filteredStudents.length > 0 ? (
                                (() => {
                                    if (activeTab === 'By Dept') {
                                        // Group by Department
                                        const groups = {};
                                        filteredStudents.forEach(s => {
                                            const dept = s.department || s.dept || 'General';
                                            if (!groups[dept]) groups[dept] = [];
                                            groups[dept].push(s);
                                        });

                                        return Object.entries(groups).map(([dept, deptStudents], groupIdx) => (
                                            <div key={dept}>
                                                <div className="bg-slate-50/50 px-8 py-3 text-xs font-bold text-slate-400 uppercase tracking-widest border-y border-slate-50">
                                                    {dept} Department ({deptStudents.length})
                                                </div>
                                                <div className="divide-y divide-slate-50">
                                                    {deptStudents.map((data, idx) => {
                                                        const color = getStatusColor(data.attendance);
                                                        return (
                                                            <motion.div
                                                                initial={{ opacity: 0 }}
                                                                animate={{ opacity: 1 }}
                                                                key={data.id}
                                                                onClick={() => setSelectedStudent(data)}
                                                                className="p-6 flex flex-col md:flex-row md:items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer group"
                                                            >
                                                                <div className="flex items-center space-x-4 mb-4 md:mb-0">
                                                                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-turquoise-100 group-hover:text-turquoise-600 transition-colors font-bold">
                                                                        {data.name?.charAt(0) || '?'}
                                                                    </div>
                                                                    <div>
                                                                        <h4 className="font-bold text-slate-800">{data.name} {data.lastName}</h4>
                                                                        <p className="text-xs text-slate-400 font-medium">{data.rollNo} • Section {data.section || 'A'}</p>
                                                                    </div>
                                                                </div>

                                                                <div className="flex items-center space-x-12">
                                                                    <div className="w-32 hidden sm:block">
                                                                        <div className="flex items-center justify-between mb-2">
                                                                            <span className="text-xs font-bold text-slate-400">Attendance</span>
                                                                            <span className={`text-sm font-bold text-${color}-600`}>{data.attendance}%</span>
                                                                        </div>
                                                                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                                                            <motion.div
                                                                                initial={{ width: 0 }}
                                                                                animate={{ width: `${data.attendance}%` }}
                                                                                className={`h-full bg-${color}-500 rounded-full`}
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                    <div className="hidden md:block">
                                                                        <span className={`px-4 py-1.5 rounded-xl text-xs font-bold bg-${color}-50 text-${color}-600`}>
                                                                            {data.status}
                                                                        </span>
                                                                    </div>
                                                                    <div className="flex items-center space-x-3">
                                                                        <button
                                                                            onClick={(e) => { e.stopPropagation(); setSelectedStudent(data); }}
                                                                            className="flex items-center space-x-1 px-3 py-1.5 bg-turquoise-50 text-turquoise-600 rounded-xl hover:bg-turquoise-100 transition-all font-bold text-xs"
                                                                        >
                                                                            <Eye size={14} />
                                                                            <span>View</span>
                                                                        </button>
                                                                        <button
                                                                            onClick={(e) => { e.stopPropagation(); downloadStudentPDF(data); }}
                                                                            disabled={downloadingStudentId === data.id}
                                                                            className={`flex items-center space-x-1 px-3 py-1.5 ${downloadingStudentId === data.id ? 'bg-slate-100 text-slate-400' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'} rounded-xl transition-all font-bold text-xs`}
                                                                        >
                                                                            {downloadingStudentId === data.id ? (
                                                                                <div className="w-3 h-3 border-2 border-turquoise-500/30 border-t-turquoise-500 rounded-full animate-spin mr-1" />
                                                                            ) : (
                                                                                <Download size={14} />
                                                                            )}
                                                                            <span>{downloadingStudentId === data.id ? 'Preparing...' : 'Download'}</span>
                                                                        </button>
                                                                    </div>
                                                                    <button className="p-2 text-slate-300 group-hover:text-turquoise-600 transition-colors">
                                                                        <ChevronRight size={20} />
                                                                    </button>
                                                                </div>
                                                            </motion.div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ));
                                    }

                                    // Default: Overview / By Student (Sorted by name for By Student)
                                    const displayList = activeTab === 'By Student'
                                        ? [...filteredStudents].sort((a, b) => (a.name || '').localeCompare(b.name || ''))
                                        : filteredStudents;

                                    return displayList.map((data, idx) => {
                                        const color = getStatusColor(data.attendance);
                                        return (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: idx * 0.05 }}
                                                key={data.id}
                                                onClick={() => setSelectedStudent(data)}
                                                className="p-6 flex flex-col md:flex-row md:items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer group"
                                            >
                                                <div className="flex items-center space-x-4 mb-4 md:mb-0">
                                                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-turquoise-100 group-hover:text-turquoise-600 transition-colors font-bold">
                                                        {data.name?.charAt(0) || '?'}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-slate-800">{data.name} {data.lastName}</h4>
                                                        <p className="text-xs text-slate-400 font-medium">{data.rollNo} • {data.department || data.dept}</p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center space-x-12">
                                                    <div className="w-32 hidden sm:block">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <span className="text-xs font-bold text-slate-400">Average</span>
                                                            <span className={`text-sm font-bold text-${color}-600`}>{data.attendance}%</span>
                                                        </div>
                                                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                                            <motion.div
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${data.attendance}%` }}
                                                                transition={{ duration: 1, delay: 0.5 + idx * 0.05 }}
                                                                className={`h-full bg-${color}-500 rounded-full`}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="hidden md:block">
                                                        <span className={`px-4 py-1.5 rounded-xl text-xs font-bold bg-${color}-50 text-${color}-600`}>
                                                            {data.status}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center space-x-3">
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setSelectedStudent(data); }}
                                                            className="flex items-center space-x-1 px-3 py-1.5 bg-turquoise-50 text-turquoise-600 rounded-xl hover:bg-turquoise-100 transition-all font-bold text-xs"
                                                        >
                                                            <Eye size={14} />
                                                            <span>View</span>
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); downloadStudentPDF(data); }}
                                                            disabled={downloadingStudentId === data.id}
                                                            className={`flex items-center space-x-1 px-3 py-1.5 ${downloadingStudentId === data.id ? 'bg-slate-100 text-slate-400' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'} rounded-xl transition-all font-bold text-xs`}
                                                        >
                                                            {downloadingStudentId === data.id ? (
                                                                <div className="w-3 h-3 border-2 border-turquoise-500/30 border-t-turquoise-500 rounded-full animate-spin mr-1" />
                                                            ) : (
                                                                <Download size={14} />
                                                            )}
                                                            <span>{downloadingStudentId === data.id ? 'Preparing...' : 'Download'}</span>
                                                        </button>
                                                    </div>

                                                    <button className="p-2 text-slate-300 group-hover:text-turquoise-600 transition-colors">
                                                        <ChevronRight size={20} />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        );
                                    });
                                })()
                            ) : (
                                <div className="p-20 text-center text-slate-400 italic">No records found for the selected filters.</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {selectedStudent && (
                    <StudentReportModal
                        student={selectedStudent}
                        onClose={() => setSelectedStudent(null)}
                        onDownload={downloadStudentPDF}
                    />
                )}
                {showOverallPreview && (
                    <OverallReportPreviewModal
                        students={filteredStudents}
                        filters={filters}
                        onClose={() => setShowOverallPreview(false)}
                        onDownload={exportOverallPDF}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default Reports;
