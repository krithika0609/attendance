import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Calendar, Search, Users, CheckSquare } from 'lucide-react';
import { api } from '../api';

const AttendanceMarking = () => {
    const [students, setStudents] = useState([]);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [attendance, setAttendance] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);


    const fetchStudentsAndAttendance = async (searchDate) => {
        setIsLoading(true);
        try {
            const studentsData = await api.get('/students');
            setStudents(studentsData);

            // Fetch existing attendance for this date
            const existingAttendance = await api.get(`/attendance?date=${searchDate}`);

            const initialStatus = {};
            // Default all students to PRESENT
            studentsData.forEach(s => initialStatus[s.id] = true);

            // Override with existing data from DB
            if (Array.isArray(existingAttendance)) {
                existingAttendance.forEach(record => {
                    initialStatus[record.studentId] = record.status === 'PRESENT';
                });
            }

            setAttendance(initialStatus);
        } catch (err) {
            console.error("Failed to load students / attendance:", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchStudentsAndAttendance(date);
    }, [date]);

    const toggleAttendance = (id) => {
        setAttendance(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const handleSave = async () => {
        if (students.length === 0) return;
        setIsSaving(true);
        console.log("Submitting attendance for date:", date);

        try {
            const currentPayload = Object.keys(attendance).map(id => ({
                studentId: parseInt(id),
                status: attendance[id] ? "PRESENT" : "ABSENT",
                date: date
            }));

            console.log("Payload:", currentPayload);
            const result = await api.post('/attendance', currentPayload);
            console.log("Save result:", result);

            alert('Attendance saved successfully!');
            await fetchStudentsAndAttendance(date);
        } catch (err) {
            console.error("Submission error:", err);
            alert('Failed to save attendance: ' + err.message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-turquoise-100 rounded-2xl flex items-center justify-center text-turquoise-600">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Attendance Date</p>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="font-bold text-slate-800 text-lg outline-none cursor-pointer hover:text-turquoise-600 transition-colors"
                        />
                    </div>
                </div>

                <div className="flex items-center space-x-6">
                    <div className="text-right">
                        <p className="text-xs text-slate-400 font-bold uppercase">Department</p>
                        <p className="font-bold text-slate-800">All Departments</p>
                    </div>
                    <div className="w-px h-10 bg-slate-100"></div>
                    <div className="text-right">
                        <p className="text-xs text-slate-400 font-bold uppercase">Present</p>
                        <p className="font-bold text-emerald-600">
                            {Object.values(attendance).filter(Boolean).length} / {students.length}
                        </p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col max-h-[calc(100vh-280px)]">
                <div className="p-8 border-b border-slate-50 flex items-center justify-between sticky top-0 bg-white z-10">
                    <h3 className="text-xl font-bold text-slate-800">Student List</h3>
                    <div className="flex space-x-2">
                        <button
                            onClick={() => {
                                const updated = {};
                                students.forEach(s => updated[s.id] = true);
                                setAttendance(updated);
                            }}
                            className="px-4 py-2 text-sm font-bold text-turquoise-600 hover:bg-turquoise-50 rounded-xl transition-colors"
                        >
                            Mark All Present
                        </button>
                    </div>
                </div>

                <div className="divide-y divide-slate-50 overflow-y-auto custom-scrollbar flex-1">
                    {isLoading ? (
                        <div className="p-20 text-center text-slate-400">Loading students...</div>
                    ) : students.length > 0 ? (
                        students.map((student) => (
                            <div key={student.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                <div className="flex items-center space-x-4">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg
                      ${attendance[student.id] ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}
                      transition-colors duration-300`}
                                    >
                                        {student.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800">{student.name}</h4>
                                        <p className="text-xs text-slate-400 font-medium">{student.rollNo} • {student.department || student.dept}</p>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-4">
                                    <button
                                        onClick={() => toggleAttendance(student.id)}
                                        className={`
                        flex items-center space-x-3 px-6 py-3 rounded-2xl font-bold transition-all duration-300
                        ${attendance[student.id]
                                                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-100'
                                                : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}
                      `}
                                    >
                                        {attendance[student.id] ? <Check size={18} /> : <div className="w-[18px]" />}
                                        <span className="text-sm">{attendance[student.id] ? 'Present' : 'Mark Present'}</span>
                                    </button>

                                    <button
                                        onClick={() => setAttendance(prev => ({ ...prev, [student.id]: false }))}
                                        className={`
                        p-3 rounded-2xl transition-all duration-300
                        ${!attendance[student.id]
                                                ? 'bg-rose-500 text-white shadow-lg shadow-rose-100'
                                                : 'text-slate-300 hover:text-rose-400 hover:bg-rose-50'}
                      `}
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-20 text-center text-slate-400 italic">No students available.</div>
                    )}
                    <div className="h-12" /> {/* Bottom buffer */}
                </div>

                <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex justify-end sticky bottom-0 z-10">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex items-center space-x-2 px-10 py-4 bg-turquoise-600 text-white font-bold rounded-2xl hover:bg-turquoise-700 transition-all shadow-xl shadow-turquoise-200 disabled:opacity-50"
                    >
                        {isSaving ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                            <>
                                <CheckSquare size={20} />
                                <span>Submit Attendance</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AttendanceMarking;
