'use server'

import db from '@/lib/db';
import * as XLSX from 'xlsx';
import { revalidatePath } from 'next/cache';

export async function importBOM(formData: FormData, projectId: string) {
  try {
    const file = formData.get('file') as File;
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
    const lastMaterial = await db.material.findFirst({
      where: { projectId },
      orderBy: { sequence: 'desc' },
    });
    let startSequence = lastMaterial?.sequence || 0;

    const headerRowIndex = rawData.findIndex(row => 
      row.some(cell => String(cell).toLowerCase().includes('item'))
    );
    
    const headers = rawData[headerRowIndex].map(h => String(h).trim().toLowerCase());
    const dataRows = rawData.slice(headerRowIndex + 1);

    // Get current count to handle sequential numbering across multiple uploads
    const currentCount = await db.material.count({ where: { projectId } });

      const materialsToCreate = dataRows
        .filter(row => row.length > 0 && row[headers.indexOf('item')])
        .map((row, index) => {
        const getVal = (possibleNames: string[]) => {
          const idx = headers.findIndex(h => possibleNames.some(name => h.includes(name)));
          return idx !== -1 ? String(row[idx]) : null;
        };

        return {
          projectId,
          sequence: ++startSequence, // This assigns a PERMANENT 1, 2, 3...
          description: String(getVal(['description', 'desc']) || ''),
          system: getVal(['system', 'service']),
          location: getVal(['location', 'area', 'floor']),
          estimatedQty: Math.round(Number(getVal(['quantity', 'qty']))) || 0,
          status: 'PENDING',
          isOwnerSupplied: false,
        };
      });

    // NOTE: Removed skipDuplicates to allow same descriptions for different systems
    await db.material.createMany({ data: materialsToCreate });

    revalidatePath(`/projects/${projectId}`);
    return { success: true, count: materialsToCreate.length };
  } catch (error: any) {
    return { error: error.message };
  }
}