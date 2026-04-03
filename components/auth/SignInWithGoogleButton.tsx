"use client";
import { Button } from "@/components/ui/button";
import { signInWithGoogle } from '@/actions/auth';
import React, { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const SignInWithGoogleButton = ({
  children,
  userType,
}: {
  children: ReactNode;
  userType: "student" | "librarian" | "admin";
}) => {
  const router = useRouter();

  const handleSignIn = async () => {
    const result = await signInWithGoogle(userType);

    if (!result || result.errorMessage) {
      toast.error(result?.errorMessage || "Failed to sign in with Google");
      return;
    }

    router.push("/onboarding");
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