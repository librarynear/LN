import { auth, db } from './client';
import { collection, doc, getDoc, query, where, getDocs } from 'firebase/firestore';

export type UserType = 'librarian' | 'student' | 'admin' | 'unknown' | null;

export async function getUserType(): Promise<{ type: UserType; data: any | null }> {
  try {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      return { type: 'unknown', data: null };
    }

    const userId = currentUser.uid;

    // Check if user is a librarian
    try {
      const librarianRef = doc(db, 'Librarian', userId);
      const librarianSnap = await getDoc(librarianRef);
      if (librarianSnap.exists()) {
        return { type: 'librarian', data: librarianSnap.data() };
      }
    } catch (error) {
      console.error('Error fetching librarian:', error);
    }

    // Check if user is a student
    try {
      const studentRef = doc(db, 'Student', userId);
      const studentSnap = await getDoc(studentRef);
      if (studentSnap.exists()) {
        return { type: 'student', data: studentSnap.data() };
      }
    } catch (error) {
      console.error('Error fetching student:', error);
    }

    // Check if user is an admin
    try {
      const adminRef = doc(db, 'Admin', userId);
      const adminSnap = await getDoc(adminRef);
      if (adminSnap.exists()) {
        return { type: 'admin', data: adminSnap.data() };
      }
    } catch (error) {
      console.error('Error fetching admin:', error);
    }

    return { type: 'unknown', data: null };
  } catch (error) {
    console.error('Error determining user type:', error);
    return { type: 'unknown', data: null };
  }
}

export async function getUserData(userId: string, userType: UserType) {
  if (!userType || userType === 'unknown') return null;

  try {
    const userRef = doc(db, userType.charAt(0).toUpperCase() + userType.slice(1), userId);
    const userSnap = await getDoc(userRef);
    return userSnap.exists() ? userSnap.data() : null;
  } catch (error) {
    console.error(`Error fetching ${userType} data:`, error);
    return null;
  }
}
