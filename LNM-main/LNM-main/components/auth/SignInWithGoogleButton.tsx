"use client";
import { Button } from "@/components/ui/button";
import { signInWithGoogle } from '@/actions/auth';
import React, { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const SignInWithGoogleButton = ({children} : { children: ReactNode }) => {
  const router = useRouter();

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      router.push('/onboarding');
    } catch (error) {
      toast.error("Failed to sign in with Google");
      console.error("SignIn error:", error);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      onClick={handleSignIn}
    >
      {children}
    </Button>
  );
};

export default SignInWithGoogleButton;