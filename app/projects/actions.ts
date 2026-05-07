'use server'

import db from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function updateMaterialStatus(data: {
  id: string,
  receivedQty: number,
  status: 'PENDING' | 'RELEASED' | 'SHIPPED' | 'RECEIVED',
  note?: string
}) {
  await db.material.update({
    where: { id: data.id },
    data: {
      receivedQty: data.receivedQty,
      status: data.status,
      note: data.note,
    },
  });

  // This refreshes the dashboard instantly
  revalidatePath('/projects/[id]', 'page');
}