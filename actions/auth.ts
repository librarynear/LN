"use client";

import { handleError } from "@/lib/utils";
import { auth, db } from "@/utils/firebase/client";
import { FirestoreService } from "@/utils/firebase/firestore";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

export const loginAction = async (
  email: string,
  password: string,
  role: "student" | "librarian" | "admin"
) => {
  try {
    await signInWithEmailAndPassword(auth, email, password);

    const currentUser = auth.currentUser;
    if (!currentUser) {
      return { errorMessage: "Authentication failed. Please try again." };
    }

    const userId = currentUser.uid;
    const expectedCollection = role.charAt(0).toUpperCase() + role.slice(1); // Librarian/Student/Admin

    const roleDoc = await getDoc(doc(db, expectedCollection, userId));

    if (!roleDoc.exists()) {
      await signOut(auth);
      return {
        errorMessage: `You are not registered as a ${role}. Please use the correct login page.`,
      };
    }

    return { errorMessage: null };
  } catch (error) {
    return handleError(error);
  }
};

export const signUpAction = async (
  email: string,
  role: "student" | "librarian" | "admin",
  password?: string,
  username?: string,
  provider?: string
) => {
  try {
    if (role === "admin" || role === "librarian") {
      // Admin requires email, password, and username
      if (!password || !username || !email) {
        throw new Error(`${role} must provide email, password, and username`);
      }

      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const userId = userCredential.user.uid;

      // Create user document in Firestore
      const userCollection =
        role.charAt(0).toUpperCase() + role.slice(1); // "Admin" or "Librarian"
      await setDoc(doc(db, userCollection, userId), {
        id: userId,
        email,
        username,
        password, // Note: In production, never store plain passwords. Use Firebase Authentication instead.
        provider: provider || "email",
        createdAt: new Date(),
        role,
      });
    } else if (role === "student") {
      // Email/password sign-up flow for Student
      if (!password) {
        throw new Error("Password is required for manual sign-up");
      }

      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const userId = userCredential.user.uid;

      // Create user document in Firestore
      await setDoc(doc(db, "Student", userId), {
        id: userId,
        email,
        password, // Note: In production, never store plain passwords. Use Firebase Authentication instead.
        createdAt: new Date(),
        role,
      });
    }

    return { errorMessage: null };
  } catch (error) {
    return handleError(error);
  }
};

export const logOutAction = async () => {
  try {
    await signOut(auth);
    return { errorMessage: null };
  } catch (error) {
    return handleError(error);
  }
};

export async function signInWithGoogle(role: "student" | "librarian" | "admin") {
  try {
    const provider = new GoogleAuthProvider();
    provider.addScope("profile");
    provider.addScope("email");

    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    if (!user) {
      return { errorMessage: "Google sign-in failed. No user returned." };
    }

    const roleCollection = role.charAt(0).toUpperCase() + role.slice(1); // Student/Librarian/Admin
    const roleDoc = await getDoc(doc(db, roleCollection, user.uid));

    if (roleDoc.exists()) {
      return { errorMessage: null, user };
    }

    // Check if any account exists in any role
    const userTypes = ["Student", "Librarian", "Admin"];
    let userInAnyCollection = false;

    for (const userType of userTypes) {
      const userDoc = await FirestoreService.getOne(userType, user.uid);
      if (userDoc) {
        userInAnyCollection = true;
        break;
      }
    }

    await signOut(auth);

    if (!userInAnyCollection) {
      return { errorMessage: "No account found. Please sign up first." };
    }

    return {
      errorMessage: `You are not registered as a ${role}. Please use the correct login page.`,
    };
  } catch (error) {
    console.error("Google Sign-In error:", error);
    return handleError(error);
  }
}

