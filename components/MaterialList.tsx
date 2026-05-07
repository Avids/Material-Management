'use client'

import { Trash2, Check, X, Edit2 } from 'lucide-react';
import { useState } from 'react';
import { deleteMaterials, updateMaterial } from '@/app/projects/material-actions';

export default function MaterialList({ materials, projectId }: { materials: any[], projectId: string }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // States for the row being edited
  const [editData, setEditData] = useState({
    description: "",
    system: "",
    location: "",
    estimatedQty: 0,
  });

  const startEditing = (m: any) => {
    setEditingId(m.id);
    setEditData({
      description: m.description,
      system: m.system || "",
      location: m.location || "",
      estimatedQty: m.estimatedQty,
    });
  };

  const handleSave = async (id: string) => {
    await updateMaterial(id, editData, projectId);
    setEditingId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Enter') handleSave(id);
    if (e.key === 'Escape') setEditingId(null);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Bulk Delete Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-orange-50 px-4 py-2 border-b border-orange-100 flex items-center justify-between animate-in fade-in slide-in-from-top-1">
          <span className="text-sm font-bold text-orange-700">{selectedIds.length} items selected</span>
          <button 
            onClick={() => confirm(`Delete ${selectedIds.length} items?`) && deleteMaterials(selectedIds, projectId).then(() => setSelectedIds([]))}
            className="flex items-center gap-2 bg-white border border-red-200 text-red-600 px-3 py-1 rounded-lg text-xs font-bold hover:bg-red-50"
          >
            <Trash2 size={14} /> Delete Selected
          </button>
        </div>
      )}

      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
          <tr>
            <th className="px-4 py-3 w-10">
              <input type="checkbox" onChange={(e) => setSelectedIds(e.target.checked ? materials.map(m => m.id) : [])} />
            </th>
            <th className="px-4 py-3 w-10">#</th>
            <th className="px-4 py-3">Description / Supplier</th>
            <th className="px-4 py-3">System / Location</th>
            <th className="px-4 py-3">Qty (Est)</th>
            <th className="px-4 py-3">Shop Dwg</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {materials.map((m) => {
            const isEditing = editingId === m.id;
            return (
              <tr key={m.id} className={`hover:bg-slate-50/50 group ${selectedIds.includes(m.id) ? 'bg-orange-50/30' : ''}`}>
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selectedIds.includes(m.id)} onChange={() => setSelectedIds(prev => prev.includes(m.id) ? prev.filter(id => id !== m.id) : [...prev, m.id])} />
                </td>
                <td className="px-4 py-3 text-slate-400 font-mono">{m.sequence}</td>
                
                {/* Description & Supplier */}
                <td className="px-4 py-3" onDoubleClick={() => startEditing(m)}>
                  {isEditing ? (
                    <input autoFocus className="w-full border rounded px-2 py-1 outline-orange-500" value={editData.description} onChange={e => setEditData({...editData, description: e.target.value})} onKeyDown={e => handleKeyDown(e, m.id)} />
                  ) : (
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-800">{m.description}</span>
                      <span className="text-[10px] text-slate-400 uppercase">{m.supplier?.name || 'No Supplier'}</span>
                    </div>
                  )}
                </td>

                {/* System & Location */}
                <td className="px-4 py-3" onDoubleClick={() => startEditing(m)}>
                  {isEditing ? (
                    <div className="flex flex-col gap-1">
                      <input placeholder="System" className="text-xs border rounded px-1" value={editData.system} onChange={e => setEditData({...editData, system: e.target.value})} onKeyDown={e => handleKeyDown(e, m.id)} />
                      <input placeholder="Location" className="text-xs border rounded px-1" value={editData.location} onChange={e => setEditData({...editData, location: e.target.value})} onKeyDown={e => handleKeyDown(e, m.id)} />
                    </div>
                  ) : (
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">{m.system || '---'}</span>
                      <span className="text-xs text-slate-500">{m.location || '---'}</span>
                    </div>
                  )}
                </td>

                {/* Quantity */}
                <td className="px-4 py-3" onDoubleClick={() => startEditing(m)}>
                  {isEditing ? (
                    <input type="number" className="w-16 border rounded px-1" value={editData.estimatedQty} onChange={e => setEditData({...editData, estimatedQty: parseInt(e.target.value) || 0})} onKeyDown={e => handleKeyDown(e, m.id)} />
                  ) : (
                    <span className="text-lg font-bold text-slate-700">{m.estimatedQty}</span>
                  )}
                </td>

                {/* Shop Drawing Status */}
                  <td className="px-4 py-3">
                    <select 
                      // This value must come directly from the material object provided by the DB
                      value={m.shopDrawingStatus} 
                      onChange={async (e) => {
                        const newVal = e.target.value;
                        console.log("PM Update Triggered:", m.id, newVal); // This WILL show in console now
                        
                        try {
                          const response = await updateMaterial(m.id, { shopDrawingStatus: newVal }, projectId);
                          if (!response.success) {
                            alert("Project Sync Failed. Please check database connection.");
                          }
                        } catch (err) {
                          console.error("Critical Update Failure:", err);
                        }
                      }}
                      className="text-[10px] font-bold bg-slate-100 rounded px-2 py-1 outline-none border-none cursor-pointer hover:bg-slate-200 transition"
                    >
                      <option value="NOT_SUBMITTED">NOT SUBMITTED</option>
                      <option value="PENDING">PENDING</option>
                      <option value="SUBMITTED">SUBMITTED</option>
                      <option value="REVIEWED_AS_NOTED">REVIEWED AS NOTED</option>
                      <option value="REVIEWED">REVIEWED</option>
                      <option value="REVISE_AND_RESUBMIT">REVISE AND RESUBMIT</option>
                      <option value="FOR_RECORD">FOR RECORD</option>
                    </select>
                  </td>

                {/* Project Status */}
                <td className="px-4 py-3">
                  <select 
                    value={m.status} 
                    onChange={(e) => updateMaterial(m.id, { status: e.target.value }, projectId)}
                    className="bg-orange-50 text-orange-700 text-[10px] font-black px-2 py-1 rounded-lg outline-none"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="ORDERED">ORDERED</option>
                    <option value="RECEIVED">RECEIVED</option>
                  </select>
                </td>

                <td className="px-4 py-3 text-right">
                  {isEditing ? (
                    <button onClick={() => handleSave(m.id)} className="text-emerald-500"><Check size={16}/></button>
                  ) : (
                    <button onClick={() => confirm('Delete?') && deleteMaterials([m.id], projectId)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"><Trash2 size={16}/></button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}