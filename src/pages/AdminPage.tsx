/**
 * Admin Page — manage patterns, assets, and system settings.
 */

import { useState, useEffect } from 'react';
import { Layers, Image as ImageIcon, Plus, Upload, AlertCircle, Check, X } from 'lucide-react';
import { dataService } from '../services/dataService';
import type { Asset } from '../types';

export function AdminPage() {
    const [activeTab, setActiveTab] = useState<'logos' | 'patterns' | 'colors'>('logos');
    const [assets, setAssets] = useState<Asset[]>([]);
    const [patterns, setPatterns] = useState<any[]>([]);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Asset upload state
    const [assetName, setAssetName] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    // Pattern creation state
    const [creatingPattern, setCreatingPattern] = useState(false);
    const [newPattern, setNewPattern] = useState({
        name: '',
        sport: 'Soccer',
        description: '',
        thumbnail_url: '',
        is_active: true,
        created_by: 'dev-user-001'
    });
    const [patternViews, setNewPatternViews] = useState<{ view_type: string, background_svg: string }[]>([
        { view_type: 'front', background_svg: '' }
    ]);

    const handleCreatePattern = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreatingPattern(true);
        try {
            // 1. Create base pattern
            const pattern = await dataService.createPattern(newPattern);

            // 2. Add views
            for (const view of patternViews) {
                if (view.background_svg) {
                    await dataService.addPatternView({
                        pattern_id: pattern.id,
                        view_type: view.view_type as any,
                        display_name: view.view_type.charAt(0).toUpperCase() + view.view_type.slice(1),
                        background_svg: view.background_svg,
                        width: 600,
                        height: 700,
                        sort_order: 0
                    });
                }
            }

            alert('Pattern created successfully! It is now available on the Dashboard.');
            setNewPattern({
                name: '',
                sport: 'Soccer',
                description: '',
                thumbnail_url: '',
                is_active: true,
                created_by: 'dev-user-001'
            });
            setNewPatternViews([{ view_type: 'front', background_svg: '' }]);
            loadData();
        } catch (err: any) {
            console.error('Failed to create pattern:', err);
            alert(`Failed: ${err.message}`);
        } finally {
            setCreatingPattern(false);
        }
    };

    const handleSvgFileUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result as string;
            updateViewFieldValue(index, 'background_svg', content);
        };
        reader.readAsText(file);
    };

    const addViewField = () => {
        setNewPatternViews([...patternViews, { view_type: 'back', background_svg: '' }]);
    };

    const updateViewFieldValue = (index: number, field: 'view_type' | 'background_svg', value: string) => {
        const updated = [...patternViews];
        updated[index][field] = value;
        setNewPatternViews(updated);
    };

    const removeViewField = (index: number) => {
        setNewPatternViews(patternViews.filter((_, i) => i !== index));
    };

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        setError(null);
        try {
            const [assts, pats] = await Promise.all([
                dataService.getAssets(),
                dataService.getPatterns()
            ]);
            setAssets(assts);
            setPatterns(pats);
        } catch (err: any) {
            console.error('Failed to load admin data:', err);
            // Detect common Supabase errors
            if (err.message?.includes('relation') || err.code === 'PGRST116' || err.status === 404) {
                setError('Tables not found. Please ensure you have run the schema.sql in your Supabase SQL Editor.');
            } else {
                setError(err.message || 'Failed to connect to Supabase');
            }
        }
    }

    const handleFileUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFile || !assetName) return;

        setUploading(true);
        try {
            await dataService.uploadAsset(selectedFile, assetName, 'logo');
            setAssetName('');
            setSelectedFile(null);
            loadData();
            alert('Asset uploaded successfully!');
        } catch (err: any) {
            console.error('Upload failed:', err);
            let msg = err.message || 'Upload failed';

            if (msg.includes('row-level security policy')) {
                msg = 'RLS Policy violation. You must run the Storage Policies section of schema.sql in your Supabase SQL Editor.';
            } else if (msg.includes('Bucket not found')) {
                msg = 'Bucket "editor-assets" not found. Please create it in Supabase Storage and set it to Public.';
            }
            alert(msg);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="p-6 lg:p-8 max-w-6xl mx-auto animate-fade-in">
            <header className="mb-8 flex justify-between items-start">
                <div>
                    <h1 className="text-2xl font-bold text-white mb-2">Administrative Tools</h1>
                    <p className="text-slate-400">Manage your patterns, logos, and global presets.</p>
                </div>
                {error && (
                    <div className="flex items-center gap-3 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm">
                        <AlertCircle size={16} />
                        {error}
                        <button onClick={loadData} className="ml-2 underline hover:no-underline">Retry</button>
                    </div>
                )}
            </header>

            {/* Supabase Setup Guide (Conditional if error) */}
            {error && (
                <div className="mb-8 p-6 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                    <h2 className="text-indigo-400 font-semibold mb-3 flex items-center gap-2">
                        <Check size={18} />
                        Supabase Setup Required
                    </h2>
                    <ul className="space-y-3 text-sm text-slate-300">
                        <li className="flex items-start gap-2">
                            <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 text-[10px] flex items-center justify-center shrink-0 mt-0.5">1</span>
                            <span>Copy <strong>the entire content</strong> of <code>supabase/schema.sql</code> (including the Policies section at the end).</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 text-[10px] flex items-center justify-center shrink-0 mt-0.5">2</span>
                            <span>Paste and run it in the <strong>SQL Editor</strong> of your Supabase Dashboard.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 text-[10px] flex items-center justify-center shrink-0 mt-0.5">3</span>
                            <span>In <strong>Storage</strong>, create a bucket named <code>editor-assets</code> and ensure it is set to <strong>Public</strong>.</span>
                        </li>
                    </ul>
                </div>
            )}
            {/* Tabs */}
            <div className="flex border-b border-[#1e293b] mb-6">
                <button
                    onClick={() => setActiveTab('logos')}
                    className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'logos' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
                >
                    <div className="flex items-center gap-2">
                        <ImageIcon size={16} />
                        Logos & Assets
                    </div>
                </button>
                <button
                    onClick={() => setActiveTab('patterns')}
                    className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'patterns' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
                >
                    <div className="flex items-center gap-2">
                        <Layers size={16} />
                        Patterns
                    </div>
                </button>
            </div>

            {activeTab === 'logos' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Upload Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-[#1e293b]/50 border border-[#334155] rounded-xl p-6">
                            <h2 className="text-lg font-semibold text-white mb-4">Upload New Logo</h2>
                            <form onSubmit={handleFileUpload} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Asset Name</label>
                                    <input
                                        type="text"
                                        value={assetName}
                                        onChange={(e) => setAssetName(e.target.value)}
                                        placeholder="e.g. Club Crest"
                                        className="w-full px-4 py-2 bg-[#0f172a] border border-[#334155] rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">File</label>
                                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-[#334155] border-dashed rounded-lg hover:border-indigo-500/50 transition-colors cursor-pointer relative">
                                        <div className="space-y-1 text-center">
                                            <Upload className="mx-auto h-10 w-10 text-slate-500" />
                                            <div className="flex text-sm text-slate-400">
                                                <span>{selectedFile ? selectedFile.name : 'Click to select a file'}</span>
                                            </div>
                                            <p className="text-xs text-slate-500">PNG, SVG up to 2MB</p>
                                        </div>
                                        <input
                                            type="file"
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                            accept="image/png,image/svg+xml"
                                            required
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={uploading || !selectedFile || !assetName}
                                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-indigo-500/20"
                                >
                                    <Plus size={16} />
                                    {uploading ? 'Uploading...' : 'Upload Asset'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Asset List */}
                    <div className="lg:col-span-2">
                        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                            {assets.map((asset) => (
                                <div key={asset.id} className="bg-[#1e293b]/30 border border-[#334155]/50 rounded-lg p-3 group relative">
                                    <div className="aspect-square bg-[#0f172a] rounded flex items-center justify-center mb-2 overflow-hidden border border-[#334155]/30">
                                        <img src={asset.file_url} alt={asset.name} className="max-w-full max-h-full object-contain p-2" />
                                    </div>
                                    <h3 className="text-xs font-medium text-slate-300 truncate text-center">{asset.name}</h3>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'patterns' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Create Pattern Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-[#1e293b]/50 border border-[#334155] rounded-xl p-6">
                            <h2 className="text-lg font-semibold text-white mb-4">Create New Pattern</h2>
                            <form onSubmit={handleCreatePattern} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Pattern Name</label>
                                    <input
                                        type="text"
                                        value={newPattern.name}
                                        onChange={(e) => setNewPattern({ ...newPattern, name: e.target.value })}
                                        placeholder="e.g. Classic Soccer Kit"
                                        className="w-full px-4 py-2 bg-[#0f172a] border border-[#334155] rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Sport</label>
                                    <select
                                        value={newPattern.sport}
                                        onChange={(e) => setNewPattern({ ...newPattern, sport: e.target.value })}
                                        className="w-full px-4 py-2 bg-[#0f172a] border border-[#334155] rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                    >
                                        <option value="Soccer">Soccer</option>
                                        <option value="Basketball">Basketball</option>
                                        <option value="Baseball">Baseball</option>
                                        <option value="Running">Running</option>
                                    </select>
                                </div>

                                <div className="space-y-3 pt-2">
                                    <label className="flex justify-between items-center text-xs font-medium text-slate-400 uppercase tracking-wider">
                                        Views & SVG Backgrounds
                                        <button
                                            type="button"
                                            onClick={addViewField}
                                            className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                                        >
                                            <Plus size={12} /> Add View
                                        </button>
                                    </label>
                                    {patternViews.map((view, idx) => (
                                        <div key={idx} className="p-3 bg-[#0f172a] border border-[#334155] rounded-lg space-y-2">
                                            <div className="flex gap-2">
                                                <select
                                                    value={view.view_type}
                                                    onChange={(e) => updateViewFieldValue(idx, 'view_type', e.target.value)}
                                                    className="flex-1 px-2 py-1 bg-[#1e293b] border border-[#334155] rounded text-xs text-white"
                                                >
                                                    <option value="front">Front</option>
                                                    <option value="back">Back</option>
                                                    <option value="left_sleeve">Left Sleeve</option>
                                                    <option value="right_sleeve">Right Sleeve</option>
                                                </select>
                                                {patternViews.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeViewField(idx)}
                                                        className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                )}
                                            </div>

                                            <div className="relative group">
                                                <textarea
                                                    value={view.background_svg}
                                                    onChange={(e) => updateViewFieldValue(idx, 'background_svg', e.target.value)}
                                                    placeholder="Paste SVG code or upload file..."
                                                    className="w-full h-24 px-3 py-2 bg-[#0d1117] border border-[#334155] rounded text-[10px] font-mono text-slate-300 focus:outline-none focus:border-indigo-500/50"
                                                    required
                                                />
                                                <div className="absolute right-2 bottom-2">
                                                    <label className="flex items-center gap-1.5 px-2 py-1 bg-[#1e293b] hover:bg-[#334155] text-[10px] text-slate-300 rounded border border-[#334155] cursor-pointer transition-colors">
                                                        <Upload size={10} />
                                                        Upload File
                                                        <input
                                                            type="file"
                                                            className="hidden"
                                                            accept=".svg"
                                                            onChange={(e) => handleSvgFileUpload(idx, e)}
                                                        />
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    type="submit"
                                    disabled={creatingPattern || !newPattern.name}
                                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-indigo-500/20"
                                >
                                    {creatingPattern ? 'Creating...' : 'Finalize Pattern'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Patterns List */}
                    <div className="lg:col-span-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {patterns.map((pattern) => (
                                <div key={pattern.id} className="bg-[#1e293b]/30 border border-[#334155]/50 rounded-lg p-4 flex gap-4 items-center">
                                    <div className="w-16 h-16 bg-[#0f172a] rounded flex items-center justify-center border border-[#334155]/30">
                                        <Layers className="text-slate-600" size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-white">{pattern.name}</h3>
                                        <p className="text-xs text-slate-500 uppercase tracking-tighter">{pattern.sport}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'colors' && (
                <div className="bg-[#1e293b]/30 border border-[#334155]/50 rounded-xl p-8">
                    <h2 className="text-lg font-semibold text-white mb-6">Global Color Presets</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4 mb-8">
                        {/* Placeholder for real colors from DB later */}
                        {['#ffffff', '#000000', '#ee242c', '#004a99', '#ffcc00', '#00a651', '#f26522', '#662d91'].map(color => (
                            <div key={color} className="flex flex-col items-center gap-2">
                                <div
                                    className="w-12 h-12 rounded-lg border border-[#334155] shadow-lg"
                                    style={{ backgroundColor: color }}
                                />
                                <span className="text-[10px] text-slate-500 font-mono uppercase">{color}</span>
                            </div>
                        ))}
                    </div>
                    <div className="p-6 bg-indigo-500/5 border border-indigo-500/20 rounded-xl flex items-start gap-4">
                        <AlertCircle className="text-indigo-400 shrink-0 mt-0.5" size={20} />
                        <div>
                            <h3 className="text-sm font-medium text-white mb-1">Brand Color Sync</h3>
                            <p className="text-xs text-slate-400 mb-0">
                                Definining global colors here will automatically update the "Brand Colors" palette in the Editor Property Panel for all users.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
