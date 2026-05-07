'use client'

import { useState } from 'react';
import { uploadDocument } from '@/app/projects/upload-action';
import { Upload, FileText, CheckCircle } from 'lucide-react';

export default function FileUploadModal({ materialId }: { materialId: string }) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDone, setIsDone] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('materialId', materialId);
    formData.append('fileType', 'POD');

    await uploadDocument(formData);
    setIsUploading(false);
    setIsDone(true);
    setTimeout(() => setIsDone(false), 3000);
  }

  return (
    <label className="cursor-pointer p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition relative">
      {isUploading ? <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full" /> : 
       isDone ? <CheckCircle size={16} className="text-emerald-500" /> : <Upload size={16} />}
      <input type="file" className="hidden" onChange={handleFile} accept=".pdf,.jpg,.png" />
    </label>
  );
}