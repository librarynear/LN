"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/utils/firebase/client";
import { onAuthStateChanged } from "firebase/auth";
import { getUserType, UserType } from "@/utils/firebase/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Mail, User as UserIcon, Shield, Phone, MapPin } from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<any>(null);
  const [userRole, setUserRole] = useState<UserType>("unknown");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        // Redirect to login if not authenticated
        router.push("/login");
        return;
      }
      
      const { type, data } = await getUserType();
      setUserRole(type);
      setUserData(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-100px)] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-yellow-500" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-24 mt-10">
      <Card className="shadow-lg border-t-8 border-t-yellow-500 border-x-0 border-b-0">
        <CardHeader className="pb-6 bg-gray-50/50">
          <CardTitle className="text-3xl font-bold flex items-center gap-3">
            <div className="p-3 bg-yellow-100 rounded-full text-yellow-600">
              <UserIcon className="h-8 w-8" />
            </div>
            My Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-4 bg-white border p-4 rounded-xl shadow-sm">
              <div className="p-2 bg-blue-50 text-blue-500 rounded-lg">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Account Type</p>
                <p className="font-semibold capitalize text-gray-900">{userRole}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white border p-4 rounded-xl shadow-sm">
               <div className="p-2 bg-green-50 text-green-500 rounded-lg">
                <Mail className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-gray-500 font-medium">Email Address</p>
                <p className="font-semibold text-gray-900 truncate">{userData?.email || auth.currentUser?.email}</p>
              </div>
            </div>

            {userData?.username && (
              <div className="flex items-center gap-4 bg-white border p-4 rounded-xl shadow-sm">
                <div className="p-2 bg-purple-50 text-purple-500 rounded-lg">
                  <UserIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Username</p>
                  <p className="font-semibold text-gray-900">{userData.username}</p>
                </div>
              </div>
            )}

            {userData?.contactNumber && (
              <div className="flex items-center gap-4 bg-white border p-4 rounded-xl shadow-sm">
                <div className="p-2 bg-pink-50 text-pink-500 rounded-lg">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Contact Number</p>
                  <p className="font-semibold text-gray-900">{userData.contactNumber}</p>
                </div>
              </div>
            )}

            {userData?.address && (
              <div className="flex items-center gap-4 bg-white border p-4 rounded-xl shadow-sm md:col-span-2">
                <div className="p-2 bg-orange-50 text-orange-500 rounded-lg">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Address</p>
                  <p className="font-semibold text-gray-900">{userData.address}</p>
                </div>
              </div>
            )}
          </div>
          
        </CardContent>
      </Card>
    </div>
  );
}
