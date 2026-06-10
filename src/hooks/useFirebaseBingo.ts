import { useState, useEffect, useRef } from 'react';
import { signInAnonymously, onAuthStateChanged, User, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc, onSnapshot, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, OperationType, handleFirestoreError } from '../firebase';
import { PatternType } from '../types';

// Helper to generate typeable uppercase game/room codes
function generateGameCode(length = 6): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Clean character pool excluding confusing ones (I, O, 0, 1)
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

interface UseFirebaseBingoProps {
  history: number[];
  proposedNumber: number | null;
  setHistory: (history: number[]) => void;
  setProposedNumber: (num: number | null) => void;
  patternType: PatternType;
  setPatternType: (pattern: PatternType) => void;
  customPatternGrid: boolean[];
  setCustomPatternGrid: (grid: boolean[]) => void;
}

export function useFirebaseBingo({
  history,
  proposedNumber,
  setHistory,
  setProposedNumber,
  patternType,
  setPatternType,
  customPatternGrid,
  setCustomPatternGrid,
}: UseFirebaseBingoProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authInitialized, setAuthInitialized] = useState<boolean>(false);
  const [gameCode, setGameCode] = useState<string | null>(() => {
    return localStorage.getItem('binggay_cloud_game_code') || null;
  });
  const [isCloudAdmin, setIsCloudAdmin] = useState<boolean>(() => {
    return localStorage.getItem('binggay_cloud_is_admin') === 'true';
  });
  const [cloudLoading, setCloudLoading] = useState<boolean>(false);
  const [cloudError, setCloudError] = useState<string | null>(null);



  // 1. Persist essential cloud parameters in localStorage
  const saveCloudConfig = (code: string | null, isAdmin: boolean) => {
    setGameCode(code);
    setIsCloudAdmin(isAdmin);
    if (code) {
      localStorage.setItem('binggay_cloud_game_code', code);
      localStorage.setItem('binggay_cloud_is_admin', String(isAdmin));
    } else {
      localStorage.removeItem('binggay_cloud_game_code');
      localStorage.removeItem('binggay_cloud_is_admin');
    }
  };

  // 2. Automatically authenticate anonymously on mount to obtain a secure UID,
  // but if disabled (auth/admin-restricted-operation), degrade gracefully and allow manual sign-in with Google.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthInitialized(true);
      if (currentUser) {
        setCloudError(null);
      }
    });

    // Attempt guest login only if no user is already logged in
    setTimeout(() => {
      if (!auth.currentUser) {
        signInAnonymously(auth)
          .then((cred) => {
            setUser(cred.user);
          })
          .catch((err) => {
            console.warn('Anonymous login is restricted or disabled on this Firestore project. Falling back to Google Login mode.', err);
            // We explicitly do not show a scary full-screen cloudError here, so that standard offline-first local mode works flawlessly!
          });
      }
    }, 800);

    return () => unsubscribe();
  }, []);

  // 2.1 Google Sign-In Authenticator Trigger
  const logInWithGoogle = async (): Promise<User | null> => {
    setCloudLoading(true);
    setCloudError(null);
    try {
      const provider = new GoogleAuthProvider();
      // Force select account to prevent getting locked to auto-login if they have multiple Google Accounts
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      const cred = await signInWithPopup(auth, provider);
      setUser(cred.user);
      setCloudLoading(false);
      return cred.user;
    } catch (err: any) {
      setCloudLoading(false);
      console.error('Failed Google Sign In:', err);
      // Clean auth error message
      let msg = 'Google authentication failed.';
      if (err.message && err.message.includes('popup-closed-by-user')) {
        msg = 'Sign-in popup closed before completion.';
      } else if (err.message) {
        msg = err.message;
      }
      setCloudError(msg);
      return null;
    }
  };

  // 2.2 Google / Guest Sign-Out Trigger
  const logOut = async () => {
    setCloudLoading(true);
    setCloudError(null);
    try {
      await signOut(auth);
      setUser(null);
      saveCloudConfig(null, false);
      setCloudLoading(false);
    } catch (err: any) {
      setCloudLoading(false);
      console.error('Failed signing out:', err);
      setCloudError(err.message || 'Failed log out.');
    }
  };

  // 3. Keep real-time Firestore synchronization active for any joined game code
  useEffect(() => {
    if (!gameCode) return;

    setCloudLoading(true);
    const docRef = doc(db, 'sessions', gameCode);

    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        setCloudLoading(false);
        if (snapshot.exists()) {
          const data = snapshot.data();
          
          // Verify admin role
          const dbAdminId = data.adminId;
          const userIsAdmin = user ? dbAdminId === user.uid : false;
          setIsCloudAdmin(userIsAdmin);
          localStorage.setItem('binggay_cloud_is_admin', String(userIsAdmin));

          // Sync states if different from local
          if (data.history && JSON.stringify(data.history) !== JSON.stringify(history)) {
            setHistory(data.history);
            localStorage.setItem('binggay_history', JSON.stringify(data.history));
          }
          if (data.proposedNumber !== proposedNumber) {
            setProposedNumber(data.proposedNumber);
            localStorage.setItem('binggay_proposed', data.proposedNumber !== null ? String(data.proposedNumber) : '');
          }
          if (data.patternType !== undefined && data.patternType !== patternType) {
            setPatternType(data.patternType as PatternType);
            localStorage.setItem('binggay_pattern_type', data.patternType);
          }
          if (data.customPatternGrid !== undefined && JSON.stringify(data.customPatternGrid) !== JSON.stringify(customPatternGrid)) {
            setCustomPatternGrid(data.customPatternGrid);
            localStorage.setItem('binggay_custom_pattern_grid', JSON.stringify(data.customPatternGrid));
          }
        } else {
          // Document was deleted or doesn't exist
          setCloudError('The active game session could not be found.');
          saveCloudConfig(null, false);
        }
      },
      (error) => {
        setCloudLoading(false);
        handleFirestoreError(error, OperationType.GET, `sessions/${gameCode}`);
      }
    );

    return () => unsubscribe();
  }, [gameCode, user, history, proposedNumber, patternType, customPatternGrid]);

  // 4. Host: Create a brand new real-time game session code
  const hostNewGame = async (): Promise<string | null> => {
    if (!user) {
      setCloudError('Signing in... Please try again in a moment.');
      return null;
    }

    setCloudLoading(true);
    setCloudError(null);

    try {
      // Find a safe, unique code
      let code = '';
      let isUnique = false;
      let checkCount = 0;

      while (!isUnique && checkCount < 5) {
        code = generateGameCode(6);
        const docRef = doc(db, 'sessions', code);
        const docSnap = await getDoc(docRef);
        if (!docSnap.exists()) {
          isUnique = true;
        }
        checkCount++;
      }

      const docRef = doc(db, 'sessions', code);
      const initialPayload = {
        gameCode: code,
        history: [],
        proposedNumber: null,
        adminId: user.uid,
        patternType: 'line',
        customPatternGrid: Array(25).fill(false),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(docRef, initialPayload);
      
      // Update local storage values to point to the new empty cloud game
      setHistory([]);
      setProposedNumber(null);
      localStorage.setItem('binggay_history', '[]');
      localStorage.setItem('binggay_proposed', '');
      
      saveCloudConfig(code, true);
      setCloudLoading(false);
      return code;
    } catch (error) {
      setCloudLoading(false);
      try {
        handleFirestoreError(error, OperationType.CREATE, 'sessions');
      } catch (formattedError: any) {
        setCloudError('Unable to host a new game. Permission or limits checked.');
      }
      return null;
    }
  };

  // 5. Audience/Co-host: Joint connection using existing credentials
  const joinExistingGame = async (code: string): Promise<boolean> => {
    const formattedCode = code.trim().toUpperCase();
    if (formattedCode.length < 3) {
      setCloudError('Please enter a valid session game code.');
      return false;
    }

    setCloudLoading(true);
    setCloudError(null);

    try {
      const docRef = doc(db, 'sessions', formattedCode);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        setCloudError(`Game session "${formattedCode}" does not exist.`);
        setCloudLoading(false);
        return false;
      }

      const data = docSnap.data();
      const isAdmin = user ? data.adminId === user.uid : false;

      // Seed local states from values received online
      if (data.history) {
        setHistory(data.history);
        localStorage.setItem('binggay_history', JSON.stringify(data.history));
      }
      if (data.proposedNumber !== undefined) {
        setProposedNumber(data.proposedNumber);
        localStorage.setItem('binggay_proposed', data.proposedNumber !== null ? String(data.proposedNumber) : '');
      }
      if (data.patternType !== undefined) {
        setPatternType(data.patternType as PatternType);
        localStorage.setItem('binggay_pattern_type', data.patternType);
      }
      if (data.customPatternGrid !== undefined) {
        setCustomPatternGrid(data.customPatternGrid);
        localStorage.setItem('binggay_custom_pattern_grid', JSON.stringify(data.customPatternGrid));
      }

      saveCloudConfig(formattedCode, isAdmin);
      setCloudLoading(false);
      return true;
    } catch (error: any) {
      setCloudLoading(false);
      try {
        handleFirestoreError(error, OperationType.GET, `sessions/${formattedCode}`);
      } catch (formattedError: any) {
        let errorMsg = 'Error fetching game session details.';
        try {
          if (formattedError && formattedError.message) {
            const parsed = JSON.parse(formattedError.message);
            errorMsg = parsed.error || errorMsg;
          }
        } catch {
          if (formattedError && formattedError.message) {
            errorMsg = formattedError.message;
          }
        }
        setCloudError(errorMsg);
      }
      return false;
    }
  };

  // 6. Terminate session connection and go back offline / local-only
  const disconnectGame = () => {
    saveCloudConfig(null, false);
    setCloudError(null);
  };

  // 7. Write/Push state updates to Firestore if the user is the Host
  const pushStateUpdate = async (
    newHistory: number[],
    newProposed: number | null,
    newPatternType?: PatternType,
    newCustomPatternGrid?: boolean[]
  ) => {
    if (!gameCode || !user || !isCloudAdmin) return;

    try {
      const docRef = doc(db, 'sessions', gameCode);
      const updateData: any = {
        history: newHistory,
        proposedNumber: newProposed,
        updatedAt: serverTimestamp(),
      };
      if (newPatternType !== undefined) {
        updateData.patternType = newPatternType;
      }
      if (newCustomPatternGrid !== undefined) {
        updateData.customPatternGrid = newCustomPatternGrid;
      }
      await updateDoc(docRef, updateData);
    } catch (error) {
      console.error('Error updating game state in Firestore:', error);
      try {
        handleFirestoreError(error, OperationType.UPDATE, `sessions/${gameCode}`);
      } catch (err: any) {
        // Silently capture errors or flag them
      }
    }
  };

  return {
    gameCode,
    isCloudAdmin,
    isSynced: gameCode !== null,
    cloudLoading,
    cloudError,
    setCloudError,
    hostNewGame,
    joinExistingGame,
    disconnectGame,
    pushStateUpdate,
    userUid: user?.uid || null,
    user,
    authInitialized,
    logInWithGoogle,
    logOut,
    saveCloudConfig,
  };
}
