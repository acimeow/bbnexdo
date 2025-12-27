import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';

// Create mock functions first
const mockSignUp = vi.fn();
const mockSignInWithPassword = vi.fn();
const mockSignOut = vi.fn();
const mockGetUser = vi.fn();
const mockGetSession = vi.fn();
const mockOnAuthStateChange = vi.fn();
const mockSignInWithOAuth = vi.fn();
const mockResetPasswordForEmail = vi.fn();
const mockInsert = vi.fn().mockResolvedValue({ error: null });
const mockUpdate = vi.fn().mockReturnValue({
  eq: vi.fn().mockResolvedValue({ error: null }),
});
const mockSelect = vi.fn().mockReturnValue({
  eq: vi.fn().mockReturnValue({
    single: vi.fn().mockResolvedValue({ data: { total_playtime: 100 }, error: null }),
  }),
});
const mockFrom = vi.fn(() => ({
  insert: mockInsert,
  update: mockUpdate,
  select: mockSelect,
}));

const mockIsSupabaseConfigured = vi.fn(() => true);

// Mock the supabase module
vi.mock('../../auth/supabase', () => ({
  supabase: {
    auth: {
      signUp: (...args: any[]) => mockSignUp(...args),
      signInWithPassword: (...args: any[]) => mockSignInWithPassword(...args),
      signOut: (...args: any[]) => mockSignOut(...args),
      getUser: (...args: any[]) => mockGetUser(...args),
      getSession: (...args: any[]) => mockGetSession(...args),
      onAuthStateChange: (...args: any[]) => mockOnAuthStateChange(...args),
      signInWithOAuth: (...args: any[]) => mockSignInWithOAuth(...args),
      resetPasswordForEmail: (...args: any[]) => mockResetPasswordForEmail(...args),
    },
    from: (...args: any[]) => mockFrom(...args),
  },
  isSupabaseConfigured: () => mockIsSupabaseConfigured(),
}));

// Import after mocking
import { AuthService } from '../../auth/AuthService';

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    vi.clearAllMocks();
    mockIsSupabaseConfigured.mockReturnValue(true);
    // Reset the singleton for testing
    (AuthService as any).instance = undefined;
    authService = AuthService.getInstance();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('getInstance', () => {
    it('should return singleton instance', () => {
      const instance1 = AuthService.getInstance();
      const instance2 = AuthService.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('signUp', () => {
    it('should sign up user successfully', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' };
      const mockSession = { access_token: 'token-123' };
      mockSignUp.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null,
      });

      const result = await authService.signUp('test@example.com', 'password123');

      expect(result.success).toBe(true);
      expect(result.user).toEqual(mockUser);
      expect(result.session).toEqual(mockSession);
      expect(mockSignUp).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });

    it('should return error when signup fails', async () => {
      mockSignUp.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Email already exists' },
      });

      const result = await authService.signUp('test@example.com', 'password123');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Email already exists');
    });

    it('should return error when Supabase is not configured', async () => {
      mockIsSupabaseConfigured.mockReturnValue(false);
      // Need to create new instance after changing config
      (AuthService as any).instance = undefined;
      authService = AuthService.getInstance();

      const result = await authService.signUp('test@example.com', 'password123');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Supabase not configured');
    });
  });

  describe('signUpWithDisplayName', () => {
    beforeEach(() => {
      mockIsSupabaseConfigured.mockReturnValue(true);
    });

    it('should sign up user with display name', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' };
      const mockSession = { access_token: 'token-123' };
      mockSignUp.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null,
      });

      const result = await authService.signUpWithDisplayName(
        'test@example.com',
        'password123',
        'TestPlayer'
      );

      expect(result.success).toBe(true);
      expect(result.user).toEqual(mockUser);
      expect(mockSignUp).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        options: {
          data: {
            display_name: 'TestPlayer',
          },
        },
      });
    });

    it('should create player profile with display name', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' };
      mockSignUp.mockResolvedValue({
        data: { user: mockUser, session: null },
        error: null,
      });

      await authService.signUpWithDisplayName(
        'test@example.com',
        'password123',
        'TestPlayer'
      );

      expect(mockFrom).toHaveBeenCalledWith('player_profiles');
    });

    it('should return error when signup with display name fails', async () => {
      mockSignUp.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Weak password' },
      });

      const result = await authService.signUpWithDisplayName(
        'test@example.com',
        'weak',
        'TestPlayer'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('Weak password');
    });
  });

  describe('signIn', () => {
    beforeEach(() => {
      mockIsSupabaseConfigured.mockReturnValue(true);
    });

    it('should sign in user successfully', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' };
      const mockSession = { access_token: 'token-123' };
      mockSignInWithPassword.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null,
      });

      const result = await authService.signIn('test@example.com', 'password123');

      expect(result.success).toBe(true);
      expect(result.user).toEqual(mockUser);
      expect(result.session).toEqual(mockSession);
    });

    it('should return error for invalid credentials', async () => {
      mockSignInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Invalid login credentials' },
      });

      const result = await authService.signIn('test@example.com', 'wrongpassword');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid login credentials');
    });

    it('should update last played timestamp on successful login', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' };
      mockSignInWithPassword.mockResolvedValue({
        data: { user: mockUser, session: { access_token: 'token' } },
        error: null,
      });

      await authService.signIn('test@example.com', 'password123');

      expect(mockFrom).toHaveBeenCalledWith('player_profiles');
    });
  });

  describe('signInWithGoogle', () => {
    beforeEach(() => {
      mockIsSupabaseConfigured.mockReturnValue(true);
    });

    it('should initiate Google OAuth sign-in', async () => {
      mockSignInWithOAuth.mockResolvedValue({
        error: null,
      });

      const result = await authService.signInWithGoogle();

      expect(result.success).toBe(true);
      expect(mockSignInWithOAuth).toHaveBeenCalledWith({
        provider: 'google',
        options: {
          redirectTo: expect.stringContaining(window.location.origin),
        },
      });
    });

    it('should return error when Google OAuth fails', async () => {
      mockSignInWithOAuth.mockResolvedValue({
        error: { message: 'OAuth error' },
      });

      const result = await authService.signInWithGoogle();

      expect(result.success).toBe(false);
      expect(result.error).toBe('OAuth error');
    });

    it('should return error when Supabase is not configured', async () => {
      mockIsSupabaseConfigured.mockReturnValue(false);
      (AuthService as any).instance = undefined;
      authService = AuthService.getInstance();

      const result = await authService.signInWithGoogle();

      expect(result.success).toBe(false);
      expect(result.error).toBe('Supabase not configured');
    });
  });

  describe('resetPassword', () => {
    beforeEach(() => {
      mockIsSupabaseConfigured.mockReturnValue(true);
    });

    it('should send password reset email successfully', async () => {
      mockResetPasswordForEmail.mockResolvedValue({
        error: null,
      });

      const result = await authService.resetPassword('test@example.com');

      expect(result.success).toBe(true);
      expect(mockResetPasswordForEmail).toHaveBeenCalledWith(
        'test@example.com',
        {
          redirectTo: expect.stringContaining('/reset-password'),
        }
      );
    });

    it('should return error when reset fails', async () => {
      mockResetPasswordForEmail.mockResolvedValue({
        error: { message: 'User not found' },
      });

      const result = await authService.resetPassword('unknown@example.com');

      expect(result.success).toBe(false);
      expect(result.error).toBe('User not found');
    });

    it('should return error when Supabase is not configured', async () => {
      mockIsSupabaseConfigured.mockReturnValue(false);
      (AuthService as any).instance = undefined;
      authService = AuthService.getInstance();

      const result = await authService.resetPassword('test@example.com');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Supabase not configured');
    });
  });

  describe('signOut', () => {
    beforeEach(() => {
      mockIsSupabaseConfigured.mockReturnValue(true);
    });

    it('should sign out user successfully', async () => {
      mockSignOut.mockResolvedValue({ error: null });

      const result = await authService.signOut();

      expect(result.success).toBe(true);
      expect(mockSignOut).toHaveBeenCalled();
    });

    it('should return error when sign out fails', async () => {
      mockSignOut.mockResolvedValue({
        error: { message: 'Sign out failed' },
      });

      const result = await authService.signOut();

      expect(result.success).toBe(false);
      expect(result.error).toBe('Sign out failed');
    });
  });

  describe('getCurrentUser', () => {
    beforeEach(() => {
      mockIsSupabaseConfigured.mockReturnValue(true);
    });

    it('should return current user', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' };
      mockGetUser.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const user = await authService.getCurrentUser();

      expect(user).toEqual(mockUser);
    });

    it('should return null when no user is logged in', async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const user = await authService.getCurrentUser();

      expect(user).toBeNull();
    });

    it('should return null when Supabase is not configured', async () => {
      mockIsSupabaseConfigured.mockReturnValue(false);
      (AuthService as any).instance = undefined;
      authService = AuthService.getInstance();

      const user = await authService.getCurrentUser();

      expect(user).toBeNull();
    });
  });

  describe('getSession', () => {
    beforeEach(() => {
      mockIsSupabaseConfigured.mockReturnValue(true);
    });

    it('should return current session', async () => {
      const mockSession = { access_token: 'token-123' };
      mockGetSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      const session = await authService.getSession();

      expect(session).toEqual(mockSession);
    });

    it('should return null when no session exists', async () => {
      mockGetSession.mockResolvedValue({
        data: { session: null },
        error: null,
      });

      const session = await authService.getSession();

      expect(session).toBeNull();
    });
  });

  describe('onAuthStateChange', () => {
    beforeEach(() => {
      mockIsSupabaseConfigured.mockReturnValue(true);
    });

    it('should subscribe to auth state changes', () => {
      const mockSubscription = { unsubscribe: vi.fn() };
      mockOnAuthStateChange.mockReturnValue({
        data: { subscription: mockSubscription },
      });

      const callback = vi.fn();
      const subscription = authService.onAuthStateChange(callback);

      expect(subscription).toEqual(mockSubscription);
      expect(mockOnAuthStateChange).toHaveBeenCalledWith(callback);
    });

    it('should return null when Supabase is not configured', () => {
      mockIsSupabaseConfigured.mockReturnValue(false);
      (AuthService as any).instance = undefined;
      authService = AuthService.getInstance();

      const callback = vi.fn();
      const subscription = authService.onAuthStateChange(callback);

      expect(subscription).toBeNull();
    });
  });

  describe('updatePlaytime', () => {
    beforeEach(() => {
      mockIsSupabaseConfigured.mockReturnValue(true);
    });

    it('should update playtime for user', async () => {
      await authService.updatePlaytime('user-123', 300);

      expect(mockFrom).toHaveBeenCalledWith('player_profiles');
    });
  });

  describe('error handling', () => {
    beforeEach(() => {
      mockIsSupabaseConfigured.mockReturnValue(true);
    });

    it('should handle network errors in signUp', async () => {
      mockSignUp.mockRejectedValue(new Error('Network error'));

      const result = await authService.signUp('test@example.com', 'password123');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Network error');
    });

    it('should handle network errors in signIn', async () => {
      mockSignInWithPassword.mockRejectedValue(new Error('Connection failed'));

      const result = await authService.signIn('test@example.com', 'password123');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Connection failed');
    });

    it('should handle network errors in signInWithGoogle', async () => {
      mockSignInWithOAuth.mockRejectedValue(new Error('OAuth failed'));

      const result = await authService.signInWithGoogle();

      expect(result.success).toBe(false);
      expect(result.error).toBe('OAuth failed');
    });

    it('should handle network errors in resetPassword', async () => {
      mockResetPasswordForEmail.mockRejectedValue(new Error('Email service down'));

      const result = await authService.resetPassword('test@example.com');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Email service down');
    });
  });
});
