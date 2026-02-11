/**
 * Dashboard page — overview with quick actions.
 */

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FolderOpen, Clock, PenTool, FileJson, Layers } from 'lucide-react';
import { useDesignsStore } from '../stores/designsStore';
import { useEditorStore } from '../stores/editorStore';
import { dataService } from '../services/dataService';

export function DashboardPage() {
    const navigate = useNavigate();
    const { designs, fetchDesigns } = useDesignsStore();
    const { patterns, setPatterns } = useEditorStore();

    useEffect(() => {
        fetchDesigns();
        // Fetch patterns from Supabase
        dataService.getPatterns().then(setPatterns);
    }, [fetchDesigns, setPatterns]);

    const recentDesigns = designs.slice(0, 5);
    const draftCount = designs.filter((d) => d.status === 'draft').length;
    const completedCount = designs.filter((d) => d.status === 'completed').length;

    return (
        <div className="p-6 lg:p-8 max-w-6xl mx-auto animate-fade-in">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
                <p className="text-slate-400 text-sm">
                    Uniform customization workspace — manage and create jersey designs.
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {[
                    { label: 'Total Designs', value: designs.length, icon: Layers, color: 'from-indigo-500 to-purple-600' },
                    { label: 'Drafts', value: draftCount, icon: PenTool, color: 'from-amber-500 to-orange-600' },
                    { label: 'Completed', value: completedCount, icon: FileJson, color: 'from-emerald-500 to-teal-600' },
                ].map(({ label, value, icon: Icon, color }) => (
                    <div
                        key={label}
                        className="bg-[#1e293b]/80 backdrop-blur border border-[#334155]/50 rounded-xl p-5 hover:border-[#475569] transition-colors"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm text-slate-400">{label}</span>
                            <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center`}>
                                <Icon size={16} className="text-white" />
                            </div>
                        </div>
                        <span className="text-3xl font-bold text-white">{value}</span>
                    </div>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <button
                    onClick={() => navigate('/editor')}
                    className="group flex items-center gap-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl p-5 transition-all duration-200 shadow-lg shadow-indigo-500/20"
                >
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Plus size={22} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-semibold">New Design</h3>
                        <p className="text-sm text-indigo-200">Start from a pattern template</p>
                    </div>
                </button>

                <button
                    onClick={() => navigate('/designs')}
                    className="group flex items-center gap-4 bg-[#1e293b] hover:bg-[#263548] border border-[#334155] text-white rounded-xl p-5 transition-all duration-200"
                >
                    <div className="w-12 h-12 rounded-xl bg-[#334155] flex items-center justify-center group-hover:scale-110 transition-transform">
                        <FolderOpen size={22} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-semibold">My Designs</h3>
                        <p className="text-sm text-slate-400">Browse and edit saved designs</p>
                    </div>
                </button>
            </div>

            {/* Available Patterns */}
            <div className="mb-8">
                <h2 className="text-lg font-semibold text-white mb-4">Available Patterns</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {patterns.map((pattern) => (
                        <div
                            key={pattern.id}
                            className="bg-[#1e293b]/80 border border-[#334155]/50 rounded-xl p-5 hover:border-indigo-500/50 transition-all cursor-pointer group"
                            onClick={() => navigate(`/editor?pattern=${pattern.id}`)}
                        >
                            <div className="w-full h-32 bg-[#0f172a] rounded-lg mb-4 flex items-center justify-center border border-[#334155]/30">
                                <Layers size={32} className="text-slate-600 group-hover:text-indigo-500 transition-colors" />
                            </div>
                            <h3 className="font-semibold text-white mb-1">{pattern.name}</h3>
                            <p className="text-xs text-slate-400 font-medium line-clamp-2">{pattern.description}</p>
                            <span className="inline-block mt-2 px-2 py-1 text-xs font-medium bg-indigo-500/10 text-indigo-400 rounded-md">
                                {pattern.sport}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent Designs */}
            {recentDesigns.length > 0 && (
                <div>
                    <h2 className="text-lg font-semibold text-white mb-4">Recent Designs</h2>
                    <div className="space-y-2">
                        {recentDesigns.map((design) => (
                            <div
                                key={design.id}
                                onClick={() => navigate(`/editor?design=${design.id}`)}
                                className="flex items-center justify-between bg-[#1e293b]/60 border border-[#334155]/30 rounded-lg px-4 py-3 hover:border-indigo-500/30 transition-colors cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <Clock size={14} className="text-slate-500" />
                                    <span className="text-sm text-white">{design.name}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${design.status === 'draft'
                                        ? 'bg-amber-500/10 text-amber-400'
                                        : design.status === 'completed'
                                            ? 'bg-emerald-500/10 text-emerald-400'
                                            : 'bg-slate-500/10 text-slate-400'
                                        }`}>
                                        {design.status}
                                    </span>
                                    <span className="text-xs text-slate-500">
                                        {new Date(design.updated_at).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
