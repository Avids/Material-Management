'use client'

import { useState } from 'react'
import { updateMaterialStatus } from '@/app/projects/actions'
import { Edit2, X, Check } from 'lucide-react'

export default function UpdateMaterialModal({ material }: { material: any }) {
  const [isOpen, setIsOpen] = useState(false)
  const [qty, setQty] = useState(material.receivedQty)
  const [status, setStatus] = useState(material.status)
  const [isPending, setIsPending] = useState(false)

  const handleSave = async () => {
    setIsPending(true)
    await updateMaterialStatus({
      id: material.id,
      receivedQty: Number(qty),
      status: status,
    })
    setIsPending(false)
    setIsOpen(false)
  }

  if (!isOpen) return (
    <button 
      onClick={() => setIsOpen(true)}
      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
    >
      <Edit2 size={16} />
    </button>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="font-bold text-slate-800 text-sm">Update Item: {material.itemNumber}</h3>
          <button onClick={() => setIsOpen(false)}><X size={18} className="text-slate-400" /></button>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">Received Quantity</label>
            <input 
              type="number" 
              value={qty} 
              onChange={(e) => setQty(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition"
            />
            <p className="text-[10px] text-slate-400 mt-1.5 italic">Estimated Qty: {material.estimatedQty}</p>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">Delivery Status</label>
            <select 
              value={status} 
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 outline-none"
            >
              <option value="PENDING">Pending</option>
              <option value="SHIPPED">Shipped</option>
              <option value="RECEIVED">Received</option>
            </select>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3">
          <button 
            disabled={isPending}
            onClick={handleSave}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2"
          >
            {isPending ? 'Saving...' : <><Check size={18} /> Save Update</>}
          </button>
        </div>
      </div>
    </div>
  )
}