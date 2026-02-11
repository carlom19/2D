/**
 * Sidebar navigation component.
 */

import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PenTool, FolderOpen, Settings } from 'lucide-react';

const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/editor', label: 'Editor', icon: PenTool },
    { to: '/designs', label: 'Designs', icon: FolderOpen },
    { to: '/admin', label: 'Admin', icon: Settings },
];

export function Sidebar() {
    return (
        <aside className="w-16 lg:w-56 bg-[#0c1222] border-r border-[#1e293b] flex flex-col shrink-0">
            {/* Logo */}
            <div className="h-14 flex items-center justify-center lg:justify-start lg:px-4 border-b border-[#1e293b]">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                    <span className="text-white font-bold text-sm">2D</span>
                </div>
                <span className="hidden lg:block ml-3 font-semibold text-sm text-white tracking-wide">
                    Uniform Editor
                </span>
            </div>

            {/* Nav items */}
            <nav className="flex-1 py-4 space-y-1 px-2">
                {navItems.map(({ to, label, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ${isActive
                                ? 'bg-indigo-600/20 text-indigo-400'
                                : 'text-slate-400 hover:text-white hover:bg-[#1e293b]'
                            }`
                        }
                    >
                        <Icon size={18} />
                        <span className="hidden lg:block">{label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* Footer */}
            <div className="p-3 border-t border-[#1e293b]">
                <div className="flex items-center gap-2 px-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                        <span className="text-xs font-bold text-white">D</span>
                    </div>
                    <span className="hidden lg:block text-xs text-slate-500">dev-user-001</span>
                </div>
            </div>
        </aside>
    );
}
