'use client';
import { useEffect, useState } from 'react';
import { auth, db } from '@/utils/firebase/client';
import { FirestoreService } from '@/utils/firebase/firestore';
import LibrarianOnboarding from '@/components/profile/LibrarianOnboarding';
import { Loader2 } from 'lucide-react';
import ProtectedRoute from '@/context/ProtectedRouteContext';
import { onAuthStateChanged } from 'firebase/auth';

export default function Onboarding() {
  const [user, setUser] = useState<{ username: string; email: string; role: string } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      try {
        if (!authUser) {
          console.error('No authenticated user');
          setLoading(false);
          return;
        }

        // Try to get user from Librarian collection
        let userData = await FirestoreService.getOne(
          'Librarian',
          authUser.uid
        );

        // If not a librarian, try other user types
        if (!userData) {
          userData = await FirestoreService.getOne('Student', authUser.uid);
        }

        if (!userData) {
          userData = await FirestoreService.getOne('Admin', authUser.uid);
        }

        if (userData) {
          console.log("userData", userData);
          console.log("authUser", authUser);
          setUser({
            username: userData.username || authUser.displayName || 'User',
            email: userData.email || authUser.email || '',
            role: userData.role || authUser.role || '',
          });
        }
      } catch (error) {
        console.error('Error fetching user:', error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="animate-spin text-blue-500" size={48} />
      </div>
    );
  }

  if (!user) {
    return (
      <ProtectedRoute requiredRole="librarian">
        <div className="flex justify-center items-center min-h-screen">
          <p className="text-gray-500">No user data found.</p>
        </div>
      </ProtectedRoute>
    );
  }

  return <LibrarianOnboarding user={user} />;
}