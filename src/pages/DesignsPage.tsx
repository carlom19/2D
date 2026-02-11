/**
 * Designs list page — browse, duplicate, delete saved designs.
 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Copy, Trash2, PenTool, Search, Clock, Filter } from 'lucide-react';
import { useDesignsStore } from '../stores/designsStore';

export function DesignsPage() {
    const navigate = useNavigate();
    const { designs, loading, fetchDesigns, deleteDesign, duplicateDesign } = useDesignsStore();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    useEffect(() => {
        fetchDesigns();
    }, [fetchDesigns]);

    const filtered = designs.filter((d) => {
        const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (window.confirm('Delete this design? This action cannot be undone.')) {
            await deleteDesign(id);
        }
    };

    const handleDuplicate = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        await duplicateDesign(id);
    };

    return (
        <div className="p-6 lg:p-8 max-w-6xl mx-auto animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white mb-1">Saved Designs</h1>
                    <p className="text-slate-400 text-sm">{designs.length} designs total</p>
                </div>
                <button
                    onClick={() => navigate('/editor')}
                    className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-indigo-500/20"
                >
                    <Plus size={16} />
                    New Design
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search designs..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-[#1e293b] border border-[#334155] rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                </div>
                <div className="relative">
                    <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="pl-10 pr-8 py-2.5 bg-[#1e293b] border border-[#334155] rounded-lg text-sm text-white appearance-none focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                    >
                        <option value="all">All Status</option>
                        <option value="draft">Draft</option>
                        <option value="completed">Completed</option>
                        <option value="archived">Archived</option>
                    </select>
                </div>
            </div>

            {/* Grid */}
            {loading ? (
                <div className="flex items-center justify-center h-48">
                    <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                    <PenTool size={40} className="mx-auto text-slate-600 mb-4" />
                    <h3 className="text-lg font-medium text-white mb-2">No designs found</h3>
                    <p className="text-sm text-slate-400 mb-4">
                        {search || statusFilter !== 'all' ? 'Try adjusting your filters.' : 'Create your first design to get started.'}
                    </p>
                    <button
                        onClick={() => navigate('/editor')}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                        Create Design
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map((design) => (
                        <div
                            key={design.id}
                            onClick={() => navigate(`/editor?design=${design.id}`)}
                            className="group bg-[#1e293b]/80 border border-[#334155]/50 rounded-xl overflow-hidden hover:border-indigo-500/50 transition-all cursor-pointer"
                        >
                            {/* Thumbnail */}
                            <div className="h-36 bg-[#0f172a] flex items-center justify-center border-b border-[#334155]/30">
                                {design.thumbnail_url ? (
                                    <img src={design.thumbnail_url} alt={design.name} className="w-full h-full object-cover" />
                                ) : (
                                    <PenTool size={28} className="text-slate-600 group-hover:text-indigo-500 transition-colors" />
                                )}
                            </div>

                            {/* Info */}
                            <div className="p-4">
                                <h3 className="font-semibold text-white text-sm mb-2 truncate">{design.name}</h3>
                                <div className="flex items-center justify-between">
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${design.status === 'draft'
                                            ? 'bg-amber-500/10 text-amber-400'
                                            : design.status === 'completed'
                                                ? 'bg-emerald-500/10 text-emerald-400'
                                                : 'bg-slate-500/10 text-slate-400'
                                        }`}>
                                        {design.status}
                                    </span>
                                    <div className="flex items-center gap-1 text-xs text-slate-500">
                                        <Clock size={12} />
                                        {new Date(design.updated_at).toLocaleDateString()}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2 mt-3 pt-3 border-t border-[#334155]/30">
                                    <button
                                        onClick={(e) => handleDuplicate(design.id, e)}
                                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-white bg-[#0f172a]/60 hover:bg-[#334155] rounded-lg transition-colors"
                                    >
                                        <Copy size={12} />
                                        Duplicate
                                    </button>
                                    <button
                                        onClick={(e) => handleDelete(design.id, e)}
                                        className="flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-red-400 bg-[#0f172a]/60 hover:bg-red-500/10 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
