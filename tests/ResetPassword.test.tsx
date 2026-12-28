// @vitest-environment jsdom
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ResetPassword from '../src/pages/ResetPassword';
import * as supabaseLib from '../src/lib/supabase';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<any>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../src/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      exchangeCodeForSession: vi.fn(),
      updateUser: vi.fn(),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
    },
  },
}));

vi.mock('motion/react', () => ({
  motion: {
    div: React.forwardRef(({ children, ...props }: any, ref) => <div ref={ref} {...props}>{children}</div>),
  },
}));

vi.mock('lucide-react', () => ({
  Lock: () => <span>Lock</span>,
  ArrowRight: () => <span>ArrowRight</span>,
  ArrowLeft: () => <span>ArrowLeft</span>,
  CheckCircle2: () => <span>CheckCircle2</span>,
  AlertCircle: () => <span>AlertCircle</span>,
  RefreshCw: () => <span>RefreshCw</span>,
}));

vi.mock('../src/components/Logo', () => ({
  default: () => <div>Logo</div>,
}));

describe('ResetPassword Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(supabaseLib.supabase.auth.getSession).mockResolvedValue({ data: { session: null } } as any);
  });

  afterEach(() => {
    cleanup();
  });

  it('should show error if recovery session and code param are missing', async () => {
    render(
      <MemoryRouter initialEntries={['/reset-password']}>
        <ResetPassword />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Link Verification Failed')).toBeDefined();
      expect(screen.getByText(/Missing or expired password reset link/i)).toBeDefined();
    });
  });

  it('should show error if exchangeCodeForSession fails', async () => {
    vi.mocked(supabaseLib.supabase.auth.exchangeCodeForSession).mockResolvedValueOnce({
      data: { session: null },
      error: { message: 'Invalid or expired recovery code.' },
    } as any);

    render(
      <MemoryRouter initialEntries={['/reset-password?code=badCode']}>
        <ResetPassword />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Link Verification Failed')).toBeDefined();
      expect(screen.getByText('Invalid or expired recovery code.')).toBeDefined();
    });
  });

  it('should render form with user email on successful code exchange', async () => {
    vi.mocked(supabaseLib.supabase.auth.exchangeCodeForSession).mockResolvedValueOnce({
      data: { session: { user: { email: 'student@example.com' } } },
      error: null,
    } as any);

    render(
      <MemoryRouter initialEntries={['/reset-password?code=goodCode']}>
        <ResetPassword />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Choose new password')).toBeDefined();
      expect(screen.getByText('student@example.com')).toBeDefined();
    });

    expect(screen.getAllByPlaceholderText('••••••••')).toHaveLength(2);
  });

  it('should show error if passwords do not match or are too short', async () => {
    vi.mocked(supabaseLib.supabase.auth.getSession).mockResolvedValueOnce({
      data: { session: { user: { email: 'student@example.com' } } },
    } as any);

    render(
      <MemoryRouter initialEntries={['/reset-password']}>
        <ResetPassword />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Choose new password')).toBeDefined();
    });

    const passwordInputs = screen.getAllByPlaceholderText('••••••••');
    const submitBtn = screen.getByRole('button', { name: /Reset Password/i });

    fireEvent.change(passwordInputs[0], { target: { value: '123' } });
    fireEvent.change(passwordInputs[1], { target: { value: '123' } });
    fireEvent.click(submitBtn);

    expect(screen.getByText('Password must be at least 8 characters long.')).toBeDefined();

    fireEvent.change(passwordInputs[0], { target: { value: 'newpassword123' } });
    fireEvent.change(passwordInputs[1], { target: { value: 'differentpassword' } });
    fireEvent.click(submitBtn);

    expect(screen.getByText('Passwords do not match.')).toBeDefined();
  });

  it('should submit successfully via supabase.auth.updateUser, show success screen, and auto-redirect', async () => {
    vi.mocked(supabaseLib.supabase.auth.getSession).mockResolvedValueOnce({
      data: { session: { user: { email: 'student@example.com' } } },
    } as any);
    vi.mocked(supabaseLib.supabase.auth.updateUser).mockResolvedValueOnce({
      data: { user: { email: 'student@example.com' } },
      error: null,
    } as any);

    render(
      <MemoryRouter initialEntries={['/reset-password']}>
        <ResetPassword />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Choose new password')).toBeDefined();
    });

    const passwordInputs = screen.getAllByPlaceholderText('••••••••');
    const submitBtn = screen.getByRole('button', { name: /Reset Password/i });

    vi.useFakeTimers();

    fireEvent.change(passwordInputs[0], { target: { value: 'validPassword123!' } });
    fireEvent.change(passwordInputs[1], { target: { value: 'validPassword123!' } });
    fireEvent.click(submitBtn);

    await vi.runAllTimersAsync();

    expect(supabaseLib.supabase.auth.updateUser).toHaveBeenCalledWith({
      password: 'validPassword123!',
    });
    expect(screen.getByText('Password Updated!')).toBeDefined();
    expect(screen.getByText(/Your password has been reset successfully/i)).toBeDefined();
    expect(mockNavigate).toHaveBeenCalledWith('/auth');

    vi.useRealTimers();
  });
});
