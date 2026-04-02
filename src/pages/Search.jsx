import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search as SearchIcon, Users, Building2, Calendar, ChevronRight, Inbox } from 'lucide-react';
import { api } from '../api';

const SearchResultItem = ({ icon: Icon, title, tag, description, onClick }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={onClick}
        className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-50 hover:border-turquoise-100 hover:bg-turquoise-50/30 transition-all cursor-pointer group"
    >
        <div className="flex items-center space-x-4">
            <div className="p-3 bg-slate-50 text-slate-400 group-hover:bg-white group-hover:text-turquoise-600 rounded-xl transition-all border border-transparent group-hover:border-turquoise-100 shadow-sm">
                <Icon size={20} />
            </div>
            <div>
                <div className="flex items-center space-x-2">
                    <h4 className="font-bold text-slate-800">{title}</h4>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] uppercase font-bold tracking-wider">
                        {tag}
                    </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{description}</p>
            </div>
        </div>
        <ChevronRight className="text-slate-300 group-hover:text-turquoise-500 translate-x-0 group-hover:translate-x-1 transition-all" size={18} />
    </motion.div>
);

const Search = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const query = searchParams.get('q') || '';

    const [results, setResults] = useState({
        students: [],
        depts: [],
        attendance: []
    });
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (query) {
            handleSearch();
        }
    }, [query]);

    const handleSearch = async () => {
        setIsLoading(true);
        try {
            // Simplified search logic fetching from existing APIs
            const [students] = await Promise.all([
                api.get('/students')
            ]);

            const normalizedQuery = query.toLowerCase();

            // Filter students
            const studentResults = students.filter(s =>
                s.firstName.toLowerCase().includes(normalizedQuery) ||
                s.lastName.toLowerCase().includes(normalizedQuery) ||
                s.rollNo.toLowerCase().includes(normalizedQuery) ||
                s.department.toLowerCase().includes(normalizedQuery)
            );

            // Extract unique departments matching query
            const depts = [...new Set(students.map(s => s.department))];
            const deptResults = depts.filter(d => d.toLowerCase().includes(normalizedQuery));

            setResults({
                students: studentResults.slice(0, 5),
                depts: deptResults.slice(0, 3)
            });
        } catch (error) {
            console.error("Search failed:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const hasResults = results.students.length > 0 || results.depts.length > 0;

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-12">
            <div className="flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-800">Search Results</h1>
                    <p className="text-slate-500 font-medium mt-1">
                        Showing results for <span className="text-turquoise-600 font-bold">"{query}"</span>
                    </p>
                </div>
                <div className="px-4 py-2 bg-slate-100 rounded-xl text-xs font-bold text-slate-500">
                    {results.students.length + results.depts.length} matches found
                </div>
            </div>

            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-20 bg-white rounded-3xl animate-pulse border border-slate-50" />
                    ))}
                </div>
            ) : hasResults ? (
                <div className="space-y-8">
                    {/* Students Section */}
                    {results.students.length > 0 && (
                        <section className="space-y-4 text-left">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-2">Students</h3>
                            <div className="grid grid-cols-1 gap-3">
                                {results.students.map(student => (
                                    <SearchResultItem
                                        key={student.id}
                                        icon={Users}
                                        title={`${student.firstName} ${student.lastName}`}
                                        tag="Student"
                                        description={`Roll No: ${student.rollNo} • ${student.department} Dept`}
                                        onClick={() => navigate('/students')}
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Departments Section */}
                    {results.depts.length > 0 && (
                        <section className="space-y-4 text-left">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-2">Departments</h3>
                            <div className="grid grid-cols-1 gap-3">
                                {results.depts.map(dept => (
                                    <SearchResultItem
                                        key={dept}
                                        icon={Building2}
                                        title={`${dept} Department`}
                                        tag="Department"
                                        description={`View all students and reports for ${dept}`}
                                        onClick={() => navigate('/reports')}
                                    />
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            ) : (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-20 bg-white rounded-[2.5rem] border border-dashed border-slate-200"
                >
                    <div className="p-6 bg-slate-50 rounded-full text-slate-300 mb-4">
                        <Inbox size={48} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800">No results found</h3>
                    <p className="text-slate-400 text-sm mt-2 max-w-xs text-center">
                        We couldn't find anything matching your search. Try checking your spelling or using more general terms.
                    </p>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="mt-8 px-6 py-2.5 bg-turquoise-500 text-white rounded-xl font-bold hover:bg-turquoise-600 transition-all shadow-lg shadow-turquoise-100"
                    >
                        Back to Dashboard
                    </button>
                </motion.div>
            )}
        </div>
    );
};

export default Search;
