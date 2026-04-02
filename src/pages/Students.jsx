import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, MoreVertical, UserPlus, Trash2, Edit2, X, Eye, RotateCcw, Check, ChevronLeft, ChevronRight, ArrowUp, ArrowDown, ArrowUpDown, Save } from 'lucide-react';
import { api } from '../api';

const StudentManagement = () => {
    const [students, setStudents] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [searchFirstName, setSearchFirstName] = useState('');
    const [searchLastName, setSearchLastName] = useState('');
    const [searchRollNo, setSearchRollNo] = useState('');
    const [selectedSection, setSelectedSection] = useState('All');
    const [newStudent, setNewStudent] = useState({ firstName: '', lastName: '', rollNo: '', dept: '', section: '' });
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedDept, setSelectedDept] = useState('All');
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const [visibleColumns, setVisibleColumns] = useState({
        firstName: true,
        lastName: true,
        rollNo: true,
        dept: true,
        section: true
    });
    const [tempVisibleColumns, setTempVisibleColumns] = useState(visibleColumns);
    const [showColumnMenu, setShowColumnMenu] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(5);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

    useEffect(() => {
        fetchStudents();
    }, []);

    // ⭐ REPLACED: Backend fetch instead of dummy data
    const fetchStudents = async () => {
        try {
            const data = await api.get('/students');   // ← REAL API
            setStudents(data);
        } catch (err) {
            console.error("Failed to load students:", err);
        } finally {
            setIsLoading(false);
        }
    };

    // ⭐ REPLACED: Backend POST/PUT instead of UI-only adding
    const handleAddStudent = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        setIsSubmitting(true);

        try {
            const studentData = {
                name: newStudent.firstName.trim(),
                lastName: newStudent.lastName.trim(),
                rollNo: newStudent.rollNo,
                department: newStudent.dept,
                section: newStudent.section,
                parentPhone: "00000" // Optional for now
            };

            if (isEditing) {
                const updated = await api.put(`/students/${currentId}`, studentData);
                setStudents(students.map(s => s.id === currentId ? updated : s));
            } else {
                const saved = await api.post('/students', studentData);
                setStudents([...students, saved]);
            }

            setNewStudent({ firstName: '', lastName: '', rollNo: '', dept: '', section: '' });
            setShowModal(false);
            setIsEditing(false);
            setCurrentId(null);
        } catch (err) {
            alert('Failed to save student: ' + err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (student) => {
        setNewStudent({
            firstName: student.name || '',
            lastName: student.lastName || '',
            rollNo: student.rollNo,
            dept: student.department || student.dept,
            section: student.section
        });
        setCurrentId(student.id);
        setIsEditing(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this student?')) return;
        try {
            await api.delete(`/students/${id}`);
            setStudents(students.filter(s => s.id !== id));
        } catch (err) {
            alert('Failed to delete student: ' + err.message);
        }
    };

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key) => {
        if (sortConfig.key !== key) return <ArrowUpDown size={14} className="ml-1 opacity-30 group-hover:opacity-100 transition-opacity" />;
        return sortConfig.direction === 'asc'
            ? <ArrowUp size={14} className="ml-1 text-turquoise-600 animate-in fade-in zoom-in duration-300" />
            : <ArrowDown size={14} className="ml-1 text-turquoise-600 animate-in fade-in zoom-in duration-300" />;
    };

    const sortedStudents = [...students].sort((a, b) => {
        if (!sortConfig.key) return 0;

        const key = sortConfig.key;
        let valA = a[key] || '';
        let valB = b[key] || '';

        // Handle name mapping (name is used for firstName in UI)
        if (key === 'firstName') {
            valA = a.name || '';
            valB = b.name || '';
        }

        valA = String(valA).toLowerCase();
        valB = String(valB).toLowerCase();

        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    const filteredStudents = sortedStudents.filter(s => {
        const firstName = (s.name || "").toLowerCase();
        const lastName = (s.lastName || "").toLowerCase();

        const matchesFirstName = firstName.includes(searchFirstName.toLowerCase());
        const matchesLastName = lastName.includes(searchLastName.toLowerCase());
        const matchesRollNo = (s.rollNo || "").toLowerCase().includes(searchRollNo.toLowerCase());
        const matchesDept = selectedDept === 'All' || (s.department || s.dept) === selectedDept;
        const matchesSection = selectedSection === 'All' || s.section === selectedSection;

        return matchesFirstName && matchesLastName && matchesRollNo && matchesDept && matchesSection;
    });

    const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedStudents = filteredStudents.slice(startIndex, startIndex + itemsPerPage);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchFirstName, searchLastName, searchRollNo, selectedDept, selectedSection]);

    const handleReset = () => {
        setSearchFirstName('');
        setSearchLastName('');
        setSearchRollNo('');
        setSelectedDept('All');
        setSelectedSection('All');
        setSortConfig({ key: null, direction: 'asc' });
        setVisibleColumns({
            firstName: true,
            lastName: true,
            rollNo: true,
            dept: true,
            section: true
        });
        setShowFilters(false);
    };

    const departments = ['All', 'CSE', 'ECE', 'MECH', 'IT', 'CIVIL'];
    const sections = ['All', 'A', 'B', 'C'];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-slate-800">Student List</h2>
                <div className="flex items-center space-x-3">
                    <button
                        onClick={handleReset}
                        className="p-3 text-slate-500 hover:bg-slate-100 rounded-2xl transition-all"
                        title="Reset All"
                    >
                        <RotateCcw size={20} />
                    </button>

                    <div className="relative">
                        <button
                            onClick={() => setShowColumnMenu(!showColumnMenu)}
                            className={`p-3 ${showColumnMenu ? 'bg-turquoise-50 text-turquoise-600' : 'text-slate-500 hover:bg-slate-100'} rounded-2xl transition-all`}
                            title="View Columns"
                        >
                            <Eye size={20} />
                        </button>

                        <AnimatePresence>
                            {showColumnMenu && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 z-30 p-2"
                                >
                                    <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Visible Columns</div>
                                    <div className="space-y-1 max-h-64 overflow-y-auto custom-scrollbar">
                                        {Object.keys(tempVisibleColumns).map(col => (
                                            <button
                                                key={col}
                                                onClick={() => setTempVisibleColumns({ ...tempVisibleColumns, [col]: !tempVisibleColumns[col] })}
                                                className="w-full flex items-center justify-between px-3 py-2 hover:bg-slate-50 rounded-xl transition-colors text-sm font-medium text-slate-700"
                                            >
                                                <span className="capitalize">{col.replace(/([A-Z])/g, ' $1')}</span>
                                                <div className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${tempVisibleColumns[col] ? 'bg-turquoise-500 border-turquoise-500 text-white' : 'border-slate-200 bg-slate-50'}`}>
                                                    {tempVisibleColumns[col] && <Check size={12} strokeWidth={3} />}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                    <div className="mt-2 p-2 border-t border-slate-50">
                                        <button
                                            onClick={() => {
                                                setVisibleColumns(tempVisibleColumns);
                                                setShowColumnMenu(false);
                                            }}
                                            className="w-full py-2 bg-turquoise-600 text-white text-xs font-bold rounded-xl hover:bg-turquoise-700 transition-all shadow-lg shadow-turquoise-100"
                                        >
                                            Apply Changes
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`p-3 ${showFilters ? 'bg-turquoise-50 text-turquoise-600' : 'text-slate-500 hover:bg-slate-100'} rounded-2xl transition-all`}
                        title="Toggle Search"
                    >
                        <Search size={20} />
                    </button>

                    <button
                        onClick={() => {
                            setIsEditing(false);
                            setNewStudent({ firstName: '', lastName: '', rollNo: '', dept: '', section: '' });
                            setShowModal(true);
                        }}
                        className="flex items-center space-x-2 px-6 py-3 bg-turquoise-600 text-white font-bold rounded-2xl hover:bg-turquoise-700 transition-all shadow-lg shadow-turquoise-200 active:scale-95"
                    >
                        <Plus size={20} />
                        <span>Add Student</span>
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden flex-1 flex flex-col min-h-[600px] max-h-[calc(100vh-280px)]">
                <div className="overflow-x-auto overflow-y-auto custom-scrollbar flex-1">
                    <table className="w-full text-left border-collapse">
                        <thead className="sticky top-0 z-20 bg-white">
                            <tr className="bg-slate-50 border-b border-slate-100 shadow-sm">
                                {visibleColumns.firstName && (
                                    <th className="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">
                                        <div className="flex flex-col space-y-2">
                                            <button
                                                onClick={() => handleSort('firstName')}
                                                className="flex items-center hover:text-turquoise-600 transition-colors group w-fit"
                                            >
                                                <span>First Name</span>
                                                {getSortIcon('firstName')}
                                            </button>
                                            <AnimatePresence>
                                                {showFilters && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="relative overflow-hidden"
                                                    >
                                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={12} />
                                                        <input
                                                            type="text"
                                                            placeholder="Search..."
                                                            value={searchFirstName}
                                                            onChange={(e) => setSearchFirstName(e.target.value)}
                                                            className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-100 rounded-xl focus:ring-1 focus:ring-turquoise-500 outline-none transition-all normal-case font-normal"
                                                        />
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </th>
                                )}
                                {visibleColumns.lastName && (
                                    <th className="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">
                                        <div className="flex flex-col space-y-2">
                                            <button
                                                onClick={() => handleSort('lastName')}
                                                className="flex items-center hover:text-turquoise-600 transition-colors group w-fit"
                                            >
                                                <span>Last Name</span>
                                                {getSortIcon('lastName')}
                                            </button>
                                            <AnimatePresence>
                                                {showFilters && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="relative overflow-hidden"
                                                    >
                                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={12} />
                                                        <input
                                                            type="text"
                                                            placeholder="Search..."
                                                            value={searchLastName}
                                                            onChange={(e) => setSearchLastName(e.target.value)}
                                                            className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-100 rounded-xl focus:ring-1 focus:ring-turquoise-500 outline-none transition-all normal-case font-normal"
                                                        />
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </th>
                                )}
                                {visibleColumns.rollNo && (
                                    <th className="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">
                                        <div className="flex flex-col space-y-2">
                                            <span>Roll Number</span>
                                            <AnimatePresence>
                                                {showFilters && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="relative overflow-hidden"
                                                    >
                                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={12} />
                                                        <input
                                                            type="text"
                                                            placeholder="Search..."
                                                            value={searchRollNo}
                                                            onChange={(e) => setSearchRollNo(e.target.value)}
                                                            className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-100 rounded-xl focus:ring-1 focus:ring-turquoise-500 outline-none transition-all normal-case font-normal"
                                                        />
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </th>
                                )}
                                {visibleColumns.dept && (
                                    <th className="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">
                                        <div className="flex flex-col space-y-2">
                                            <span>Department</span>
                                            <AnimatePresence>
                                                {showFilters && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <select
                                                            value={selectedDept}
                                                            onChange={(e) => setSelectedDept(e.target.value)}
                                                            className="w-full px-3 py-2 text-xs bg-white border border-slate-100 rounded-xl text-slate-600 focus:ring-1 focus:ring-turquoise-500 outline-none transition-all appearance-none cursor-pointer normal-case font-normal"
                                                        >
                                                            {departments.map(dept => (
                                                                <option key={dept} value={dept}>{dept}</option>
                                                            ))}
                                                        </select>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </th>
                                )}
                                {visibleColumns.section && (
                                    <th className="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">
                                        <div className="flex flex-col space-y-2">
                                            <span>Section</span>
                                            <AnimatePresence>
                                                {showFilters && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <select
                                                            value={selectedSection}
                                                            onChange={(e) => setSelectedSection(e.target.value)}
                                                            className="w-full px-3 py-2 text-xs bg-white border border-slate-100 rounded-xl text-slate-600 focus:ring-1 focus:ring-turquoise-500 outline-none transition-all appearance-none cursor-pointer normal-case font-normal"
                                                        >
                                                            {sections.map(sec => (
                                                                <option key={sec} value={sec}>{sec}</option>
                                                            ))}
                                                        </select>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </th>
                                )}
                                <th className="px-6 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider text-right sticky right-0 bg-slate-50 z-30 shadow-[-12px_0_12px_-12px_rgba(0,0,0,0.1)] w-44">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {isLoading ? (
                                [1, 2, 3].map(i => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={6} className="px-8 py-6 h-16 bg-slate-50/20"></td>
                                    </tr>
                                ))
                            ) : paginatedStudents.length > 0 ? (
                                paginatedStudents.map((student) => (
                                    <tr key={student.id} className="hover:bg-turquoise-50/30 transition-colors group border-b border-slate-50/50 last:border-0">
                                        {visibleColumns.firstName && (
                                            <td className="px-8 py-3.5">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 group-hover:bg-turquoise-100 group-hover:text-turquoise-600 transition-colors font-bold text-xs">
                                                        {student.name?.charAt(0)}
                                                    </div>
                                                    <span className="font-bold text-slate-800 text-sm">{student.name}</span>
                                                </div>
                                            </td>
                                        )}
                                        {visibleColumns.lastName && (
                                            <td className="px-8 py-3.5">
                                                <span className="font-bold text-slate-800 text-sm">{student.lastName}</span>
                                            </td>
                                        )}
                                        {visibleColumns.rollNo && (
                                            <td className="px-8 py-3.5 text-slate-600 font-medium text-sm">{student.rollNo}</td>
                                        )}
                                        {visibleColumns.dept && (
                                            <td className="px-8 py-3.5">
                                                <span className="px-2.5 py-0.5 bg-slate-100 text-slate-600 rounded-full text-[10px] font-bold uppercase">
                                                    {student.department || student.dept}
                                                </span>
                                            </td>
                                        )}
                                        {visibleColumns.section && (
                                            <td className="px-8 py-3.5 font-bold text-slate-500 text-sm">{student.section}</td>
                                        )}
                                        <td className="px-6 py-3.5 text-right w-44 whitespace-nowrap sticky right-0 bg-white group-hover:bg-turquoise-50 transition-colors shadow-[-12px_0_12px_-12px_rgba(0,0,0,0.1)] z-10">
                                            <div className="flex justify-end items-center space-x-1">
                                                <button
                                                    onClick={() => handleEdit(student)}
                                                    className="p-2 text-turquoise-600 hover:bg-turquoise-50 rounded-xl transition-all hover:scale-110 active:scale-95"
                                                    title="Edit Student"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(student.id)}
                                                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all hover:scale-110 active:scale-95"
                                                    title="Delete Student"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-8 py-12 text-center text-slate-400">
                                        No students found matching your search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                    <div className="h-12" /> {/* Bottom buffer to prevent scrollbar clipping */}
                </div>
            </div>

            {/* Pagination Controls */}
            {filteredStudents.length > itemsPerPage && (
                <div className="flex items-center justify-between px-2 py-4">
                    <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-2">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rows per page</span>
                            <select
                                value={itemsPerPage}
                                onChange={(e) => {
                                    setItemsPerPage(Number(e.target.value));
                                    setCurrentPage(1);
                                }}
                                className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 outline-none focus:ring-1 focus:ring-turquoise-500 transition-all cursor-pointer"
                            >
                                {[5, 10, 20, 50].map(val => (
                                    <option key={val} value={val}>{val}</option>
                                ))}
                            </select>
                        </div>
                        <div className="text-sm text-slate-500 font-medium">
                            Showing <span className="text-slate-800 font-bold">{startIndex + 1}</span> to{' '}
                            <span className="text-slate-800 font-bold">
                                {Math.min(startIndex + itemsPerPage, filteredStudents.length)}
                            </span>{' '}
                            of <span className="text-slate-800 font-bold">{filteredStudents.length}</span> students
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className={`p-2 rounded-xl border transition-all ${currentPage === 1
                                ? 'border-slate-100 text-slate-300 cursor-not-allowed'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-turquoise-400'
                                }`}
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <div className="flex items-center space-x-1">
                            {[...Array(totalPages)].map((_, i) => {
                                const page = i + 1;
                                // Basic pagination logic to show limited page numbers if too many
                                if (totalPages > 5 && Math.abs(page - currentPage) > 1 && page !== 1 && page !== totalPages) {
                                    if (page === 2 || page === totalPages - 1) return <span key={page} className="px-2 text-slate-300">...</span>;
                                    return null;
                                }
                                return (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`w-10 h-10 rounded-xl font-bold transition-all ${currentPage === page
                                            ? 'bg-turquoise-600 text-white shadow-lg shadow-turquoise-100'
                                            : 'text-slate-500 hover:bg-slate-50 border border-transparent hover:border-slate-200'
                                            }`}
                                    >
                                        {page}
                                    </button>
                                );
                            })}
                        </div>

                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className={`p-2 rounded-xl border transition-all ${currentPage === totalPages
                                ? 'border-slate-100 text-slate-300 cursor-not-allowed'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-turquoise-400'
                                }`}
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
            )}

            {/* Add Student Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowModal(false)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden"
                        >
                            <div className="bg-turquoise-600 p-8 text-white flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-white/20 rounded-xl">
                                        <UserPlus size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold">{isEditing ? 'Edit Student' : 'Add New Student'}</h3>
                                        <p className="text-turquoise-100 text-sm">
                                            {isEditing ? 'Update student information' : 'Enter student details below'}
                                        </p>
                                    </div>
                                </div>
                                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleAddStudent} className="p-8 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">First Name</label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g. John"
                                            value={newStudent.firstName}
                                            onChange={(e) => setNewStudent({ ...newStudent, firstName: e.target.value })}
                                            className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-turquoise-500 outline-none transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Last Name</label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g. Doe"
                                            value={newStudent.lastName}
                                            onChange={(e) => setNewStudent({ ...newStudent, lastName: e.target.value })}
                                            className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-turquoise-500 outline-none transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Roll Number</label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g. CSE101"
                                            value={newStudent.rollNo}
                                            onChange={(e) => setNewStudent({ ...newStudent, rollNo: e.target.value })}
                                            className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-turquoise-500 outline-none transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Department</label>
                                        <select
                                            required
                                            value={newStudent.dept}
                                            onChange={(e) => setNewStudent({ ...newStudent, dept: e.target.value })}
                                            className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-turquoise-500 outline-none transition-all appearance-none"
                                        >
                                            <option value="">Select Dept</option>
                                            <option value="CSE">CSE</option>
                                            <option value="ECE">ECE</option>
                                            <option value="MECH">MECH</option>
                                            <option value="IT">IT</option>
                                            <option value="CIVIL">CIVIL</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Section</label>
                                        <select
                                            required
                                            value={newStudent.section}
                                            onChange={(e) => setNewStudent({ ...newStudent, section: e.target.value })}
                                            className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-turquoise-500 outline-none transition-all appearance-none"
                                        >
                                            <option value="">Select Section</option>
                                            <option value="A">Section A</option>
                                            <option value="B">Section B</option>
                                            <option value="C">Section C</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="pt-4 flex items-center space-x-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 py-4 border border-slate-200 text-slate-600 font-bold rounded-2xl hover:bg-slate-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className={`flex-1 py-4 ${isSubmitting ? 'bg-slate-300' : 'bg-turquoise-600 hover:bg-turquoise-700'} text-white font-bold rounded-2xl transition-all shadow-lg shadow-turquoise-100 flex items-center justify-center space-x-2`}
                                    >
                                        {isSubmitting ? (
                                            <span>Saving...</span>
                                        ) : (
                                            <>
                                                <Save size={18} />
                                                <span>{isEditing ? 'Update Student' : 'Save Student'}</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StudentManagement;