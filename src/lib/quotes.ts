import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  authFetch,
  db,
  handleFirestoreError,
  storage,
} from './firebase';

export type QuoteStatus = 'new' | 'reviewed' | 'quoted' | 'closed';

export interface QuoteInput {
  customerName: string;
  phoneNumber: string;
  emailAddress: string;
  pickupLocation: string;
  deliveryLocation: string;
  serviceType: string;
  goodsDescription: string;
  additionalRequirements?: string;
  attachmentFile?: File | null;
}

export interface SavedQuoteRecord {
  quoteId: string;
  ownerId: string;
  customerName: string;
  phoneNumber: string;
  emailAddress: string;
  pickupLocation: string;
  deliveryLocation: string;
  serviceType: string;
  goodsDescription: string;
  additionalRequirements?: string;
  attachmentName?: string;
  storagePath?: string;
  storageUrl?: string;
  attachmentStoragePath?: string;
  attachmentStorageUrl?: string;
  status: QuoteStatus;
  createdAt?: unknown;
}

export interface SaveQuoteResult {
  quoteId: string;
  savedInDatabase: boolean;
  savedInStorage: boolean;
  storageWarning?: string;
  storageUrl?: string;
  attachmentStorageUrl?: string;
}

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const ALLOWED_ATTACHMENT_TYPES = [
  'application/pdf',
  'text/plain',
  'text/csv',
];

export function isAllowedAttachment(file: File): string | null {
  if (file.size <= 0) {
    return 'Attached file is empty.';
  }
  if (file.size > MAX_ATTACHMENT_BYTES) {
    return 'Attached file must be 5 MB or smaller.';
  }
  const okType =
    file.type.startsWith('image/') || ALLOWED_ATTACHMENT_TYPES.includes(file.type);
  if (!okType) {
    return 'Please attach an image, PDF, TXT, or CSV file.';
  }
  return null;
}

export function generateQuoteId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = Math.floor(100 + Math.random() * 900);
  return `QT-${ts}-${rnd}`;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'file';
}

export async function saveFreeQuoteToFirebase(
  input: QuoteInput,
): Promise<SaveQuoteResult> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with Google to save your quote.');
  }

  const quoteId = generateQuoteId();
  const cleanName = input.customerName.trim().slice(0, 100);
  const cleanPhone = input.phoneNumber.trim().slice(0, 32);
  const cleanEmail = input.emailAddress.trim().slice(0, 120);
  const cleanPickup = input.pickupLocation.trim().slice(0, 200);
  const cleanDelivery = input.deliveryLocation.trim().slice(0, 200);
  const cleanService = input.serviceType.trim().slice(0, 60);
  const cleanGoods = input.goodsDescription.trim().slice(0, 400);
  const cleanNotes = (input.additionalRequirements || '').trim().slice(0, 1000);

  let savedInStorage = false;
  let storageWarning: string | undefined;
  let storagePath: string | undefined;
  let storageUrl: string | undefined;
  let attachmentName: string | undefined;
  let attachmentStoragePath: string | undefined;
  let attachmentStorageUrl: string | undefined;

  // 1. Archive structured JSON snapshot + optional file attachment in Firebase Storage
  try {
    const jsonPayload = {
      quoteId,
      ownerId: user.uid,
      customerName: cleanName,
      phoneNumber: cleanPhone,
      emailAddress: cleanEmail,
      pickupLocation: cleanPickup,
      deliveryLocation: cleanDelivery,
      serviceType: cleanService,
      goodsDescription: cleanGoods,
      additionalRequirements: cleanNotes,
      attachmentName: input.attachmentFile ? input.attachmentFile.name : undefined,
      submittedAt: new Date().toISOString(),
    };
    const jsonPath = `quotes/${user.uid}/${quoteId}/quote-details.json`;
    const jsonRef = ref(storage, jsonPath);
    const jsonBlob = new Blob([JSON.stringify(jsonPayload, null, 2)], {
      type: 'application/json',
    });
    await uploadBytes(jsonRef, jsonBlob, { contentType: 'application/json' });
    storagePath = jsonPath;
    storageUrl = await getDownloadURL(jsonRef);
    savedInStorage = true;

    if (input.attachmentFile) {
      const safeFile = sanitizeFileName(input.attachmentFile.name);
      const filePath = `quotes/${user.uid}/${quoteId}/attachment-${safeFile}`;
      const fileRef = ref(storage, filePath);
      await uploadBytes(fileRef, input.attachmentFile, {
        contentType: input.attachmentFile.type || 'application/octet-stream',
      });
      attachmentName = input.attachmentFile.name.slice(0, 160);
      attachmentStoragePath = filePath;
      attachmentStorageUrl = await getDownloadURL(fileRef);
    }
  } catch (err) {
    console.warn('Firebase Storage upload skipped or unavailable:', err);
    storageWarning =
      'Saved to database, but file archive upload could not complete yet. Ensure Firebase Storage is enabled in your Firebase console.';
  }

  // 2. Save complete quote record in Firestore (/quotes/{quoteId})
  const firestoreDoc: Record<string, unknown> = {
    quoteId,
    ownerId: user.uid,
    customerName: cleanName,
    phoneNumber: cleanPhone,
    emailAddress: cleanEmail,
    pickupLocation: cleanPickup,
    deliveryLocation: cleanDelivery,
    serviceType: cleanService,
    goodsDescription: cleanGoods,
    status: 'new',
    createdAt: serverTimestamp(),
  };

  if (cleanNotes) {
    firestoreDoc.additionalRequirements = cleanNotes;
  }
  if (attachmentName) {
    firestoreDoc.attachmentName = attachmentName;
  }
  if (storagePath && storagePath.length <= 300) {
    firestoreDoc.storagePath = storagePath;
  }
  if (storageUrl && storageUrl.length <= 1000) {
    firestoreDoc.storageUrl = storageUrl;
  }
  if (attachmentStoragePath && attachmentStoragePath.length <= 300) {
    firestoreDoc.attachmentStoragePath = attachmentStoragePath;
  }
  if (attachmentStorageUrl && attachmentStorageUrl.length <= 1000) {
    firestoreDoc.attachmentStorageUrl = attachmentStorageUrl;
  }

  const docPath = `quotes/${quoteId}`;
  try {
    await setDoc(doc(db, 'quotes', quoteId), firestoreDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }

  // 3. Mirror summary to existing /api/enquiries backend non-blockingly
  const summaryMessage = [
    `Pickup: ${cleanPickup}`,
    `Delivery: ${cleanDelivery}`,
    `Service: ${cleanService}`,
    `Goods: ${cleanGoods}`,
    cleanNotes ? `Notes: ${cleanNotes}` : '',
    storageUrl ? `Archive: ${storageUrl}` : '',
  ]
    .filter(Boolean)
    .join(' | ')
    .slice(0, 1000);

  void authFetch('/api/enquiries', {
    method: 'POST',
    body: JSON.stringify({
      enquiryId: quoteId,
      type: 'quote',
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      serviceType: cleanService.slice(0, 40),
      message: summaryMessage,
    }),
  }).catch((err) => {
    console.warn('Secondary enquiry sync skipped:', err);
  });

  return {
    quoteId,
    savedInDatabase: true,
    savedInStorage,
    storageWarning,
    storageUrl,
    attachmentStorageUrl,
  };
}

export async function listSavedQuotes(): Promise<SavedQuoteRecord[]> {
  const user = auth.currentUser;
  if (!user) return [];

  const isAdmin = Boolean(user.emailVerified) && user.email === ADMIN_EMAIL;
  const colPath = 'quotes';

  try {
    const q = isAdmin
      ? query(collection(db, colPath), orderBy('createdAt', 'desc'), limit(25))
      : query(collection(db, colPath), where('ownerId', '==', user.uid), limit(25));
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((d) => d.data() as SavedQuoteRecord);
    if (!isAdmin) {
      items.sort((a, b) => {
        const ta =
          a.createdAt && typeof a.createdAt === 'object' && 'seconds' in a.createdAt
            ? Number((a.createdAt as { seconds: number }).seconds)
            : 0;
        const tb =
          b.createdAt && typeof b.createdAt === 'object' && 'seconds' in b.createdAt
            ? Number((b.createdAt as { seconds: number }).seconds)
            : 0;
        return tb - ta;
      });
    }
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}
