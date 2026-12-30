// @vitest-environment jsdom
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Auth from '../src/pages/Auth';
import { ToastProvider } from '../src/components/Toast';
import * as supabaseLib from '../src/lib/supabase';
import * as authUtils from '../src/utils/auth';

// ---------------------------------------------------------
// 1. Module Mocks
// ---------------------------------------------------------

vi.mock('../src/lib/supabase', () => ({
  SITE_URL: 'https://move2deutschland.com',
  setSessionPersistence: vi.fn(),
  toAppUser: (user: any) =>
    user
      ? {
          id: user.id,
          uid: user.id,
          email: user.email ?? null,
          displayName: user.user_metadata?.full_name ?? null,
          photoURL: null,
          emailVerified: Boolean(user.email_confirmed_at),
          raw: user,
        }
      : null,
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signInWithOAuth: vi.fn(),
      resetPasswordForEmail: vi.fn(),
    },
  },
}));

vi.mock('motion/react', () => ({
  motion: {
    div: React.forwardRef(({ children, ...props }: any, ref) => <div ref={ref} {...props}>{children}</div>),
    button: React.forwardRef(({ children, ...props }: any, ref) => <button ref={ref} {...props}>{children}</button>),
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

vi.mock('lucide-react', () => ({
  ArrowLeft: () => <span>ArrowLeft</span>,
  Mail: () => <span>Mail</span>,
  Lock: () => <span>Lock</span>,
  User: () => <span>User</span>,
  ArrowRight: () => <span>ArrowRight</span>,
  Eye: () => <span>Eye</span>,
  EyeOff: () => <span>EyeOff</span>,
  CheckCircle2: () => <span>CheckCircle2</span>,
  AlertCircle: () => <span>AlertCircle</span>,
  X: () => <span>X</span>,
  Info: () => <span>Info</span>,
}));

vi.mock('../src/components/Logo', () => ({
  default: () => <div>Logo</div>,
}));

vi.mock('../src/utils/auth', () => ({
  checkIsAdmin: vi.fn().mockResolvedValue(false),
  ensureUserDocumentExists: vi.fn().mockResolvedValue(undefined),
}));

describe('Auth Page - Reset Password Feature', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(supabaseLib.supabase.auth.getSession).mockResolvedValue({ data: { session: null } } as any);
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('should toggle forgot password mode and trigger resetPasswordForEmail upon submission', async () => {
    vi.mocked(supabaseLib.supabase.auth.resetPasswordForEmail).mockResolvedValueOnce({ data: {}, error: null } as any);

    render(
      <ToastProvider>
        <MemoryRouter>
          <Auth />
        </MemoryRouter>
      </ToastProvider>
    );

    expect(screen.getByText('Welcome back')).toBeDefined();

    fireEvent.click(screen.getByText('Forgot password?'));

    expect(screen.getByRole('heading', { name: 'Reset password' })).toBeDefined();
    expect(screen.queryByPlaceholderText('••••••••')).toBeNull();

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'candidate@example.com' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Send Reset Link/i }));

    await waitFor(() => {
      expect(supabaseLib.supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
        'candidate@example.com',
        { redirectTo: 'http://localhost:3000/reset-password' }
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Welcome back')).toBeDefined();
    });
  });

  it('should display sanitized error message if resetPasswordForEmail fails', async () => {
    vi.mocked(supabaseLib.supabase.auth.resetPasswordForEmail).mockResolvedValueOnce({
      data: null,
      error: { message: 'User not found' },
    } as any);

    render(
      <ToastProvider>
        <MemoryRouter>
          <Auth />
        </MemoryRouter>
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Forgot password?'));
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'unknown@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Send Reset Link/i }));

    await waitFor(() => {
      expect(screen.getByText('Authentication failed. Please check your details and try again.')).toBeDefined();
    });

    expect(screen.getByRole('heading', { name: 'Reset password' })).toBeDefined();
  });
});

describe('Auth Page - Registration & Modern Form UX', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(supabaseLib.supabase.auth.getSession).mockResolvedValue({ data: { session: null } } as any);
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  const renderAuth = (initialEntry = '/auth?mode=signup&route=study') =>
    render(
      <ToastProvider>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Auth />
        </MemoryRouter>
      </ToastProvider>
    );

  it('renders signup mode with route badge, proper label associations, and autofill attributes', () => {
    renderAuth('/auth?mode=signup&route=study');

    expect(screen.getByRole('heading', { name: 'Create an account' })).toBeDefined();
    expect(screen.getByText(/Selected route:\s*Study in Germany/i)).toBeDefined();

    const nameInput = screen.getByLabelText(/Full Name/i) as HTMLInputElement;
    const emailInput = screen.getByLabelText(/Email Address/i) as HTMLInputElement;
    const passwordInput = screen.getByLabelText(/^Password/i) as HTMLInputElement;

    expect(nameInput.getAttribute('autocomplete')).toBe('name');
    expect(emailInput.getAttribute('autocomplete')).toBe('username');
    expect(emailInput.getAttribute('spellcheck')).toBe('false');
    expect(passwordInput.getAttribute('autocomplete')).toBe('new-password');
    expect(passwordInput.hasAttribute('pattern')).toBe(true);
  });

  it('uses current-password without signup pattern in login mode and renders a single Keep me signed in checkbox', () => {
    renderAuth('/auth?mode=login');

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeDefined();
    const passwordInput = screen.getByLabelText(/^Password/i) as HTMLInputElement;
    expect(passwordInput.getAttribute('autocomplete')).toBe('current-password');
    expect(passwordInput.hasAttribute('pattern')).toBe(false);
    expect(screen.getAllByRole('checkbox', { name: /Keep me signed in/i })).toHaveLength(1);
  });

  it('provides an accessible native button toggle with aria-pressed for password visibility', () => {
    renderAuth('/auth?mode=signup');

    const passwordInput = screen.getByLabelText(/^Password/i) as HTMLInputElement;
    const toggleBtn = screen.getByRole('button', { name: 'Show password' });

    expect(toggleBtn.getAttribute('type')).toBe('button');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(passwordInput.type).toBe('password');

    fireEvent.click(toggleBtn);
    expect(screen.getByRole('button', { name: 'Hide password' }).getAttribute('aria-pressed')).toBe('true');
    expect(passwordInput.type).toBe('text');
  });

  it('starts with aria-invalid="false" and reveals errors + moves focus on invalid submit', async () => {
    renderAuth('/auth?mode=signup');

    const nameInput = screen.getByLabelText(/Full Name/i) as HTMLInputElement;
    const emailInput = screen.getByLabelText(/Email Address/i) as HTMLInputElement;
    const passwordInput = screen.getByLabelText(/^Password/i) as HTMLInputElement;

    expect(nameInput.getAttribute('aria-invalid')).toBe('false');
    expect(emailInput.getAttribute('aria-invalid')).toBe('false');
    expect(emailInput.getAttribute('aria-describedby')).toBe('email-hint');
    expect(passwordInput.getAttribute('aria-invalid')).toBe('false');

    const submitBtn = screen
      .getAllByRole('button', { name: /Create Account/i })
      .find((b) => b.getAttribute('type') === 'submit')!;
    fireEvent.click(submitBtn);

    expect(nameInput.getAttribute('aria-invalid')).toBe('true');
    expect(nameInput.getAttribute('aria-describedby')).toContain('full-name-error');
    expect(emailInput.getAttribute('aria-invalid')).toBe('true');
    expect(emailInput.getAttribute('aria-describedby')).toContain('email-error');
    await waitFor(() => {
      expect(document.activeElement).toBe(nameInput);
    });
  });

  it('submits a valid registration with trimmed name and email', async () => {
    const fakeUser = {
      id: 'u-1',
      email: 'ada@example.com',
      email_confirmed_at: null,
      user_metadata: { full_name: 'Ada Lovelace' },
    };
    vi.mocked(supabaseLib.supabase.auth.signUp).mockResolvedValueOnce({
      data: { user: fakeUser, session: null },
      error: null,
    } as any);

    renderAuth('/auth?mode=signup&route=study');

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: '  Ada Lovelace  ' },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: '  ada@example.com  ' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'StrongPass1!' },
    });
    fireEvent.click(screen.getByRole('checkbox', { name: /Terms of Service/i }));

    const submitBtn = screen
      .getAllByRole('button', { name: /Create Account/i })
      .find((b) => b.getAttribute('type') === 'submit')!;
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(supabaseLib.supabase.auth.signUp).toHaveBeenCalledWith({
        email: 'ada@example.com',
        password: 'StrongPass1!',
        options: {
          data: { full_name: 'Ada Lovelace' },
          emailRedirectTo: 'http://localhost:3000/dashboard?route=study',
        },
      });
    });
    expect(sessionStorage.getItem('m2d_pending_verify_email')).toBe('ada@example.com');
  });

  it('defaults to local persistence and switches to session persistence when "Keep me signed in" is unchecked', async () => {
    vi.mocked(supabaseLib.supabase.auth.signInWithPassword).mockResolvedValue({
      data: {
        user: { id: 'u-2', email: 'user@example.com', email_confirmed_at: '2026-01-01T00:00:00Z' },
        session: { access_token: 'tok' },
      },
      error: null,
    } as any);

    const { unmount } = renderAuth('/auth?mode=login');
    const keepSignedInCheckbox = screen.getByRole('checkbox', { name: /Keep me signed in/i }) as HTMLInputElement;
    expect(keepSignedInCheckbox.checked).toBe(true);

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'user@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'StrongPass1!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(supabaseLib.setSessionPersistence).toHaveBeenCalledWith(true);
    });
    expect(supabaseLib.supabase.auth.signInWithPassword).toHaveBeenCalled();
    expect(authUtils.ensureUserDocumentExists).toHaveBeenCalled();

    unmount();
    vi.clearAllMocks();
    vi.mocked(supabaseLib.supabase.auth.getSession).mockResolvedValue({ data: { session: null } } as any);

    renderAuth('/auth?mode=login');
    const uncheckedBox = screen.getByRole('checkbox', { name: /Keep me signed in/i }) as HTMLInputElement;
    fireEvent.click(uncheckedBox);
    expect(uncheckedBox.checked).toBe(false);

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'user@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'StrongPass1!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(supabaseLib.setSessionPersistence).toHaveBeenCalledWith(false);
    });
  });

  it('does not render "Keep me signed in" in signup mode', () => {
    renderAuth('/auth?mode=signup');
    expect(screen.queryByRole('checkbox', { name: /Keep me signed in/i })).toBeNull();
  });

  it('redirects already-authenticated verified users away from /auth to their destination', async () => {
    vi.mocked(supabaseLib.supabase.auth.getSession).mockResolvedValueOnce({
      data: {
        session: {
          user: { id: 'u-3', email: 'verified@example.com', email_confirmed_at: '2026-01-01T00:00:00Z' },
        },
      },
    } as any);

    render(
      <ToastProvider>
        <MemoryRouter initialEntries={['/auth?mode=login&redirect=/dashboard']}>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<div>Dashboard Page</div>} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Dashboard Page')).toBeDefined();
    });
  });

  it('redirects already-authenticated unverified users from /auth to /verify-email', async () => {
    vi.mocked(supabaseLib.supabase.auth.getSession).mockResolvedValueOnce({
      data: {
        session: {
          user: { id: 'u-4', email: 'unverified@example.com', email_confirmed_at: null },
        },
      },
    } as any);

    render(
      <ToastProvider>
        <MemoryRouter initialEntries={['/auth?mode=login']}>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/verify-email" element={<div>Verify Email Page</div>} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Verify Email Page')).toBeDefined();
    });
  });

  it('starts Google OAuth and remembers the selected route for callback return', async () => {
    vi.mocked(supabaseLib.supabase.auth.signInWithOAuth).mockResolvedValueOnce({
      data: { provider: 'google', url: 'https://accounts.google.com/o/oauth2/auth' },
      error: null,
    } as any);

    renderAuth('/auth?mode=login&redirect=/dashboard&route=work');

    fireEvent.click(screen.getByRole('button', { name: /Continue with Google/i }));

    await waitFor(() => {
      expect(supabaseLib.supabase.auth.signInWithOAuth).toHaveBeenCalledWith({
        provider: 'google',
        options: {
          redirectTo: 'http://localhost:3000/auth',
        },
      });
    });
    expect(sessionStorage.getItem('m2d_post_auth_redirect')).toBe('/dashboard?route=work');
  });

  it('displays a friendly sanitized error when Google OAuth returns access_denied', async () => {
    renderAuth('/auth?mode=login&error=access_denied');

    await waitFor(() => {
      expect(
        screen.getByText('Google sign-in was cancelled. You can try again or use email and password.')
      ).toBeDefined();
    });
  });
});
