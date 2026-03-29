import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const handleError = (error: any) => {
  if (error?.code) {
    switch (error.code) {
      case "auth/email-already-in-use":
        return { errorMessage: "This email is already registered. Please log in instead." };
      case "auth/invalid-credential":
      case "auth/user-not-found":
      case "auth/wrong-password":
        return { errorMessage: "Invalid email or password. Please try again." };
      case "auth/weak-password":
        return { errorMessage: "Password is too weak. It must be at least 6 characters long." };
      case "auth/network-request-failed":
        return { errorMessage: "Network error. Please check your internet connection." };
      case "auth/too-many-requests":
        return { errorMessage: "Too many failed login attempts. Please try again later." };
      default:
        // Remove the ugly "Firebase:" prefix if it exists
        return { errorMessage: error.message.replace(/^Firebase:\s*/, "") };
    }
  } else if (error instanceof Error) {
    return { errorMessage: error.message };
  } else {
    return { errorMessage: "An unknown error occurred" };
  }
};
