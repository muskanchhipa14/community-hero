import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

// Safe checking to see if Firebase is configured
const isFirebaseConfigured = firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey !== "";

let app;
let auth: any = null;
let db: any = null;
let storage: any = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId || 'default');
    storage = getStorage(app);
    console.log('[Firebase]: Firebase services successfully initialized with project ID:', firebaseConfig.projectId);
  } catch (err) {
    console.error('[Firebase Initialization Error]:', err);
  }
} else {
  console.warn('[Firebase SDK warning]: Firebase configuration is empty. Running in offline/fallback mode. Run set_up_firebase to configure.');
}

export { auth, db, storage };

/**
 * Uploads a local file to Firebase Storage.
 * If Firebase Storage is not configured or fails, it falls back to converting the file to base64
 * so that the server-side image processing pipeline can handle it seamlessly.
 */
export async function uploadImageToStorage(file: File): Promise<string> {
  if (!isFirebaseConfigured || !storage) {
    console.log('[Firebase Storage Fallback]: Firebase Storage not configured. Converting file to base64 data URL.');
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to read file as data URL'));
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  try {
    const timestamp = Date.now();
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.]/g, '_');
    const storagePath = `complaints/${timestamp}_${cleanFileName}`;
    const storageRef = ref(storage, storagePath);

    console.log(`[Firebase Storage]: Uploading file to ${storagePath}...`);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadUrl = await getDownloadURL(snapshot.ref);
    console.log('[Firebase Storage]: File uploaded successfully. Download URL:', downloadUrl);
    return downloadUrl;
  } catch (error) {
    console.error('[Firebase Storage Upload Failed]: falling back to base64 encoding.', error);
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to read file as data URL'));
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }
}
