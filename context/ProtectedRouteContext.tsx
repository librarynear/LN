"use client";
import { getUserType, UserType } from '@/utils/firebase/auth';
import { User } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { auth } from '@/utils/firebase/client';
import { onAuthStateChanged } from 'firebase/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole: string;
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const [userRole, setUserRole] = useState<UserType>("unknown");
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const router = useRouter();
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const { type: userRole, data: userData } = await getUserType();
        setUserRole(userRole);
      } else {
        setUser(null);
        setUserRole(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!user || userRole !== requiredRole) {
    toast.error("You do not have permission to access this page.");
    router.push("/login");
    return null; // Don't render anything while redirecting
  }

  return <>{children}</>;
}
