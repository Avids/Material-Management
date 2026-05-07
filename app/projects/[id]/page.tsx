import { notFound } from 'next/navigation';
import DeleteProjectButton from '@/components/DeleteProjectButton';
import Link from 'next/link';
import { deleteProject } from '@/app/projects/project-actions';
import { 
  ChevronLeft, 
  Package, 
  Truck, 
  CheckCircle2, 
  Settings, 
  Upload, 
  Plus, 
  AlertCircle, 
  Paperclip,
  Clock,
  Trash2
} from 'lucide-react';
import db from '@/lib/db';
import MaterialList from '@/components/MaterialList'; // Added Import
import ImportBOMModal from '@/components/ImportBOMModal';

async function getProjectDetails(id: string) {
  return await db.project.findUnique({
    where: { id },
    include: {
      materials: {
        orderBy: {
          sequence: 'asc', // <--- This STABILIZES the rows
        },
      },
    },
  });
}

export default async function ProjectDetailPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const { id } = await params; 
  const project = await getProjectDetails(id);

  if (!project) notFound();

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* Header Section */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/projects" className="p-2 hover:bg-slate-100 rounded-full transition">
                <ChevronLeft size={20} className="text-slate-500" />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-slate-900">{project.name}</h1>
                <p className="text-sm text-slate-500 font-medium">Job #{project.jobId || 'N/A'}</p>
              </div>
            </div>

            {/* Around line 58 in page.tsx */}
            <div className="flex items-center gap-3">
              <ImportBOMModal projectId={project.id} />
              
              {/* The new fixed button */}
              <DeleteProjectButton projectId={project.id} />

              <button className="p-2 text-slate-400 hover:text-slate-600 transition">
                <Settings size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        {/* Project Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
                <Package size={20} />
              </div>
              <h3 className="font-semibold text-slate-700">Total Items</h3>
            </div>
            <p className="text-3xl font-bold text-slate-900">{project.materials.length}</p>
          </div>
          {/* Add more stat cards as needed... */}
        </div>

        {/* The Live Material List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              Bill of Materials
              <span className="text-xs font-medium bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                Active
              </span>
            </h2>
          </div>
          
          {/* This is your new interactive component */}
          <MaterialList 
            materials={project.materials} 
            projectId={project.id} 
          />
        </div>

        {/* Footer Note */}
        <div className="mt-6 flex items-center justify-center gap-2 text-slate-400">
          <Clock size={14} />
          <p className="text-xs italic text-center">
            Last update sync: {new Date().toLocaleTimeString()}
          </p>
        </div>
      </main>
    </div>
  );
}