import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = ({ onLogout }) => {
    return (
        <div className="flex bg-slate-50 h-screen overflow-hidden">
            <Sidebar onLogout={onLogout} />
            <div className="flex-1 flex flex-col min-w-0">
                <Navbar onLogout={onLogout} />
                <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
