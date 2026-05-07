'use server'

import db from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function deleteProject(projectId: string) {
  try {
    await db.project.delete({
      where: { id: projectId },
    });
    
    // Refresh the dashboard list
    revalidatePath('/projects');
  } catch (error) {
    console.error("Failed to delete project:", error);
    throw new Error("Could not delete project.");
  }
  
  // Send the user back to the main projects dashboard
  redirect('/projects');
}