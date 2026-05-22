import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import api from '../api/client';
import { storeToken, removeToken } from '../utils/storage';

type User = {
  id: string;
  role: 'agent' | 'admin';
  full_name: string;
  email: string;
  phone?: string;
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const token = await firebaseUser.getIdToken();
        await storeToken(token);
        try {
          const profileRes = await api.get('/auth/me');
          const profile = profileRes.data;
          // Allow only agent or admin roles in App 2
          if (profile.role !== 'agent' && profile.role !== 'admin') {
            console.log('Invalid role for App 2:', profile.role);
            await firebaseSignOut(auth);
            await removeToken();
            setUser(null);
          } else {
            setUser(profile);
          }
        } catch (error) {
          console.error('Failed to fetch user profile', error);
          await firebaseSignOut(auth);
          await removeToken();
          setUser(null);
        }
      } else {
        await removeToken();
        setUser(null);
      }
      setIsLoading(false);
    });
    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const token = await userCredential.user.getIdToken();
      await storeToken(token);
      const profileRes = await api.get('/auth/me');
      const profile = profileRes.data;
      if (profile.role !== 'agent' && profile.role !== 'admin') {
        throw new Error('This app is only for agents and admins');
      }
      setUser(profile);
    } catch (error: any) {
      console.error('Sign in error', error);
      throw new Error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    await removeToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};