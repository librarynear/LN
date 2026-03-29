import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  addDoc,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from './client';

export class FirestoreService {
  // Create a document
  static async create<T>(collectionName: string, docId: string, data: T) {
    try {
      await setDoc(doc(db, collectionName, docId), data);
      return { success: true, data };
    } catch (error) {
      console.error(`Error creating document in ${collectionName}:`, error);
      throw error;
    }
  }

  // Get a single document
  static async getOne<T>(collectionName: string, docId: string): Promise<T | null> {
    try {
      const docRef = doc(db, collectionName, docId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? (docSnap.data() as T) : null;
    } catch (error) {
      console.error(`Error getting document from ${collectionName}:`, error);
      throw error;
    }
  }

  // Get all documents from a collection
  static async getAll<T>(collectionName: string): Promise<T[]> {
    try {
      const collRef = collection(db, collectionName);
      const snapshot = await getDocs(collRef);
      return snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id } as T));
    } catch (error) {
      console.error(`Error getting documents from ${collectionName}:`, error);
      throw error;
    }
  }

  // Query documents with conditions
  static async query<T>(collectionName: string, constraints: QueryConstraint[]): Promise<T[]> {
    try {
      const collRef = collection(db, collectionName);
      const q = query(collRef, ...constraints);
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id } as T));
    } catch (error) {
      console.error(`Error querying ${collectionName}:`, error);
      throw error;
    }
  }

  // Update a document
  static async update<T>(
    collectionName: string,
    docId: string,
    data: Partial<T>
  ) {
    try {
      const docRef = doc(db, collectionName, docId);
      await updateDoc(docRef, data as any);
      return { success: true };
    } catch (error) {
      console.error(`Error updating document in ${collectionName}:`, error);
      throw error;
    }
  }

  // Delete a document
  static async delete(collectionName: string, docId: string) {
    try {
      const docRef = doc(db, collectionName, docId);
      await deleteDoc(docRef);
      return { success: true };
    } catch (error) {
      console.error(`Error deleting document from ${collectionName}:`, error);
      throw error;
    }
  }

  // Add a document with auto-generated ID
  static async add<T>(collectionName: string, data: T) {
    try {
      const collRef = collection(db, collectionName);
      const docRef = await addDoc(collRef, data);
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error(`Error adding document to ${collectionName}:`, error);
      throw error;
    }
  }
}
