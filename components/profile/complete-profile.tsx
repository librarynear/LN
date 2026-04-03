'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/utils/firebase/client';
import { updateDoc, doc } from 'firebase/firestore';

export default function CompleteProfile() {
  const [username, setUsername] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentUser = auth.currentUser;
    
    if (currentUser) {
      const librarianDocRef = doc(db, 'Librarian', currentUser.uid);
      await updateDoc(librarianDocRef, { username, profileCompleted: true });
      router.push('/');
    }
  };

  return (
    <div>
      <h1>Complete Your Profile</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <button type="submit">Submit</button>
      </form>
    </div>
  );
}
