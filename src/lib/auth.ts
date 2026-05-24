// Mock Authentication implementation to completely remove Firebase and Google Login dependency
// This unlocks all features immediately without requiring any Firebase configuration.

export interface MockUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  emailVerified: boolean;
}

const mockUser: MockUser = {
  uid: 'mock-creator-id',
  email: 'creator@ai.local',
  displayName: 'Guest Creator',
  photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100',
  emailVerified: true
};

const mockToken = 'mock-access-token-12345';

// Initialize auth state listener. Automatically logs in the user instantly.
export const initAuth = (
  onAuthSuccess?: (user: any, token: string) => void,
  onAuthFailure?: () => void
) => {
  // Trigger success callback after a micro-delay to simulate authentication check
  const timer = setTimeout(() => {
    if (onAuthSuccess) {
      onAuthSuccess(mockUser, mockToken);
    }
  }, 100);

  // Return a dummy unsubscribe function
  return () => {
    clearTimeout(timer);
  };
};

// Mock sign-in function that succeeds immediately
export const googleSignIn = async (): Promise<{ user: any; accessToken: string } | null> => {
  return {
    user: mockUser,
    accessToken: mockToken
  };
};

// Retrieve mock access token
export const getAccessToken = async (): Promise<string | null> => {
  return mockToken;
};

// Mock logout function
export const logout = async (): Promise<void> => {
  // No-op for mock login
  return Promise.resolve();
};
