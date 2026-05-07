'use client'

import { useState } from 'react';
import { Upload, CheckCircle, Loader2, AlertTriangle } from 'lucide-react';
import { importBOM } from '@/app/projects/import-bom-action';

export default function ImportBOMModal({ projectId }: { projectId: string }) {
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const result = await importBOM(formData, projectId);
      setLoading(false);
      
      if (result.error) {
        setError(result.error);
        alert(`Import Error: ${result.error}`); // Immediate feedback
      } else {
        setCount(result.count);
      }
    } catch (err) {
      setLoading(false);
      setError("Server communication failed.");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <label className="cursor-pointer flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold bg-white text-slate-600 border border-slate-200 hover:border-slate-300 transition shadow-sm">
        {loading ? <Loader2 className="animate-spin" size={15} /> : <Upload size={15} />}
        {error ? "Error - Try Again" : count ? `${count} Items Added` : 'Import BOM'}
        <input type="file" className="hidden" onChange={handleUpload} accept=".xlsx, .csv" />
      </label>
      {count && <CheckCircle size={16} className="text-emerald-500" />}
      {error && <AlertTriangle size={16} className="text-red-500" />}
    </div>
  );
}