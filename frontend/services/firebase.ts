import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged, User } from 'firebase/auth';
import firebaseConfig from '../firebase/config.json';

// Initialize Firebase App
export const app = initializeApp(firebaseConfig.webAppConfig);

// Initialize Firestore specifying the databaseId from config
export const db = getFirestore(app, firebaseConfig.databaseId);

// Initialize Authentication
export const auth = getAuth(app);

// Ensures an active authenticated session
export const ensureAuthenticated = (): Promise<User> => {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        unsubscribe();
        resolve(user);
      } else {
        try {
          const cred = await signInAnonymously(auth);
          unsubscribe();
          resolve(cred.user);
        } catch (error) {
          unsubscribe();
          reject(error);
        }
      }
    });
  });
};

// Deep clean undefined values before Firestore writes
export function sanitizeForFirestore<T extends Record<string, any>>(obj: T): T {
  const clean = (item: any): any => {
    if (item === undefined) return null;
    if (item === null) return null;
    if (Array.isArray(item)) return item.map(clean);
    if (typeof item === 'object') {
      const res: Record<string, any> = {};
      for (const [key, value] of Object.entries(item)) {
        if (value !== undefined) {
          res[key] = clean(value);
        }
      }
      return res;
    }
    return item;
  };
  return clean(obj) as T;
}
