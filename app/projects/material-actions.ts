'use server'

import db from '@/lib/db';
import { revalidatePath } from 'next/cache';

// Inside app/projects/material-actions.ts
export async function deleteMaterials(ids: string[], projectId: string) {
  await db.material.deleteMany({
    where: { id: { in: ids } } // Deletes multiple at once
  });
  revalidatePath(`/projects/${projectId}`);
}

export async function updateMaterial(id: string, data: any, projectId: string) {
  try {
    await db.material.update({
      where: { id },
      data: data // This sends { shopDrawingStatus: "REVIEWED" }
    });

    // This is the "Refresh" command
    revalidatePath(`/projects/${projectId}`); 
    return { success: true };
  } catch (error) {
    console.error("Update Error:", error);
    return { success: false };
  }
}