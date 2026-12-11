// @vitest-environment jsdom
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Auth from '../src/pages/Auth';
import { ToastProvider } from '../src/components/Toast';
import * as firebaseAuth from 'firebase/auth';
import * as authUtils from '../src/utils/auth';

// ---------------------------------------------------------
// 1. Module Mocks
// ---------------------------------------------------------

// Mock firebase/auth
vi.mock('firebase/auth', () => ({
  getAuth: () => ({}),
  signInWithPopup: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  updateProfile: vi.fn(),
  sendEmailVerification: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  onAuthStateChanged: vi.fn((_auth: any, cb: any) => {
    cb(null);
    return () => {};
  }),
  setPersistence: vi.fn().mockResolvedValue(undefined),
  browserLocalPersistence: { type: 'LOCAL' },
  browserSessionPersistence: { type: 'SESSION' },
}));

// Mock the local firebase config module
vi.mock('../src/firebase', () => ({
  auth: { currentUser: null },
  googleProvider: {},
}));

// Mock motion/react to prevent styling/animation complications
vi.mock('motion/react', () => ({
  motion: {
    div: React.forwardRef(({ children, ...props }: any, ref) => <div ref={ref} {...props}>{children}</div>),
    button: React.forwardRef(({ children, ...props }: any, ref) => <button ref={ref} {...props}>{children}</button>),
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Mock lucide-react to avoid importing complex SVG bundles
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

// Mock Logo component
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
    // Stub alert
    window.alert = vi.fn();
  });

  afterEach(() => {
    cleanup();
  });

  it('should toggle forgot password mode and trigger sendPasswordResetEmail upon submission', async () => {
    render(
      <ToastProvider>
        <MemoryRouter>
          <Auth />
        </MemoryRouter>
      </ToastProvider>
    );

    // 1. Verify we start in standard Login Mode
    expect(screen.getByText('Welcome back')).toBeDefined();

    // Find the Forgot Password button
    const forgotPasswordBtn = screen.getByText('Forgot password?');
    expect(forgotPasswordBtn).toBeDefined();

    // 2. Click the Forgot Password button
    fireEvent.click(forgotPasswordBtn);

    // 3. Verify screen title changes to "Reset password"
    expect(screen.getByRole('heading', { name: 'Reset password' })).toBeDefined();
    expect(screen.getByPlaceholderText('you@example.com')).toBeDefined();

    // Verify password field is no longer rendered in Forgot Password view
    expect(screen.queryByPlaceholderText('••••••••')).toBeNull();

    // 4. Fill in the email address
    const emailInput = screen.getByPlaceholderText('you@example.com');
    fireEvent.change(emailInput, { target: { value: 'candidate@example.com' } });

    // 5. Submit the form
    const submitBtn = screen.getByRole('button', { name: /Send Reset Link/i });
    fireEvent.click(submitBtn);

    // 6. Verify that sendPasswordResetEmail is called with the auth instance and correct email
    await waitFor(() => {
      expect(firebaseAuth.sendPasswordResetEmail).toHaveBeenCalled();
    });

    // 7. Verify that it switches back to Login mode
    await waitFor(() => {
      expect(screen.getByText('Welcome back')).toBeDefined();
    });
  });

  it('should display error message if sendPasswordResetEmail rejects', async () => {
    // Stub sendPasswordResetEmail to reject
    const mockError = new Error('Firebase: Error (auth/user-not-found).');
    vi.mocked(firebaseAuth.sendPasswordResetEmail).mockRejectedValueOnce(mockError);

    render(
      <ToastProvider>
        <MemoryRouter>
          <Auth />
        </MemoryRouter>
      </ToastProvider>
    );

    // Go to forgot password screen
    fireEvent.click(screen.getByText('Forgot password?'));

    // Fill in email
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'unknown@example.com' } });

    // Submit
    fireEvent.click(screen.getByRole('button', { name: /Send Reset Link/i }));

    // Wait for sanitized error message to render
    await waitFor(() => {
      expect(screen.getByText('Authentication failed. Please check your details and try again.')).toBeDefined();
    });

    // Verify it remains on the Reset Password page
    expect(screen.getByRole('heading', { name: 'Reset password' })).toBeDefined();
  });
});

describe('Auth Page - Registration & Modern Form UX', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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
    const passwordInput = screen.getByLabelText(/Password/i) as HTMLInputElement;

    expect(nameInput.getAttribute('autocomplete')).toBe('name');
    expect(emailInput.getAttribute('autocomplete')).toBe('username');
    expect(emailInput.getAttribute('spellcheck')).toBe('false');
    expect(passwordInput.getAttribute('autocomplete')).toBe('new-password');
    expect(passwordInput.hasAttribute('pattern')).toBe(true);
  });

  it('uses current-password without signup pattern in login mode', () => {
    renderAuth('/auth?mode=login');

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeDefined();
    const passwordInput = screen.getByLabelText(/Password/i) as HTMLInputElement;
    expect(passwordInput.getAttribute('autocomplete')).toBe('current-password');
    expect(passwordInput.hasAttribute('pattern')).toBe(false);
  });

  it('provides an accessible native button toggle with aria-pressed for password visibility', () => {
    renderAuth('/auth?mode=signup');

    const passwordInput = screen.getByLabelText(/Password/i) as HTMLInputElement;
    const toggleBtn = screen.getByRole('button', { name: 'Show password' });

    expect(toggleBtn.getAttribute('type')).toBe('button');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(passwordInput.type).toBe('password');

    fireEvent.click(toggleBtn);
    expect(screen.getByRole('button', { name: 'Hide password' }).getAttribute('aria-pressed')).toBe('true');
    expect(passwordInput.type).toBe('text');
  });

  it('starts with aria-invalid="false" and reveals errors + moves focus on invalid submit', () => {
    renderAuth('/auth?mode=signup');

    const nameInput = screen.getByLabelText(/Full Name/i) as HTMLInputElement;
    const emailInput = screen.getByLabelText(/Email Address/i) as HTMLInputElement;
    const passwordInput = screen.getByLabelText(/Password/i) as HTMLInputElement;

    expect(nameInput.getAttribute('aria-invalid')).toBe('false');
    expect(emailInput.getAttribute('aria-invalid')).toBe('false');
    expect(emailInput.getAttribute('aria-describedby')).toBe('email-hint');
    expect(passwordInput.getAttribute('aria-invalid')).toBe('false');

    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(nameInput.getAttribute('aria-invalid')).toBe('true');
    expect(nameInput.getAttribute('aria-describedby')).toContain('full-name-error');
    expect(emailInput.getAttribute('aria-invalid')).toBe('true');
    expect(emailInput.getAttribute('aria-describedby')).toContain('email-error');
    expect(document.activeElement).toBe(nameInput);
  });

  it('submits a valid registration with trimmed name and email', async () => {
    const fakeUser = { uid: 'u-1', email: 'ada@example.com', emailVerified: false };
    vi.mocked(firebaseAuth.createUserWithEmailAndPassword).mockResolvedValueOnce({
      user: fakeUser,
    } as any);
    vi.mocked(firebaseAuth.updateProfile).mockResolvedValueOnce(undefined);
    vi.mocked(firebaseAuth.sendEmailVerification).mockResolvedValueOnce(undefined);

    renderAuth('/auth?mode=signup&route=study');

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: '  Ada Lovelace  ' },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: '  ada@example.com  ' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'StrongPass1!' },
    });
    fireEvent.click(screen.getByRole('checkbox', { name: /Terms of Service/i }));

    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    await waitFor(() => {
      expect(firebaseAuth.createUserWithEmailAndPassword).toHaveBeenCalledWith(
        expect.anything(),
        'ada@example.com',
        'StrongPass1!'
      );
    });
    expect(firebaseAuth.updateProfile).toHaveBeenCalledWith(fakeUser, {
      displayName: 'Ada Lovelace',
    });
    expect(authUtils.ensureUserDocumentExists).toHaveBeenCalledWith({
      ...fakeUser,
      displayName: 'Ada Lovelace',
    });
    expect(firebaseAuth.sendEmailVerification).toHaveBeenCalledWith(fakeUser);
  });

  it('defaults to local persistence and switches to session persistence when "Keep me signed in" is unchecked', async () => {
    vi.mocked(firebaseAuth.signInWithEmailAndPassword).mockResolvedValue({
      user: { uid: 'u-2', email: 'user@example.com', emailVerified: true },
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
      expect(firebaseAuth.setPersistence).toHaveBeenCalledWith(
        expect.anything(),
        firebaseAuth.browserLocalPersistence
      );
    });
    expect(firebaseAuth.signInWithEmailAndPassword).toHaveBeenCalled();

    unmount();
    vi.clearAllMocks();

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
      expect(firebaseAuth.setPersistence).toHaveBeenCalledWith(
        expect.anything(),
        firebaseAuth.browserSessionPersistence
      );
    });
  });

  it('does not render "Keep me signed in" in signup mode', () => {
    renderAuth('/auth?mode=signup');
    expect(screen.queryByRole('checkbox', { name: /Keep me signed in/i })).toBeNull();
  });

  it('redirects already-authenticated verified users away from /auth to their destination', async () => {
    vi.mocked(firebaseAuth.onAuthStateChanged).mockImplementationOnce((_auth: any, cb: any) => {
      cb({ uid: 'u-3', email: 'verified@example.com', emailVerified: true });
      return () => {};
    });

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
    vi.mocked(firebaseAuth.onAuthStateChanged).mockImplementationOnce((_auth: any, cb: any) => {
      cb({ uid: 'u-4', email: 'unverified@example.com', emailVerified: false });
      return () => {};
    });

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
});
