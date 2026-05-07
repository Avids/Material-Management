'use client'

import { Trash2 } from 'lucide-react';
import { deleteProject } from '@/app/projects/project-actions';

export default function DeleteProjectButton({ projectId }: { projectId: string }) {
  return (
    <button 
      onClick={async () => {
        if (confirm("WARNING: This will permanently delete the project and all associated materials. Proceed?")) {
          await deleteProject(projectId);
        }
      }}
      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition"
      title="Delete Project"
    >
      <Trash2 size={20} />
    </button>
  );
}