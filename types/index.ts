// The core User roles for your project team
export type UserRole = 'PM' | 'COORDINATOR' | 'FOREMAN' | 'SUPPLIER';
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
// Statuses for the Material Lifecycle
export type MaterialStatus = 'PENDING' | 'RELEASED' | 'SHIPPED' | 'RECEIVED';
export type DrawingStatus = 'NOT_SUBMITTED' | 'PENDING_REVIEW' | 'APPROVED';
export interface Project {
  id: string;
  projectNumber: string;
  projectName: string;
  clientName?: string;
  status: 'ACTIVE' | 'REVIEW' | 'ON_HOLD';
  progress: number; // 0 to 100
}
export interface Material {
  id: string;
  projectId: string;
  supplierId?: string;

  // From Excel BOM
  itemNumber?: string;
  description: string;
  estimatedQty: number;
  location?: string;
  drawingNumber?: string;
  isOwnerSupplied: boolean;
  note?: string;

  // Tracking Data
  status: MaterialStatus;
  shopDrawingStatus: DrawingStatus;
  orderedQty: number;
  shippedQty: number; // For partial shipments
  receivedQty: number;
  estShipDate?: Date;

  // Documents
  documents: ProjectDocument[];
}
export interface ProjectDocument {
  id: string;
  materialId: string;
  fileUrl: string;
  fileType: 'BOL' | 'POD' | 'MTR' | 'SHOP_DRAWING';
  uploadedBy: string;
  uploadedAt: Date;
}
export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone?: string;
}
