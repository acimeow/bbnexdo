import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';

// Create mock functions first - must be defined before vi.mock
const mockSignIn = vi.fn();
const mockSignUpWithDisplayName = vi.fn();
const mockSignInWithGoogle = vi.fn();
const mockResetPassword = vi.fn();
const mockGetSession = vi.fn();
const mockIsSupabaseConfigured = vi.fn(() => true);

// Mock AuthService module
vi.mock('../../auth/AuthService', () => ({
  AuthService: {
    getInstance: () => ({
      signIn: (...args: any[]) => mockSignIn(...args),
      signUpWithDisplayName: (...args: any[]) => mockSignUpWithDisplayName(...args),
      signInWithGoogle: (...args: any[]) => mockSignInWithGoogle(...args),
      resetPassword: (...args: any[]) => mockResetPassword(...args),
      getSession: (...args: any[]) => mockGetSession(...args),
    }),
  },
}));

vi.mock('../../auth/supabase', () => ({
  isSupabaseConfigured: () => mockIsSupabaseConfigured(),
}));

import { LoginPage } from '../../auth/LoginPage';

describe('LoginPage', () => {
  let loginPage: LoginPage;
  let loginContainer: HTMLDivElement;
  let gameContainer: HTMLDivElement;

  // Helper to create DOM elements
  function setupDOM(): void {
    document.body.innerHTML = `
      <div id="login-container">
        <form id="login-form" class="auth-form">
          <input type="email" id="login-email" />
          <input type="password" id="login-password" />
          <div id="login-error" class="error-message"></div>
          <button type="submit">
            <span class="btn-text">Log In</span>
            <span class="btn-loading hidden">Loading...</span>
          </button>
        </form>
        <form id="signup-form" class="auth-form hidden">
          <input type="email" id="signup-email" />
          <input type="text" id="signup-display-name" />
          <input type="password" id="signup-password" />
          <input type="password" id="signup-confirm-password" />
          <div id="signup-error" class="error-message"></div>
          <button type="submit">
            <span class="btn-text">Create Account</span>
            <span class="btn-loading hidden">Loading...</span>
          </button>
        </form>
        <form id="forgot-password-form" class="auth-form hidden">
          <input type="email" id="forgot-email" />
          <div id="forgot-error" class="error-message"></div>
          <div id="forgot-success" class="success-message hidden"></div>
          <button type="submit">
            <span class="btn-text">Send Reset Link</span>
            <span class="btn-loading hidden">Loading...</span>
          </button>
        </form>
        <a id="show-signup" href="#">Sign Up</a>
        <a id="show-forgot-password" href="#">Forgot Password</a>
        <a id="back-to-login" href="#">Back to Login</a>
        <a id="back-to-login-from-forgot" href="#">Back to Login</a>
        <button id="google-signin-btn">Sign in with Google</button>
      </div>
      <div id="game-container"></div>
    `;

    loginContainer = document.getElementById('login-container') as HTMLDivElement;
    gameContainer = document.getElementById('game-container') as HTMLDivElement;
  }

  beforeEach(() => {
    vi.clearAllMocks();
    setupDOM();
    mockIsSupabaseConfigured.mockReturnValue(true);
    mockGetSession.mockResolvedValue(null);
    loginPage = new LoginPage();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('initialization', () => {
    it('should initialize with login form visible', () => {
      const loginForm = document.getElementById('login-form');
      const signupForm = document.getElementById('signup-form');
      const forgotForm = document.getElementById('forgot-password-form');

      expect(loginForm?.classList.contains('hidden')).toBe(false);
      expect(signupForm?.classList.contains('hidden')).toBe(true);
      expect(forgotForm?.classList.contains('hidden')).toBe(true);
    });

    it('should check for existing session on init', async () => {
      mockGetSession.mockResolvedValue({ access_token: 'token' });

      const _newLoginPage = new LoginPage();
      await new Promise(resolve => setTimeout(resolve, 10));

      expect(mockGetSession).toHaveBeenCalled();
    });
  });

  describe('form navigation', () => {
    it('should show signup form when showSignup is called', () => {
      loginPage.showSignup();

      const loginForm = document.getElementById('login-form');
      const signupForm = document.getElementById('signup-form');

      expect(loginForm?.classList.contains('hidden')).toBe(true);
      expect(signupForm?.classList.contains('hidden')).toBe(false);
    });

    it('should show forgot password form when showForgotPassword is called', () => {
      loginPage.showForgotPassword();

      const loginForm = document.getElementById('login-form');
      const forgotForm = document.getElementById('forgot-password-form');

      expect(loginForm?.classList.contains('hidden')).toBe(true);
      expect(forgotForm?.classList.contains('hidden')).toBe(false);
    });

    it('should show login form when showLogin is called', () => {
      loginPage.showSignup();
      loginPage.showLogin();

      const loginForm = document.getElementById('login-form');
      const signupForm = document.getElementById('signup-form');

      expect(loginForm?.classList.contains('hidden')).toBe(false);
      expect(signupForm?.classList.contains('hidden')).toBe(true);
    });

    it('should navigate to signup when link is clicked', () => {
      const signupLink = document.getElementById('show-signup');
      signupLink?.click();

      const signupForm = document.getElementById('signup-form');
      expect(signupForm?.classList.contains('hidden')).toBe(false);
    });

    it('should navigate to forgot password when link is clicked', () => {
      const forgotLink = document.getElementById('show-forgot-password');
      forgotLink?.click();

      const forgotForm = document.getElementById('forgot-password-form');
      expect(forgotForm?.classList.contains('hidden')).toBe(false);
    });

    it('should navigate back to login from signup', () => {
      loginPage.showSignup();
      const backLink = document.getElementById('back-to-login');
      backLink?.click();

      const loginForm = document.getElementById('login-form');
      expect(loginForm?.classList.contains('hidden')).toBe(false);
    });

    it('should navigate back to login from forgot password', () => {
      loginPage.showForgotPassword();
      const backLink = document.getElementById('back-to-login-from-forgot');
      backLink?.click();

      const loginForm = document.getElementById('login-form');
      expect(loginForm?.classList.contains('hidden')).toBe(false);
    });
  });

  describe('handleLogin', () => {
    it('should show error for empty email', async () => {
      const emailInput = document.getElementById('login-email') as HTMLInputElement;
      const passwordInput = document.getElementById('login-password') as HTMLInputElement;
      emailInput.value = '';
      passwordInput.value = 'password123';

      await loginPage.handleLogin();

      const errorElement = document.getElementById('login-error');
      expect(errorElement?.textContent).toContain('email');
    });

    it('should show error for empty password', async () => {
      const emailInput = document.getElementById('login-email') as HTMLInputElement;
      const passwordInput = document.getElementById('login-password') as HTMLInputElement;
      emailInput.value = 'test@example.com';
      passwordInput.value = '';

      await loginPage.handleLogin();

      const errorElement = document.getElementById('login-error');
      expect(errorElement?.textContent).toContain('email and password');
    });

    it('should show error for invalid email format', async () => {
      const emailInput = document.getElementById('login-email') as HTMLInputElement;
      const passwordInput = document.getElementById('login-password') as HTMLInputElement;
      emailInput.value = 'invalid-email';
      passwordInput.value = 'password123';

      await loginPage.handleLogin();

      const errorElement = document.getElementById('login-error');
      expect(errorElement?.textContent).toContain('valid email');
    });

    it('should call authService.signIn with correct credentials', async () => {
      mockSignIn.mockResolvedValue({ success: true, user: { id: '123' } });

      const emailInput = document.getElementById('login-email') as HTMLInputElement;
      const passwordInput = document.getElementById('login-password') as HTMLInputElement;
      emailInput.value = 'test@example.com';
      passwordInput.value = 'password123';

      await loginPage.handleLogin();

      expect(mockSignIn).toHaveBeenCalledWith('test@example.com', 'password123');
    });

    it('should show error on failed login', async () => {
      mockSignIn.mockResolvedValue({
        success: false,
        error: 'Invalid login credentials'
      });

      const emailInput = document.getElementById('login-email') as HTMLInputElement;
      const passwordInput = document.getElementById('login-password') as HTMLInputElement;
      emailInput.value = 'test@example.com';
      passwordInput.value = 'wrongpassword';

      await loginPage.handleLogin();

      const errorElement = document.getElementById('login-error');
      expect(errorElement?.classList.contains('visible')).toBe(true);
    });

    it('should redirect to game on successful login', async () => {
      mockSignIn.mockResolvedValue({ success: true, user: { id: '123' } });

      const emailInput = document.getElementById('login-email') as HTMLInputElement;
      const passwordInput = document.getElementById('login-password') as HTMLInputElement;
      emailInput.value = 'test@example.com';
      passwordInput.value = 'password123';

      await loginPage.handleLogin();

      expect(loginContainer.classList.contains('hidden')).toBe(true);
      expect(gameContainer.classList.contains('active')).toBe(true);
    });
  });

  describe('handleSignup', () => {
    beforeEach(() => {
      loginPage.showSignup();
    });

    it('should show error for empty fields', async () => {
      await loginPage.handleSignup();

      const errorElement = document.getElementById('signup-error');
      expect(errorElement?.textContent).toContain('fill in all fields');
    });

    it('should show error for invalid email', async () => {
      (document.getElementById('signup-email') as HTMLInputElement).value = 'invalid';
      (document.getElementById('signup-display-name') as HTMLInputElement).value = 'Test';
      (document.getElementById('signup-password') as HTMLInputElement).value = 'password123';
      (document.getElementById('signup-confirm-password') as HTMLInputElement).value = 'password123';

      await loginPage.handleSignup();

      const errorElement = document.getElementById('signup-error');
      expect(errorElement?.textContent).toContain('valid email');
    });

    it('should show error for short display name', async () => {
      (document.getElementById('signup-email') as HTMLInputElement).value = 'test@example.com';
      (document.getElementById('signup-display-name') as HTMLInputElement).value = 'AB';
      (document.getElementById('signup-password') as HTMLInputElement).value = 'password123';
      (document.getElementById('signup-confirm-password') as HTMLInputElement).value = 'password123';

      await loginPage.handleSignup();

      const errorElement = document.getElementById('signup-error');
      expect(errorElement?.textContent).toContain('at least 3 characters');
    });

    it('should show error for long display name', async () => {
      (document.getElementById('signup-email') as HTMLInputElement).value = 'test@example.com';
      (document.getElementById('signup-display-name') as HTMLInputElement).value = 'A'.repeat(25);
      (document.getElementById('signup-password') as HTMLInputElement).value = 'password123';
      (document.getElementById('signup-confirm-password') as HTMLInputElement).value = 'password123';

      await loginPage.handleSignup();

      const errorElement = document.getElementById('signup-error');
      expect(errorElement?.textContent).toContain('20 characters');
    });

    it('should show error for short password', async () => {
      (document.getElementById('signup-email') as HTMLInputElement).value = 'test@example.com';
      (document.getElementById('signup-display-name') as HTMLInputElement).value = 'TestUser';
      (document.getElementById('signup-password') as HTMLInputElement).value = '12345';
      (document.getElementById('signup-confirm-password') as HTMLInputElement).value = '12345';

      await loginPage.handleSignup();

      const errorElement = document.getElementById('signup-error');
      expect(errorElement?.textContent).toContain('at least 6 characters');
    });

    it('should show error when passwords do not match', async () => {
      (document.getElementById('signup-email') as HTMLInputElement).value = 'test@example.com';
      (document.getElementById('signup-display-name') as HTMLInputElement).value = 'TestUser';
      (document.getElementById('signup-password') as HTMLInputElement).value = 'password123';
      (document.getElementById('signup-confirm-password') as HTMLInputElement).value = 'different123';

      await loginPage.handleSignup();

      const errorElement = document.getElementById('signup-error');
      expect(errorElement?.textContent).toContain('do not match');
    });

    it('should call authService.signUpWithDisplayName with correct data', async () => {
      mockSignUpWithDisplayName.mockResolvedValue({
        success: true,
        user: { id: '123' },
        session: { access_token: 'token' }
      });

      (document.getElementById('signup-email') as HTMLInputElement).value = 'test@example.com';
      (document.getElementById('signup-display-name') as HTMLInputElement).value = 'TestUser';
      (document.getElementById('signup-password') as HTMLInputElement).value = 'password123';
      (document.getElementById('signup-confirm-password') as HTMLInputElement).value = 'password123';

      await loginPage.handleSignup();

      expect(mockSignUpWithDisplayName).toHaveBeenCalledWith(
        'test@example.com',
        'password123',
        'TestUser'
      );
    });

    it('should show error on failed signup', async () => {
      mockSignUpWithDisplayName.mockResolvedValue({
        success: false,
        error: 'Email already exists'
      });

      (document.getElementById('signup-email') as HTMLInputElement).value = 'existing@example.com';
      (document.getElementById('signup-display-name') as HTMLInputElement).value = 'TestUser';
      (document.getElementById('signup-password') as HTMLInputElement).value = 'password123';
      (document.getElementById('signup-confirm-password') as HTMLInputElement).value = 'password123';

      await loginPage.handleSignup();

      const errorElement = document.getElementById('signup-error');
      expect(errorElement?.classList.contains('visible')).toBe(true);
    });
  });

  describe('handleGoogleSignIn', () => {
    it('should call authService.signInWithGoogle', async () => {
      mockSignInWithGoogle.mockResolvedValue({ success: true });

      await loginPage.handleGoogleSignIn();

      expect(mockSignInWithGoogle).toHaveBeenCalled();
    });

    it('should show error when Supabase is not configured', async () => {
      mockIsSupabaseConfigured.mockReturnValue(false);

      // Create a new instance after changing the mock
      const newLoginPage = new LoginPage();
      await newLoginPage.handleGoogleSignIn();

      const errorElement = document.getElementById('login-error');
      expect(errorElement?.textContent).toContain('not configured');
    });

    it('should show error on failed Google sign-in', async () => {
      mockSignInWithGoogle.mockResolvedValue({
        success: false,
        error: 'Google sign-in failed'
      });

      await loginPage.handleGoogleSignIn();

      const errorElement = document.getElementById('login-error');
      expect(errorElement?.classList.contains('visible')).toBe(true);
    });
  });

  describe('handleForgotPassword', () => {
    beforeEach(() => {
      loginPage.showForgotPassword();
    });

    it('should show error for empty email', async () => {
      await loginPage.handleForgotPassword();

      const errorElement = document.getElementById('forgot-error');
      expect(errorElement?.textContent).toContain('enter your email');
    });

    it('should show error for invalid email', async () => {
      (document.getElementById('forgot-email') as HTMLInputElement).value = 'invalid';

      await loginPage.handleForgotPassword();

      const errorElement = document.getElementById('forgot-error');
      expect(errorElement?.textContent).toContain('valid email');
    });

    it('should call authService.resetPassword with email', async () => {
      mockResetPassword.mockResolvedValue({ success: true });
      (document.getElementById('forgot-email') as HTMLInputElement).value = 'test@example.com';

      await loginPage.handleForgotPassword();

      expect(mockResetPassword).toHaveBeenCalledWith('test@example.com');
    });

    it('should show success message on successful reset', async () => {
      mockResetPassword.mockResolvedValue({ success: true });
      (document.getElementById('forgot-email') as HTMLInputElement).value = 'test@example.com';

      await loginPage.handleForgotPassword();

      const successElement = document.getElementById('forgot-success');
      expect(successElement?.classList.contains('visible')).toBe(true);
    });

    it('should show error on failed reset', async () => {
      mockResetPassword.mockResolvedValue({
        success: false,
        error: 'User not found'
      });
      (document.getElementById('forgot-email') as HTMLInputElement).value = 'unknown@example.com';

      await loginPage.handleForgotPassword();

      const errorElement = document.getElementById('forgot-error');
      expect(errorElement?.classList.contains('visible')).toBe(true);
    });
  });

  describe('session persistence', () => {
    it('should redirect to game if session exists', async () => {
      mockGetSession.mockResolvedValue({ access_token: 'token' });

      const hasSession = await loginPage.checkExistingSession();

      expect(hasSession).toBe(true);
      expect(loginContainer.classList.contains('hidden')).toBe(true);
      expect(gameContainer.classList.contains('active')).toBe(true);
    });

    it('should stay on login page if no session exists', async () => {
      mockGetSession.mockResolvedValue(null);

      const hasSession = await loginPage.checkExistingSession();

      expect(hasSession).toBe(false);
      expect(loginContainer.classList.contains('hidden')).toBe(false);
    });

    it('should return false when Supabase is not configured', async () => {
      mockIsSupabaseConfigured.mockReturnValue(false);

      const newLoginPage = new LoginPage();
      const hasSession = await newLoginPage.checkExistingSession();

      expect(hasSession).toBe(false);
    });
  });

  describe('onAuthSuccess callback', () => {
    it('should call callback when auth succeeds', async () => {
      const callback = vi.fn();
      loginPage.setOnAuthSuccess(callback);

      mockSignIn.mockResolvedValue({ success: true, user: { id: '123' } });

      const emailInput = document.getElementById('login-email') as HTMLInputElement;
      const passwordInput = document.getElementById('login-password') as HTMLInputElement;
      emailInput.value = 'test@example.com';
      passwordInput.value = 'password123';

      await loginPage.handleLogin();

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('show and hide', () => {
    it('should show login container when show is called', () => {
      loginContainer.classList.add('hidden');
      gameContainer.classList.add('active');

      loginPage.show();

      expect(loginContainer.classList.contains('hidden')).toBe(false);
      expect(gameContainer.classList.contains('active')).toBe(false);
    });

    it('should hide login container when hide is called', () => {
      loginPage.hide();

      expect(loginContainer.classList.contains('hidden')).toBe(true);
      expect(gameContainer.classList.contains('active')).toBe(true);
    });
  });

  describe('error message formatting', () => {
    it('should convert invalid credentials to friendly message', async () => {
      mockSignIn.mockResolvedValue({
        success: false,
        error: 'Invalid login credentials'
      });

      const emailInput = document.getElementById('login-email') as HTMLInputElement;
      const passwordInput = document.getElementById('login-password') as HTMLInputElement;
      emailInput.value = 'test@example.com';
      passwordInput.value = 'wrong';

      await loginPage.handleLogin();

      const errorElement = document.getElementById('login-error');
      expect(errorElement?.textContent).toBe('Invalid email or password');
    });

    it('should convert email exists to friendly message', async () => {
      loginPage.showSignup();
      mockSignUpWithDisplayName.mockResolvedValue({
        success: false,
        error: 'Email already registered'
      });

      (document.getElementById('signup-email') as HTMLInputElement).value = 'existing@example.com';
      (document.getElementById('signup-display-name') as HTMLInputElement).value = 'Test';
      (document.getElementById('signup-password') as HTMLInputElement).value = 'password123';
      (document.getElementById('signup-confirm-password') as HTMLInputElement).value = 'password123';

      await loginPage.handleSignup();

      const errorElement = document.getElementById('signup-error');
      expect(errorElement?.textContent).toContain('already exists');
    });

    it('should convert weak password to friendly message', async () => {
      loginPage.showSignup();
      mockSignUpWithDisplayName.mockResolvedValue({
        success: false,
        error: 'Password should be at least 6 characters'
      });

      (document.getElementById('signup-email') as HTMLInputElement).value = 'test@example.com';
      (document.getElementById('signup-display-name') as HTMLInputElement).value = 'Test';
      (document.getElementById('signup-password') as HTMLInputElement).value = 'password123';
      (document.getElementById('signup-confirm-password') as HTMLInputElement).value = 'password123';

      await loginPage.handleSignup();

      const errorElement = document.getElementById('signup-error');
      expect(errorElement?.textContent).toContain('too weak');
    });

    it('should convert rate limit to friendly message', async () => {
      mockSignIn.mockResolvedValue({
        success: false,
        error: 'Too many requests'
      });

      const emailInput = document.getElementById('login-email') as HTMLInputElement;
      const passwordInput = document.getElementById('login-password') as HTMLInputElement;
      emailInput.value = 'test@example.com';
      passwordInput.value = 'password123';

      await loginPage.handleLogin();

      const errorElement = document.getElementById('login-error');
      expect(errorElement?.textContent).toContain('wait');
    });
  });

  describe('network error handling', () => {
    it('should show network error on login failure', async () => {
      mockSignIn.mockRejectedValue(new Error('Network error'));

      const emailInput = document.getElementById('login-email') as HTMLInputElement;
      const passwordInput = document.getElementById('login-password') as HTMLInputElement;
      emailInput.value = 'test@example.com';
      passwordInput.value = 'password123';

      await loginPage.handleLogin();

      const errorElement = document.getElementById('login-error');
      expect(errorElement?.textContent).toContain('Network error');
    });

    it('should show network error on signup failure', async () => {
      loginPage.showSignup();
      mockSignUpWithDisplayName.mockRejectedValue(new Error('Connection failed'));

      (document.getElementById('signup-email') as HTMLInputElement).value = 'test@example.com';
      (document.getElementById('signup-display-name') as HTMLInputElement).value = 'Test';
      (document.getElementById('signup-password') as HTMLInputElement).value = 'password123';
      (document.getElementById('signup-confirm-password') as HTMLInputElement).value = 'password123';

      await loginPage.handleSignup();

      const errorElement = document.getElementById('signup-error');
      expect(errorElement?.textContent).toContain('Network error');
    });

    it('should show network error on forgot password failure', async () => {
      loginPage.showForgotPassword();
      mockResetPassword.mockRejectedValue(new Error('Server down'));

      (document.getElementById('forgot-email') as HTMLInputElement).value = 'test@example.com';

      await loginPage.handleForgotPassword();

      const errorElement = document.getElementById('forgot-error');
      expect(errorElement?.textContent).toContain('Network error');
    });
  });
});
