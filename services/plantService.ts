import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit,
  doc,
  deleteDoc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from './firebase';
import { auth } from './firebase';
import { PlantResult } from '../types';

export interface SavedPlant extends PlantResult {
  id: string;
  imageUrl?: string;
  scannedAt: Timestamp;
}

// Check if Firebase is configured
const USE_FIREBASE = import.meta.env.VITE_USE_FIREBASE === 'true';

/**
 * Save a plant scan to user's collection (uses Cloud Functions when deployed)
 */
export const savePlantScan = async (plantData: PlantResult, imageUrl?: string): Promise<string> => {
  if (!auth.currentUser) {
    throw new Error('Must be logged in to save scans');
  }

  if (USE_FIREBASE) {
    // Use Cloud Function
    const saveFn = httpsCallable<{ plantData: PlantResult; imageUrl?: string }, { id: string }>(
      functions, 
      'savePlantScan'
    );
    const result = await saveFn({ plantData, imageUrl });
    return result.data.id;
  }

  // Direct Firestore access (for development with emulators)
  const userPlantsRef = collection(db, 'users', auth.currentUser.uid, 'plants');
  const docRef = await addDoc(userPlantsRef, {
    ...plantData,
    imageUrl: imageUrl || null,
    scannedAt: serverTimestamp(),
  });
  return docRef.id;
};

/**
 * Get user's saved plants
 */
export const getUserPlants = async (limitCount: number = 50): Promise<SavedPlant[]> => {
  if (!auth.currentUser) {
    throw new Error('Must be logged in to get plants');
  }

  if (USE_FIREBASE) {
    // Use Cloud Function
    const getFn = httpsCallable<void, { plants: SavedPlant[] }>(functions, 'getUserPlants');
    const result = await getFn();
    return result.data.plants;
  }

  // Direct Firestore access (for development with emulators)
  const userPlantsRef = collection(db, 'users', auth.currentUser.uid, 'plants');
  const q = query(userPlantsRef, orderBy('scannedAt', 'desc'), limit(limitCount));
  const snapshot = await getDocs(q);

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as SavedPlant[];
};

/**
 * Delete a saved plant
 */
export const deleteSavedPlant = async (plantId: string): Promise<void> => {
  if (!auth.currentUser) {
    throw new Error('Must be logged in to delete plants');
  }

  const plantRef = doc(db, 'users', auth.currentUser.uid, 'plants', plantId);
  await deleteDoc(plantRef);
};

/**
 * Get recent plant scans (for home screen)
 */
export const getRecentScans = async (count: number = 5): Promise<SavedPlant[]> => {
  return getUserPlants(count);
};
