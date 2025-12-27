import { AuthService } from './AuthService';
import { isSupabaseConfigured } from './supabase';

type FormType = 'login' | 'signup' | 'forgot-password';

export class LoginPage {
  private authService: AuthService;
  private loginContainer: HTMLElement | null;
  private gameContainer: HTMLElement | null;
  private loginForm: HTMLFormElement | null;
  private signupForm: HTMLFormElement | null;
  private forgotPasswordForm: HTMLFormElement | null;
  private isLoading: boolean = false;
  private onAuthSuccessCallback: (() => void) | null = null;

  constructor() {
    this.authService = AuthService.getInstance();
    this.loginContainer = document.getElementById('login-container');
    this.gameContainer = document.getElementById('game-container');
    this.loginForm = document.getElementById('login-form') as HTMLFormElement;
    this.signupForm = document.getElementById('signup-form') as HTMLFormElement;
    this.forgotPasswordForm = document.getElementById('forgot-password-form') as HTMLFormElement;

    this.init();
  }

  private init(): void {
    this.setupEventListeners();
    this.checkExistingSession();
  }

  private setupEventListeners(): void {
    // Login form submission
    this.loginForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleLogin();
    });

    // Signup form submission
    this.signupForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleSignup();
    });

    // Forgot password form submission
    this.forgotPasswordForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleForgotPassword();
    });

    // Navigation links
    document.getElementById('show-signup')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.showSignup();
    });

    document.getElementById('show-forgot-password')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.showForgotPassword();
    });

    document.getElementById('back-to-login')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.showLogin();
    });

    document.getElementById('back-to-login-from-forgot')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.showLogin();
    });

    // Google sign-in button
    document.getElementById('google-signin-btn')?.addEventListener('click', () => {
      this.handleGoogleSignIn();
    });
  }

  public setOnAuthSuccess(callback: () => void): void {
    this.onAuthSuccessCallback = callback;
  }

  public async checkExistingSession(): Promise<boolean> {
    if (!isSupabaseConfigured()) {
      console.log('Supabase not configured, skipping session check');
      return false;
    }

    try {
      const session = await this.authService.getSession();
      if (session) {
        console.log('Existing session found, redirecting to game');
        this.onAuthSuccess();
        return true;
      }
    } catch (error) {
      console.error('Error checking session:', error);
    }
    return false;
  }

  public showLogin(): void {
    this.clearAllErrors();
    this.clearAllSuccessMessages();
    this.hideAllForms();
    this.loginForm?.classList.remove('hidden');
  }

  public showSignup(): void {
    this.clearAllErrors();
    this.clearAllSuccessMessages();
    this.hideAllForms();
    this.signupForm?.classList.remove('hidden');
  }

  public showForgotPassword(): void {
    this.clearAllErrors();
    this.clearAllSuccessMessages();
    this.hideAllForms();
    this.forgotPasswordForm?.classList.remove('hidden');
  }

  private hideAllForms(): void {
    this.loginForm?.classList.add('hidden');
    this.signupForm?.classList.add('hidden');
    this.forgotPasswordForm?.classList.add('hidden');
  }

  public async handleLogin(): Promise<void> {
    if (this.isLoading) return;

    const emailInput = document.getElementById('login-email') as HTMLInputElement;
    const passwordInput = document.getElementById('login-password') as HTMLInputElement;
    const email = emailInput?.value.trim();
    const password = passwordInput?.value;

    // Validate inputs
    if (!email || !password) {
      this.showError('login', 'Please enter both email and password');
      return;
    }

    if (!this.isValidEmail(email)) {
      this.showError('login', 'Please enter a valid email address');
      return;
    }

    this.setLoading(true, 'login');
    this.clearError('login');

    try {
      const result = await this.authService.signIn(email, password);

      if (result.success) {
        this.onAuthSuccess();
      } else {
        this.showError('login', this.getFriendlyError(result.error || 'Login failed'));
      }
    } catch (error) {
      this.showError('login', 'Network error. Please check your connection.');
    } finally {
      this.setLoading(false, 'login');
    }
  }

  public async handleSignup(): Promise<void> {
    if (this.isLoading) return;

    const emailInput = document.getElementById('signup-email') as HTMLInputElement;
    const displayNameInput = document.getElementById('signup-display-name') as HTMLInputElement;
    const passwordInput = document.getElementById('signup-password') as HTMLInputElement;
    const confirmPasswordInput = document.getElementById('signup-confirm-password') as HTMLInputElement;

    const email = emailInput?.value.trim();
    const displayName = displayNameInput?.value.trim();
    const password = passwordInput?.value;
    const confirmPassword = confirmPasswordInput?.value;

    // Validate inputs
    if (!email || !displayName || !password || !confirmPassword) {
      this.showError('signup', 'Please fill in all fields');
      return;
    }

    if (!this.isValidEmail(email)) {
      this.showError('signup', 'Please enter a valid email address');
      return;
    }

    if (displayName.length < 3) {
      this.showError('signup', 'Display name must be at least 3 characters');
      return;
    }

    if (displayName.length > 20) {
      this.showError('signup', 'Display name must be 20 characters or less');
      return;
    }

    if (password.length < 6) {
      this.showError('signup', 'Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      this.showError('signup', 'Passwords do not match');
      return;
    }

    this.setLoading(true, 'signup');
    this.clearError('signup');

    try {
      const result = await this.authService.signUpWithDisplayName(email, password, displayName);

      if (result.success) {
        // Check if email confirmation is required
        if (result.user && !result.session) {
          this.showSuccess('signup', 'Account created! Please check your email to verify your account.');
          this.clearSignupForm();
        } else {
          this.onAuthSuccess();
        }
      } else {
        this.showError('signup', this.getFriendlyError(result.error || 'Signup failed'));
      }
    } catch (error) {
      this.showError('signup', 'Network error. Please check your connection.');
    } finally {
      this.setLoading(false, 'signup');
    }
  }

  public async handleGoogleSignIn(): Promise<void> {
    if (this.isLoading) return;

    if (!isSupabaseConfigured()) {
      this.showError('login', 'Authentication is not configured');
      return;
    }

    this.setLoading(true, 'login');
    this.clearError('login');

    try {
      const result = await this.authService.signInWithGoogle();

      if (!result.success) {
        this.showError('login', this.getFriendlyError(result.error || 'Google sign-in failed'));
      }
      // If successful, the page will redirect to Google OAuth
    } catch (error) {
      this.showError('login', 'Network error. Please check your connection.');
      this.setLoading(false, 'login');
    }
  }

  public async handleForgotPassword(): Promise<void> {
    if (this.isLoading) return;

    const emailInput = document.getElementById('forgot-email') as HTMLInputElement;
    const email = emailInput?.value.trim();

    if (!email) {
      this.showError('forgot', 'Please enter your email address');
      return;
    }

    if (!this.isValidEmail(email)) {
      this.showError('forgot', 'Please enter a valid email address');
      return;
    }

    this.setLoading(true, 'forgot-password');
    this.clearError('forgot');

    try {
      const result = await this.authService.resetPassword(email);

      if (result.success) {
        this.showSuccess('forgot', 'Password reset link sent! Check your email.');
        emailInput.value = '';
      } else {
        this.showError('forgot', this.getFriendlyError(result.error || 'Failed to send reset link'));
      }
    } catch (error) {
      this.showError('forgot', 'Network error. Please check your connection.');
    } finally {
      this.setLoading(false, 'forgot-password');
    }
  }

  public onAuthSuccess(): void {
    // Hide login container
    this.loginContainer?.classList.add('hidden');

    // Show game container
    this.gameContainer?.classList.add('active');

    // Call the callback if set
    if (this.onAuthSuccessCallback) {
      this.onAuthSuccessCallback();
    }
  }

  private setLoading(loading: boolean, formType: FormType): void {
    this.isLoading = loading;

    let form: HTMLFormElement | null = null;
    switch (formType) {
      case 'login':
        form = this.loginForm;
        break;
      case 'signup':
        form = this.signupForm;
        break;
      case 'forgot-password':
        form = this.forgotPasswordForm;
        break;
    }

    if (!form) return;

    const button = form.querySelector('button[type="submit"]') as HTMLButtonElement;
    const btnText = button?.querySelector('.btn-text');
    const btnLoading = button?.querySelector('.btn-loading');

    if (button) {
      button.disabled = loading;
    }

    if (btnText) {
      btnText.classList.toggle('hidden', loading);
    }

    if (btnLoading) {
      btnLoading.classList.toggle('hidden', !loading);
    }

    // Disable all inputs in the form
    const inputs = form.querySelectorAll('input');
    inputs.forEach(input => {
      input.disabled = loading;
    });
  }

  private showError(formPrefix: string, message: string): void {
    const errorElement = document.getElementById(`${formPrefix}-error`);
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.classList.add('visible');
      errorElement.classList.remove('hidden');
    }
  }

  private clearError(formPrefix: string): void {
    const errorElement = document.getElementById(`${formPrefix}-error`);
    if (errorElement) {
      errorElement.textContent = '';
      errorElement.classList.remove('visible');
    }
  }

  private clearAllErrors(): void {
    this.clearError('login');
    this.clearError('signup');
    this.clearError('forgot');
  }

  private showSuccess(formPrefix: string, message: string): void {
    const successElement = document.getElementById(`${formPrefix}-success`);
    if (successElement) {
      successElement.textContent = message;
      successElement.classList.add('visible');
      successElement.classList.remove('hidden');
    }
  }

  private clearAllSuccessMessages(): void {
    const forgotSuccess = document.getElementById('forgot-success');
    if (forgotSuccess) {
      forgotSuccess.textContent = '';
      forgotSuccess.classList.remove('visible');
      forgotSuccess.classList.add('hidden');
    }
  }

  private clearSignupForm(): void {
    const emailInput = document.getElementById('signup-email') as HTMLInputElement;
    const displayNameInput = document.getElementById('signup-display-name') as HTMLInputElement;
    const passwordInput = document.getElementById('signup-password') as HTMLInputElement;
    const confirmPasswordInput = document.getElementById('signup-confirm-password') as HTMLInputElement;

    if (emailInput) emailInput.value = '';
    if (displayNameInput) displayNameInput.value = '';
    if (passwordInput) passwordInput.value = '';
    if (confirmPasswordInput) confirmPasswordInput.value = '';
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private getFriendlyError(error: string): string {
    const errorLower = error.toLowerCase();

    // Invalid credentials
    if (errorLower.includes('invalid login credentials') ||
        errorLower.includes('invalid credentials') ||
        errorLower.includes('wrong password')) {
      return 'Invalid email or password';
    }

    // Email already exists
    if (errorLower.includes('already registered') ||
        errorLower.includes('already exists') ||
        errorLower.includes('email already in use')) {
      return 'An account with this email already exists';
    }

    // Weak password
    if (errorLower.includes('weak password') ||
        errorLower.includes('password should be')) {
      return 'Password is too weak. Use at least 6 characters.';
    }

    // Rate limiting
    if (errorLower.includes('too many requests') ||
        errorLower.includes('rate limit')) {
      return 'Too many attempts. Please wait a moment.';
    }

    // Email not confirmed
    if (errorLower.includes('email not confirmed')) {
      return 'Please verify your email before logging in';
    }

    // User not found
    if (errorLower.includes('user not found')) {
      return 'No account found with this email';
    }

    // Network error
    if (errorLower.includes('network') ||
        errorLower.includes('fetch') ||
        errorLower.includes('connection')) {
      return 'Network error. Please check your connection.';
    }

    // Supabase not configured
    if (errorLower.includes('not configured')) {
      return 'Authentication is temporarily unavailable';
    }

    // Default
    return error || 'An unexpected error occurred';
  }

  public show(): void {
    this.loginContainer?.classList.remove('hidden');
    this.gameContainer?.classList.remove('active');
    this.showLogin();
  }

  public hide(): void {
    this.loginContainer?.classList.add('hidden');
    this.gameContainer?.classList.add('active');
  }
}
