'use server'

import db from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createProject(formData: FormData) {
  const projectName = formData.get('projectName') as string;
  const projectNumber = formData.get('projectNumber') as string;
  const clientName = formData.get('clientName') as string;

  // 1. Create the project in the database
  const project = await db.project.create({
    data: {
      projectName,
      projectNumber,
      clientName,
      status: 'ACTIVE',
      progress: 0,
    },
  });

  // 2. Fetch 'Sina' to assign as the PM automatically
  const user = await db.user.findFirst({ where: { name: 'Sina' } });
  
  if (user) {
    await db.projectMember.create({
      data: {
        projectId: project.id,
        userId: user.id,
        role: 'PM',
      },
    });
  }

  revalidatePath('/projects');
  redirect('/projects');
}