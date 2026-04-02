import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Settings as SettingsIcon,
    Bell,
    Shield,
    Monitor,
    Database,
    Lock,
    ChevronRight,
    CheckCircle2
} from 'lucide-react';

const SettingItem = ({ icon: Icon, title, description, color, action, onClick }) => (
    <div
        onClick={onClick}
        className="flex items-center justify-between p-6 bg-white rounded-3xl border border-slate-50 hover:border-slate-100 transition-all group cursor-pointer"
    >
        <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-2xl bg-${color}-50 text-${color}-600 group-hover:scale-110 transition-transform`}>
                <Icon size={24} />
            </div>
            <div>
                <h4 className="font-bold text-slate-800">{title}</h4>
                <p className="text-xs text-slate-400 font-medium mt-0.5">{description}</p>
            </div>
        </div>
        <div className="flex items-center space-x-3">
            {action}
            <ChevronRight className="text-slate-300 group-hover:text-slate-500 transition-colors" size={20} />
        </div>
    </div>
);

const Toggle = ({ enabled, onChange }) => (
    <button
        onClick={(e) => { e.stopPropagation(); onChange(!enabled); }}
        className={`w-12 h-6 rounded-full transition-colors relative ${enabled ? 'bg-turquoise-500' : 'bg-slate-200'}`}
    >
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${enabled ? 'translate-x-7' : 'translate-x-1'}`} />
    </button>
);

const Settings = () => {
    const [settings, setSettings] = useState({
        systemName: 'Attendance Manager Pro',
        notifications: true,
        autoBackup: false,
        twoFactor: false
    });

    const [isSaving, setIsSaving] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem('system_settings');
        if (saved) {
            setSettings(JSON.parse(saved));
        }
    }, []);

    const handleSave = () => {
        setIsSaving(true);
        localStorage.setItem('system_settings', JSON.stringify(settings));

        setTimeout(() => {
            setIsSaving(false);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        }, 800);
    };

    const updateSetting = (key, value) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="max-w-4xl mx-auto space-y-12 pb-12">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-4xl font-extrabold text-slate-800">System Settings</h1>
                    <p className="text-slate-500 font-medium mt-2">Adjust system preferences and manage global configurations.</p>
                </div>

                <AnimatePresence>
                    {showSuccess && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-2xl flex items-center space-x-2 border border-emerald-100"
                        >
                            <CheckCircle2 size={18} />
                            <span className="text-sm font-bold">Settings saved!</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="space-y-8 text-left">
                <section className="space-y-4">
                    <div className="flex items-center space-x-2 px-2">
                        <Monitor className="text-turquoise-600" size={18} />
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">General Configuration</h3>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                        <div className="p-6 bg-white rounded-3xl border border-slate-50">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">System Name</label>
                            <input
                                type="text"
                                value={settings.systemName}
                                onChange={(e) => updateSetting('systemName', e.target.value)}
                                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-turquoise-500 outline-none font-semibold text-slate-700 transition-all"
                            />
                        </div>
                        <SettingItem
                            icon={Bell}
                            title="Notification Preferences"
                            description="Configure email alerts and system notifications."
                            color="indigo"
                            action={<Toggle enabled={settings.notifications} onChange={(val) => updateSetting('notifications', val)} />}
                            onClick={() => updateSetting('notifications', !settings.notifications)}
                        />
                    </div>
                </section>

                <section className="space-y-4 text-left">
                    <div className="flex items-center space-x-2 px-2">
                        <Shield className="text-rose-500" size={18} />
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Security & Access</h3>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                        <SettingItem
                            icon={Lock}
                            title="Two-Factor Authentication"
                            description="Add an extra layer of security to your admin account."
                            color="rose"
                            action={<Toggle enabled={settings.twoFactor} onChange={(val) => updateSetting('twoFactor', val)} />}
                            onClick={() => updateSetting('twoFactor', !settings.twoFactor)}
                        />
                    </div>
                </section>

                <section className="space-y-4 text-left">
                    <div className="flex items-center space-x-2 px-2">
                        <Database className="text-indigo-600" size={18} />
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Data & Backup</h3>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                        <SettingItem
                            icon={Database}
                            title="Automated Backups"
                            description="Schedule automated daily backups of the database."
                            color="indigo"
                            action={<Toggle enabled={settings.autoBackup} onChange={(val) => updateSetting('autoBackup', val)} />}
                            onClick={() => updateSetting('autoBackup', !settings.autoBackup)}
                        />
                    </div>
                </section>
            </div>

            <div className="flex justify-end pt-8">
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-10 py-4 bg-slate-800 text-white font-extrabold rounded-[1.5rem] hover:bg-slate-900 transition-all shadow-xl hover:shadow-2xl active:scale-95 disabled:bg-slate-300 disabled:scale-100 flex items-center space-x-3 group"
                >
                    {isSaving ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span>Saving...</span>
                        </>
                    ) : (
                        <>
                            <span>Save Changes</span>
                            <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default Settings;
