import { motion } from 'framer-motion';
import { User, Mail, Shield, Calendar, MapPin, Phone, Edit2, Camera } from 'lucide-react';

const Profile = () => {
    const savedUser = JSON.parse(localStorage.getItem('user') || '{}');

    // Base defaults that can be overridden by savedUser (Google or Admin)
    const profileData = {
        name: savedUser.name || "Admin User",
        role: (savedUser.id === 999 || !savedUser.id) ? "System Administrator" : "Department Faculty",
        email: savedUser.email || "admin@attendance.sys",
        phone: "+1 (555) 123-4567", // Default if not in user object
        location: "Main Campus, Block A",
        joinedDate: "January 15, 2024",
        status: "Active",
        picture: savedUser.picture || null,
        bio: savedUser.id === 999
            ? "Dedicated system administrator with 5+ years of experience in educational management systems. Responsible for maintaining student records and overseeing daily attendance tracking."
            : "Academic staff dedicated to maintaining accurate student attendance records and fostering a collaborative learning environment for students within the department."
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-12">
            <div className="relative">
                {/* Banner */}
                <div className="h-48 bg-gradient-to-r from-turquoise-500 to-indigo-600 rounded-[2.5rem] shadow-lg overflow-hidden">
                    <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                </div>

                {/* Profile Header */}
                <div className="px-8 -mt-20">
                    <div className="flex flex-col md:flex-row items-end space-y-4 md:space-y-0 md:space-x-6">
                        <div className="relative group">
                            <div className="w-40 h-40 bg-white p-2 rounded-[2.5rem] shadow-xl">
                                <div className="w-full h-full bg-turquoise-100 rounded-[2rem] flex items-center justify-center text-turquoise-600 relative overflow-hidden group-hover:bg-turquoise-200 transition-colors">
                                    {profileData.picture ? (
                                        <img src={profileData.picture} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        <User size={64} />
                                    )}
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                        <Camera className="text-white" size={24} />
                                    </div>
                                </div>
                            </div>
                            <button className="absolute bottom-2 right-2 p-2 bg-indigo-600 text-white rounded-xl shadow-lg hover:scale-110 transition-transform">
                                <Edit2 size={16} />
                            </button>
                        </div>

                        <div className="flex-1 pb-4 text-center md:text-left">
                            <h1 className="text-3xl font-extrabold text-slate-800">{profileData.name}</h1>
                            <p className="text-slate-500 font-medium flex items-center justify-center md:justify-start mt-1">
                                <Shield size={16} className="mr-2 text-turquoise-600" />
                                {profileData.role}
                            </p>
                        </div>

                        <div className="pb-4">
                            <span className="px-4 py-2 bg-emerald-100 text-emerald-600 rounded-full font-bold text-sm">
                                {profileData.status}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Left Column: Contact Info */}
                <div className="space-y-6">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6"
                    >
                        <h3 className="text-lg font-bold text-slate-800 border-b border-slate-50 pb-4">Contact Information</h3>
                        <div className="space-y-4">
                            <div className="flex items-center space-x-3 text-slate-600">
                                <div className="p-2 bg-slate-50 rounded-lg">
                                    <Mail size={18} className="text-slate-400" />
                                </div>
                                <div className="overflow-hidden">
                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Email</p>
                                    <p className="text-sm font-semibold truncate">{profileData.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3 text-slate-600">
                                <div className="p-2 bg-slate-50 rounded-lg">
                                    <Phone size={18} className="text-slate-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Phone</p>
                                    <p className="text-sm font-semibold">{profileData.phone}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3 text-slate-600">
                                <div className="p-2 bg-slate-50 rounded-lg">
                                    <MapPin size={18} className="text-slate-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Location</p>
                                    <p className="text-sm font-semibold">{profileData.location}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3 text-slate-600">
                                <div className="p-2 bg-slate-50 rounded-lg">
                                    <Calendar size={18} className="text-slate-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Joined</p>
                                    <p className="text-sm font-semibold">{profileData.joinedDate}</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Right Column: Bio & Activity */}
                <div className="md:col-span-2 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm"
                    >
                        <h3 className="text-xl font-bold text-slate-800 mb-4">About Me</h3>
                        <p className="text-slate-600 leading-relaxed italic">
                            "{profileData.bio}"
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm"
                    >
                        <h3 className="text-xl font-bold text-slate-800 mb-6">Recent Activity</h3>
                        <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-100 before:to-transparent">
                            <div className="relative flex items-center justify-between md:justify-start">
                                <div className="flex items-center space-x-4">
                                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-turquoise-50 border-4 border-white shadow-sm z-10">
                                        <div className="w-2 h-2 bg-turquoise-600 rounded-full"></div>
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">Generated Monthly Report</p>
                                        <p className="text-xs text-slate-400">2 hours ago</p>
                                    </div>
                                </div>
                            </div>
                            <div className="relative flex items-center justify-between md:justify-start">
                                <div className="flex items-center space-x-4">
                                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-indigo-50 border-4 border-white shadow-sm z-10">
                                        <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">Added 5 New Students</p>
                                        <p className="text-xs text-slate-400">Yesterday</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
