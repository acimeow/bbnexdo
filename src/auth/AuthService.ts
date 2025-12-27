import {
  User,
  Session,
  AuthError,
  AuthChangeEvent,
  Subscription,
  Provider,
} from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from './supabase';

export interface AuthResult {
  success: boolean;
  user?: User | null;
  session?: Session | null;
  error?: string;
}

export class AuthService {
  private static instance: AuthService;

  private constructor() {}

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private handleError(error: AuthError | Error): AuthResult {
    console.error('Auth error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }

  private checkConfigured(): boolean {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase is not configured. Authentication is disabled.');
      return false;
    }
    return true;
  }

  public async signUp(email: string, password: string): Promise<AuthResult> {
    if (!this.checkConfigured() || !supabase) {
      return { success: false, error: 'Supabase not configured' };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        return this.handleError(error);
      }

      // Create player profile after successful signup
      if (data.user) {
        await this.createPlayerProfile(data.user.id);
      }

      return {
        success: true,
        user: data.user,
        session: data.session,
      };
    } catch (error) {
      return this.handleError(error as Error);
    }
  }

  public async signUpWithDisplayName(
    email: string,
    password: string,
    displayName: string
  ): Promise<AuthResult> {
    if (!this.checkConfigured() || !supabase) {
      return { success: false, error: 'Supabase not configured' };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
          },
        },
      });

      if (error) {
        return this.handleError(error);
      }

      // Create player profile after successful signup
      if (data.user) {
        await this.createPlayerProfile(data.user.id, displayName);
      }

      return {
        success: true,
        user: data.user,
        session: data.session,
      };
    } catch (error) {
      return this.handleError(error as Error);
    }
  }

  public async signInWithGoogle(): Promise<AuthResult> {
    if (!this.checkConfigured() || !supabase) {
      return { success: false, error: 'Supabase not configured' };
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google' as Provider,
        options: {
          redirectTo: `${window.location.origin}`,
        },
      });

      if (error) {
        return this.handleError(error);
      }

      // OAuth redirects, so we just return success if no error
      return {
        success: true,
      };
    } catch (error) {
      return this.handleError(error as Error);
    }
  }

  public async resetPassword(email: string): Promise<AuthResult> {
    if (!this.checkConfigured() || !supabase) {
      return { success: false, error: 'Supabase not configured' };
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        return this.handleError(error);
      }

      return { success: true };
    } catch (error) {
      return this.handleError(error as Error);
    }
  }

  public async signIn(email: string, password: string): Promise<AuthResult> {
    if (!this.checkConfigured() || !supabase) {
      return { success: false, error: 'Supabase not configured' };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return this.handleError(error);
      }

      // Update last played timestamp
      if (data.user) {
        await this.updateLastPlayed(data.user.id);
      }

      return {
        success: true,
        user: data.user,
        session: data.session,
      };
    } catch (error) {
      return this.handleError(error as Error);
    }
  }

  public async signOut(): Promise<AuthResult> {
    if (!this.checkConfigured() || !supabase) {
      return { success: false, error: 'Supabase not configured' };
    }

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        return this.handleError(error);
      }

      return { success: true };
    } catch (error) {
      return this.handleError(error as Error);
    }
  }

  public async getCurrentUser(): Promise<User | null> {
    if (!this.checkConfigured() || !supabase) {
      return null;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      return user;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }

  public async getSession(): Promise<Session | null> {
    if (!this.checkConfigured() || !supabase) {
      return null;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      return session;
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    }
  }

  public onAuthStateChange(
    callback: (event: AuthChangeEvent, session: Session | null) => void
  ): Subscription | null {
    if (!this.checkConfigured() || !supabase) {
      return null;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(callback);
    return subscription;
  }

  private async createPlayerProfile(userId: string, displayName?: string): Promise<void> {
    if (!supabase) return;

    try {
      const { error } = await supabase.from('player_profiles').insert({
        id: userId,
        display_name: displayName || null,
        created_at: new Date().toISOString(),
        last_played: new Date().toISOString(),
        total_playtime: 0,
      });

      if (error) {
        console.error('Error creating player profile:', error);
      }
    } catch (error) {
      console.error('Error creating player profile:', error);
    }
  }

  private async updateLastPlayed(userId: string): Promise<void> {
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from('player_profiles')
        .update({ last_played: new Date().toISOString() })
        .eq('id', userId);

      if (error) {
        console.error('Error updating last played:', error);
      }
    } catch (error) {
      console.error('Error updating last played:', error);
    }
  }

  public async updatePlaytime(userId: string, additionalSeconds: number): Promise<void> {
    if (!supabase) return;

    try {
      const { data, error: fetchError } = await supabase
        .from('player_profiles')
        .select('total_playtime')
        .eq('id', userId)
        .single();

      if (fetchError) {
        console.error('Error fetching playtime:', fetchError);
        return;
      }

      const newPlaytime = (data?.total_playtime || 0) + additionalSeconds;

      const { error: updateError } = await supabase
        .from('player_profiles')
        .update({ total_playtime: newPlaytime })
        .eq('id', userId);

      if (updateError) {
        console.error('Error updating playtime:', updateError);
      }
    } catch (error) {
      console.error('Error updating playtime:', error);
    }
  }
}

export const authService = AuthService.getInstance();
