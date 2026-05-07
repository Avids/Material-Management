'use server'

import { put } from '@vercel/blob';
import db from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function uploadDocument(formData: FormData) {
  const file = formData.get('file') as File;
  const materialId = formData.get('materialId') as string;
  const fileType = formData.get('fileType') as 'POD' | 'BOL' | 'MTR';

  // 1. Get your actual User ID from the database
  // We'll look for 'Sina' since that's what we seeded
  const user = await db.user.findFirst({
    where: { name: 'Sina' }
  });

  if (!user) throw new Error("User not found in database");

  // 2. Upload to Vercel Blob
  const blob = await put(file.name, file, {
    access: 'public',
  });

  // 3. Save the link in Prisma using your REAL ID
  await db.document.create({
    data: {
      materialId: materialId,
      fileUrl: blob.url,
      fileType: fileType,
      uploadedBy: user.id, // This replaces the placeholder
    },
  });

  revalidatePath('/projects/[id]', 'page');
  return blob.url;
}