import { createProject } from '../create-action';
import Link from 'next/link';
import { ChevronLeft, LayoutGrid, Save } from 'lucide-react';

export default function NewProjectPage() {
  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/projects" className="p-2 hover:bg-slate-100 rounded-full transition">
              <ChevronLeft size={20} className="text-slate-600" />
            </Link>
            <h1 className="font-bold text-slate-900">Create New Project</h1>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
              <LayoutGrid size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">Project Setup</h2>
              <p className="text-xs text-slate-400">Enter the core details for the new contract.</p>
            </div>
          </div>

          <form action={createProject} className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Project Name
                </label>
                <input 
                  name="projectName" 
                  required 
                  placeholder="e.g. Union Station Lighting"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Project #
                </label>
                <input 
                  name="projectNumber" 
                  required 
                  placeholder="e.g. PRJ-2026-002"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Client Name
              </label>
              <input 
                name="clientName" 
                placeholder="e.g. Metrolinx"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition"
              />
            </div>

            <div className="pt-4">
              <button 
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-200 transition flex items-center justify-center gap-2"
              >
                <Save size={18} />
                Initialize Project
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}