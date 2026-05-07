// app/projects/page.tsx
// React Server Component — fetches directly from Neon via Prisma
import db from '@/lib/db';
import Link from 'next/link';
import {
  LayoutGrid,
  Package,
  Truck,
  AlertTriangle,
  ChevronRight,
  Calendar,
  Plus,
  Upload,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
type ProjectWithCounts = Awaited<ReturnType<typeof getProjects>>[number];

// ─── Data Fetching ────────────────────────────────────────────────────────────
async function getProjects() {
  return db.project.findMany({
    orderBy: { projectName: 'asc' },
    include: {
      _count: {
        select: { materials: true },
      },
      materials: {
        select: {
          status: true,
          receivedQty: true,
          estimatedQty: true,
        },
      },
      members: {
        include: { user: { select: { name: true, role: true } } },
        where: { role: 'PM' },
        take: 1,
      },
    },
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const statusConfig: Record<
  string,
  { label: string; color: string }
> = {
  ACTIVE:   { label: 'Active',   color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  REVIEW:   { label: 'Review',   color: 'bg-amber-50 text-amber-700 border-amber-200'       },
  ON_HOLD:  { label: 'On Hold',  color: 'bg-slate-100 text-slate-500 border-slate-200'      },
};

function progressBarColor(p: number) {
  if (p >= 80) return 'bg-emerald-500';
  if (p >= 50) return 'bg-blue-500';
  if (p >= 25) return 'bg-amber-500';
  return 'bg-red-500';
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function deriveCounts(project: ProjectWithCounts) {
  const total    = project._count.materials;
  const pending  = project.materials.filter((m) => m.status === 'PENDING' || m.status === 'RELEASED').length;
  const shipped  = project.materials.filter((m) => m.status === 'SHIPPED').length;
  const critical = project.materials.filter(
    (m) => m.status !== 'RECEIVED' && m.estimatedQty > 0 && m.receivedQty === 0
  ).length;
  return { total, pending, shipped, critical };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({
  icon,
  value,
  label,
  color,
  bg,
}: {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  color: string;
  bg: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3 shadow-sm">
      <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
        <span className={color}>{icon}</span>
      </div>
      <div>
        <p className={`text-xl font-bold leading-none ${color}`}>{value}</p>
        <p className="text-[11px] text-slate-400 mt-0.5">{label}</p>
      </div>
    </div>
  );
}

function ProjectCard({ project }: { project: ProjectWithCounts }) {
  const sc     = statusConfig[project.status] ?? statusConfig['ACTIVE'];
  const counts = deriveCounts(project);
  const pm     = project.members[0]?.user;

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group block bg-white rounded-2xl border border-slate-200 shadow-sm
                 hover:shadow-lg hover:-translate-y-0.5 hover:border-blue-300
                 transition-all duration-200"
    >
      {/* Header */}
      <div className="p-5 pb-3">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-mono text-slate-400 tracking-widest mb-1">
              {project.projectNumber}
            </p>
            <h3 className="font-semibold text-slate-900 text-[15px] leading-snug
                           group-hover:text-blue-700 transition-colors line-clamp-2">
              {project.projectName}
            </h3>
          </div>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs
                        font-medium border flex-shrink-0 ${sc.color}`}
          >
            {sc.label}
          </span>
        </div>
        {project.clientName && (
          <p className="text-xs text-slate-400 truncate">{project.clientName}</p>
        )}
      </div>

      {/* Progress Bar */}
      <div className="px-5 pb-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] text-slate-400 font-medium">Overall Progress</span>
          <span className="text-[11px] font-bold text-slate-600">{project.progress}%</span>
        </div>
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${progressBarColor(project.progress)}`}
            style={{ width: `${project.progress}%` }}
          />
        </div>
      </div>

      {/* Stats Row */}
      <div className="border-t border-slate-100 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Total Items */}
          <div className="flex flex-col items-center">
            <span className="text-lg font-bold leading-none text-slate-800">
              {counts.total.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400 mt-0.5">Items</span>
          </div>
          <div className="w-px h-6 bg-slate-100" />
          {/* Pending */}
          <div className="flex flex-col items-center">
            <span className="text-lg font-bold leading-none text-slate-800">
              {counts.pending}
            </span>
            <span className="text-[10px] text-slate-400 mt-0.5">Pending</span>
          </div>
          {/* Critical — only show if > 0 */}
          {counts.critical > 0 && (
            <>
              <div className="w-px h-6 bg-slate-100" />
              <div className="flex flex-col items-center">
                <span className="text-lg font-bold leading-none text-orange-500">
                  {counts.critical}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5">Critical</span>
              </div>
            </>
          )}
        </div>

        {/* PM Avatar + Chevron */}
        <div className="flex items-center gap-2">
          {pm && (
            <span className="w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs
                             font-semibold flex items-center justify-center flex-shrink-0">
              {getInitials(pm.name)}
            </span>
          )}
          <ChevronRight
            size={16}
            className="text-slate-300 group-hover:text-blue-500
                       group-hover:translate-x-0.5 transition-all"
          />
        </div>
      </div>

      {/* Footer — updated date */}
      <div className="px-5 pb-4 flex items-center gap-1.5">
        <Calendar size={11} className="text-slate-300" />
        <span className="text-[10px] text-slate-400">
          Updated {new Date(project.updatedAt).toLocaleDateString('en-CA', {
            month: 'short', day: 'numeric', year: 'numeric',
          })}
        </span>
      </div>
    </Link>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default async function ProjectsPage() {
  const projects = await getProjects();

  const totalMaterials = projects.reduce((s, p) => s + p._count.materials, 0);
  const activeCount    = projects.filter((p) => p.status === 'ACTIVE').length;
  const totalPending   = projects.reduce((s, p) => s + deriveCounts(p).pending, 0);
  const totalCritical  = projects.reduce((s, p) => s + deriveCounts(p).critical, 0);

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Top Bar ───────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <Package size={16} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-[13px] leading-none tracking-tight text-slate-900">
                MatFlow
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-none">
                Material Management
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            
            <Link href="/projects/new">
              <button className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600
                          text-white text-sm font-semibold rounded-xl transition
                          shadow-sm shadow-orange-200">
                <Plus size={16} />
                <span className="hidden sm:inline">New Project</span>
              </button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-6 pb-24">

        {/* ── Page Title ────────────────────────────────────────────────── */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Project Dashboard</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {projects.length} project{projects.length !== 1 ? 's' : ''} · Select a project to view materials
          </p>
        </div>

        {/* ── KPI Stats Bar ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <StatCard
            icon={<LayoutGrid size={18} />}
            value={activeCount}
            label="Active Projects"
            color="text-blue-600"
            bg="bg-blue-50"
          />
          <StatCard
            icon={<Package size={18} />}
            value={totalMaterials.toLocaleString()}
            label="Total Line Items"
            color="text-slate-700"
            bg="bg-slate-50"
          />
          <StatCard
            icon={<Truck size={18} />}
            value={totalPending}
            label="Pending Deliveries"
            color="text-amber-600"
            bg="bg-amber-50"
          />
          <StatCard
            icon={<AlertTriangle size={18} />}
            value={totalCritical}
            label="Critical Shortages"
            color="text-orange-600"
            bg="bg-orange-50"
          />
        </div>

        {/* ── Filter Bar ────────────────────────────────────────────────── */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 mb-5 scrollbar-none">
          {['All Projects', 'Active', 'Review', 'On Hold'].map((f, i) => (
            <button
              key={f}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all
                ${i === 0
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300 hover:text-slate-700'
                }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* ── Project Grid ──────────────────────────────────────────────── */}
        {projects.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <Package size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-semibold text-slate-500">No projects yet</p>
            <p className="text-sm mt-1">Create your first project to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}