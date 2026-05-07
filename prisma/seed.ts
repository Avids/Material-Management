// ============================================================
// MatFlow — Database Seed Script
// prisma/seed.ts
// ============================================================

import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

dotenv.config();

// Prisma 7 + prisma.config.ts requires explicit adapter when running
// outside the Next.js runtime (i.e. in seed scripts)
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const db = new PrismaClient({ adapter });

type MaterialStatus = 'PENDING' | 'RELEASED' | 'SHIPPED' | 'RECEIVED';
type DrawingStatus  = 'NOT_SUBMITTED' | 'PENDING_REVIEW' | 'APPROVED';
type FileType       = 'BOL' | 'POD' | 'MTR' | 'SHOP_DRAWING';

async function main() {
  console.log('🚀 Starting MatFlow seed process...');

  // ── 1. WIPE ALL TABLES ───────────────────────────────────────────────────
  console.log('🗑️  Clearing existing data...');
  await db.document.deleteMany();
  await db.material.deleteMany();
  await db.projectMember.deleteMany();
  await db.project.deleteMany();
  await db.supplier.deleteMany();
  await db.user.deleteMany();
  console.log('✅ All tables cleared.\n');

  // ── 2. USERS ─────────────────────────────────────────────────────────────
  console.log('👤 Creating users...');
  const pm = await db.user.create({
    data: { name: 'Sina', email: 'sina@matflow.io', role: 'PM' },
  });
  const foreman = await db.user.create({
    data: { name: 'Derek Nkomo', email: 'derek.nkomo@matflow.io', role: 'FOREMAN' },
  });
  console.log(`  ✔ ${pm.name} (PM), ${foreman.name} (FOREMAN)\n`);

  // ── 3. SUPPLIERS ─────────────────────────────────────────────────────────
  console.log('🏭 Creating suppliers...');
  const supplierA = await db.supplier.create({
    data: { name: 'Apex Electrical Solutions', contactName: 'Mark Tanner', email: 'mark.tanner@apexelectrical.com', phone: '+1 (416) 555-0182' },
  });
  const supplierB = await db.supplier.create({
    data: { name: 'BridgeTech Supply Co.', contactName: 'Priya Mehta', email: 'priya.mehta@bridgetech.com', phone: '+1 (905) 555-0247' },
  });
  console.log(`  ✔ ${supplierA.name}, ${supplierB.name}\n`);

  // ── 4. PROJECT ────────────────────────────────────────────────────────────
  console.log('🏗️  Creating project...');
  const project = await db.project.create({
    data: {
      projectNumber: 'PRJ-2024-001',
      projectName:   'Harbour Bridge Expansion',
      clientName:    'City Infrastructure Authority',
      status:        'ACTIVE',
      progress:      68,
    },
  });
  console.log(`  ✔ ${project.projectName}\n`);

  // ── 5. PROJECT MEMBERS ───────────────────────────────────────────────────
  console.log('🔗 Assigning team members...');
  await db.projectMember.createMany({
    data: [
      { projectId: project.id, userId: pm.id,     role: 'PM'      },
      { projectId: project.id, userId: foreman.id, role: 'FOREMAN' },
    ],
  });
  console.log(`  ✔ ${pm.name} → PM, ${foreman.name} → FOREMAN\n`);

  // ── 6. MATERIALS ─────────────────────────────────────────────────────────
  console.log('📦 Creating materials...');
  const materialsData = [
    // RECEIVED
    { itemNumber: 'E-001',   description: 'Main Distribution Panel — 4000A, 480V, 3-Phase',       estimatedQty: 1,   orderedQty: 1,   shippedQty: 1,   receivedQty: 1,   status: 'RECEIVED' as MaterialStatus, shopDrawingStatus: 'APPROVED' as DrawingStatus,      location: 'Electrical Room — Level B1',              drawingNumber: 'E-101', isOwnerSupplied: false, supplierId: supplierA.id, projectId: project.id, estShipDate: new Date('2024-09-10'), note: 'Installed and energized.' },
    { itemNumber: 'E-002',   description: 'Cable Tray — Ladder Type, 600mm Wide, HDG',             estimatedQty: 120, orderedQty: 120, shippedQty: 120, receivedQty: 115, status: 'RECEIVED' as MaterialStatus, shopDrawingStatus: 'APPROVED' as DrawingStatus,      location: 'Cable Tray Route — Levels 1–4',           drawingNumber: 'E-205', isOwnerSupplied: false, supplierId: supplierA.id, projectId: project.id, estShipDate: new Date('2024-09-20'), note: '5 units damaged. Replacement on next PO.' },
    { itemNumber: 'S-001',   description: 'Anchor Bolts — M36 x 300mm, Grade 8.8, HDG',           estimatedQty: 200, orderedQty: 200, shippedQty: 200, receivedQty: 200, status: 'RECEIVED' as MaterialStatus, shopDrawingStatus: 'NOT_SUBMITTED' as DrawingStatus, location: 'Pier Foundations — East & West Abutments', drawingNumber: 'S-312', isOwnerSupplied: false, supplierId: supplierB.id, projectId: project.id, estShipDate: new Date('2024-08-15') },
    // SHIPPED
    { itemNumber: 'E-003',   description: 'Variable Frequency Drive — 75kW, IP54 Enclosure',      estimatedQty: 4,   orderedQty: 4,   shippedQty: 2,   receivedQty: 0,   status: 'SHIPPED'   as MaterialStatus, shopDrawingStatus: 'APPROVED' as DrawingStatus,      location: 'Pump Room — Level B2',                    drawingNumber: 'E-318', isOwnerSupplied: false, supplierId: supplierA.id, projectId: project.id, estShipDate: new Date('2024-11-05'), note: 'Partial — 2 units en route. Remaining 2 ETA Nov 18.' },
    { itemNumber: 'S-002',   description: 'Structural Steel — W310x97 Beams, Grade 350W',         estimatedQty: 48,  orderedQty: 48,  shippedQty: 48,  receivedQty: 0,   status: 'SHIPPED'   as MaterialStatus, shopDrawingStatus: 'APPROVED' as DrawingStatus,      location: 'Main Span — Grid Lines A–F',              drawingNumber: 'S-101', isOwnerSupplied: false, supplierId: supplierB.id, projectId: project.id, estShipDate: new Date('2024-11-12'), note: 'Confirm crane availability before delivery.' },
    // RELEASED
    { itemNumber: 'E-004',   description: 'Transformer — 2000 kVA, 13.8kV / 480V, ONAN Cooling', estimatedQty: 1,   orderedQty: 1,   shippedQty: 0,   receivedQty: 0,   status: 'RELEASED'  as MaterialStatus, shopDrawingStatus: 'PENDING_REVIEW' as DrawingStatus, location: 'Main Substation — Pad Mount',             drawingNumber: 'E-001', isOwnerSupplied: false, supplierId: supplierA.id, projectId: project.id, estShipDate: new Date('2024-12-01'), note: 'Long-lead item. Shop drawings submitted Oct 14.' },
    // PENDING
    { itemNumber: 'M-001',   description: 'Expansion Joint Assembly — Bridge Deck, 100mm Range',  estimatedQty: 6,   orderedQty: 0,   shippedQty: 0,   receivedQty: 0,   status: 'PENDING'   as MaterialStatus, shopDrawingStatus: 'NOT_SUBMITTED' as DrawingStatus, location: 'Bridge Deck — Expansion Joint Locations',  drawingNumber: 'S-450', isOwnerSupplied: false, supplierId: supplierB.id, projectId: project.id, note: 'Awaiting final deck elevation survey.' },
    { itemNumber: 'OWN-001', description: 'Navigation Lighting System — FAA Type L-810',          estimatedQty: 12,  orderedQty: 0,   shippedQty: 0,   receivedQty: 0,   status: 'PENDING'   as MaterialStatus, shopDrawingStatus: 'NOT_SUBMITTED' as DrawingStatus, location: 'Bridge Pylon — Top & Mid Levels',          drawingNumber: 'E-520', isOwnerSupplied: true,  supplierId: null, projectId: project.id, note: 'Owner supplied. Coordinate with City Infrastructure Authority.' },
  ];

  for (const mat of materialsData) {
    const created = await db.material.create({ data: mat });
    console.log(`  ✔ [${created.status.padEnd(8)}] ${created.itemNumber}`);
  }

  // ── 7. DOCUMENTS ─────────────────────────────────────────────────────────
  console.log('\n📄 Attaching documents...');
  const receivedMaterials = await db.material.findMany({
    where: { projectId: project.id, status: 'RECEIVED' }, take: 2,
  });
  for (const mat of receivedMaterials) {
    await db.document.create({
      data: { materialId: mat.id, fileUrl: `https://blob.vercel-storage.com/matflow/seed/pod-${mat.itemNumber?.toLowerCase()}.pdf`, fileType: 'POD' as FileType, uploadedBy: foreman.id },
    });
    console.log(`  ✔ POD → ${mat.itemNumber}`);
  }
  const shippedMat = await db.material.findFirst({ where: { projectId: project.id, status: 'SHIPPED' } });
  if (shippedMat) {
    await db.document.create({
      data: { materialId: shippedMat.id, fileUrl: `https://blob.vercel-storage.com/matflow/seed/bol-${shippedMat.itemNumber?.toLowerCase()}.pdf`, fileType: 'BOL' as FileType, uploadedBy: pm.id },
    });
    console.log(`  ✔ BOL → ${shippedMat.itemNumber}`);
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ Seed complete!');
  console.log(`   • 1 Project   : ${project.projectName}`);
  console.log(`   • 2 Suppliers : ${supplierA.name}, ${supplierB.name}`);
  console.log(`   • 2 Users     : ${pm.name} (PM), ${foreman.name} (FOREMAN)`);
  console.log('   • 8 Materials : 3 RECEIVED · 2 SHIPPED · 1 RELEASED · 2 PENDING');
  console.log('   • 3 Documents : 2 PODs · 1 BOL');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(async () => { await db.$disconnect(); });