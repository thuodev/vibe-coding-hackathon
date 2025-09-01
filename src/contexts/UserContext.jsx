import { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        try {
          // Get or create user data in Firestore
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            setUserData(userDoc.data());
          } else {
            // Create new user document
            const newUserData = {
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              photoURL: firebaseUser.photoURL,
              subscription: {
                plan: 'basic',
                status: 'active',
                startDate: new Date().toISOString(),
                endDate: null,
                messageCount: 0,
                lastResetDate: new Date().toISOString()
              },
              createdAt: new Date().toISOString(),
              lastLogin: new Date().toISOString()
            };
            
            await setDoc(userDocRef, newUserData);
            setUserData(newUserData);
          }
        } catch (error) {
          console.warn('Firebase connection failed, switching to demo mode:', error);
          // Fallback to demo mode if Firebase fails
          setIsDemoMode(true);
          setUserData({
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
            subscription: {
              plan: 'pro',
              status: 'active',
              startDate: new Date().toISOString(),
              endDate: null,
              messageCount: 0,
              lastResetDate: new Date().toISOString()
            },
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString()
          });
        }
      } else {
        setUserData(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateUserData = async (updates) => {
    if (!user) return;
    
    if (isDemoMode) {
      // Update local state for demo mode
      setUserData(prev => ({ ...prev, ...updates }));
      return;
    }
    
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, updates);
      setUserData(prev => ({ ...prev, ...updates }));
    } catch (error) {
      console.warn('Failed to update Firebase, updating local state:', error);
      setUserData(prev => ({ ...prev, ...updates }));
    }
  };

  const incrementMessageCount = async () => {
    if (!userData) return;
    
    const today = new Date();
    const lastReset = new Date(userData.subscription.lastResetDate);
    const isNewMonth = today.getMonth() !== lastReset.getMonth() || 
                      today.getFullYear() !== lastReset.getFullYear();
    
    let updates = {};
    
    if (isNewMonth) {
      // Reset message count for new month
      updates = {
        'subscription.messageCount': 1,
        'subscription.lastResetDate': today.toISOString()
      };
    } else {
      // Increment existing count
      updates = {
        'subscription.messageCount': userData.subscription.messageCount + 1
      };
    }
    
    await updateUserData(updates);
  };

  const updateSubscription = async (plan, status = 'active') => {
    const updates = {
      'subscription.plan': plan,
      'subscription.status': status,
      'subscription.startDate': new Date().toISOString()
    };
    
    await updateUserData(updates);
  };

  const canSendMessage = () => {
    if (!userData) return false;
    
    const { plan, messageCount } = userData.subscription;
    const planLimits = {
      basic: 5,
      pro: -1, // unlimited
      premium: -1 // unlimited
    };
    
    const limit = planLimits[plan] || 5;
    return limit === -1 || messageCount < limit;
  };

  const getRemainingMessages = () => {
    if (!userData) return 0;
    
    const { plan, messageCount } = userData.subscription;
    const planLimits = {
      basic: 5,
      pro: -1,
      premium: -1
    };
    
    const limit = planLimits[plan] || 5;
    return limit === -1 ? 'Unlimited' : Math.max(0, limit - messageCount);
  };

  const value = {
    user,
    userData,
    loading,
    isDemoMode,
    updateUserData,
    incrementMessageCount,
    updateSubscription,
    canSendMessage,
    getRemainingMessages
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};
