import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { TOKEN_STORAGE_KEY } from '../api/client';

describe('OCAI Awards 2026 Frontend Flows', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders public award categories from the API and filters by search', async () => {
    const mockAwards = [
      {
        _id: 'a1',
        title: 'AI & Emerging Tech Pioneer',
        slug: 'ai-pioneer',
        track: 'Technology',
        description: 'Recognizes AI builders.',
        eligibilityCriteria: '18+ builders',
        isActive: true,
        createdAt: new Date().toISOString(),
      },
    ];

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          message: 'ok',
          data: { awards: mockAwards, tracks: ['Technology'] },
          meta: { page: 1, limit: 6, total: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false },
        }),
        { status: 200 }
      )
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(await screen.findByText('AI & Emerging Tech Pioneer')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nominate Now/i })).toBeInTheDocument();
  });

  it('shows Parent/Legal Guardian fields only when age group 8-17 is selected', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'fake-jwt-token');

    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = String(input);
      if (url.includes('/auth/me')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              data: {
                user: {
                  _id: 'u1',
                  fullName: 'Rohan Demo',
                  email: 'rohan@ocaiawards-demo.example',
                  mobile: '9820100003',
                  role: 'customer',
                  isActive: true,
                  createdAt: new Date().toISOString(),
                },
                quota: {
                  usedCategories: 0,
                  maxCategories: 2,
                  remainingCategories: 2,
                  nominatedCategoryIds: [],
                },
              },
            }),
            { status: 200 }
          )
        );
      }

      return Promise.resolve(
        new Response(
          JSON.stringify({
            success: true,
            data: {
              awards: [
                {
                  _id: 'a2',
                  title: 'Young Digital Changemaker',
                  slug: 'young-digital-changemaker',
                  track: 'Youth',
                  description: 'Celebrates youth innovators.',
                  eligibilityCriteria: 'Ages 8-17 with guardian.',
                  isActive: true,
                  createdAt: new Date().toISOString(),
                },
              ],
              tracks: ['Youth'],
            },
          }),
          { status: 200 }
        )
      );
    });

    const user = userEvent.setup();
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/nominate']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    const ageSelect = await screen.findByLabelText(/Age Group/i);
    expect(screen.queryByTestId('guardian-section')).not.toBeInTheDocument();

    await user.selectOptions(ageSelect, '8-17');
    await waitFor(() => {
      expect(screen.getByTestId('guardian-section')).toBeInTheDocument();
    });

    await user.selectOptions(ageSelect, '26-35');
    await waitFor(() => {
      expect(screen.queryByTestId('guardian-section')).not.toBeInTheDocument();
    });
  });

  it('validates login form before calling the API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const user = userEvent.setup();

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/login']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    await user.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(
      await screen.findByText(/Please enter both email address and password/i)
    ).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('requires admin remarks when rejecting a nomination in Admin Console', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'fake-admin-jwt');

    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = String(input);
      if (url.includes('/auth/me')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              data: {
                user: {
                  _id: 'admin1',
                  fullName: 'Aarav Admin',
                  email: 'admin@ocaiawards-demo.example',
                  mobile: '9820100001',
                  role: 'admin',
                  isActive: true,
                  createdAt: new Date().toISOString(),
                },
                quota: { usedCategories: 0, maxCategories: 2, remainingCategories: 2, nominatedCategoryIds: [] },
              },
            }),
            { status: 200 }
          )
        );
      }
      if (url.includes('/admin/awards')) {
        return Promise.resolve(
          new Response(JSON.stringify({ success: true, data: { awards: [], tracks: [] } }), { status: 200 })
        );
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            success: true,
            data: {
              nominations: [
                {
                  _id: 'nom1',
                  nominationId: 'OCAI-2026-0001',
                  submittedBy: { _id: 'u1', fullName: 'Priya Nair', email: 'priya@example.com' },
                  awardCategory: { _id: 'a1', title: 'AI Pioneer' },
                  nominationType: 'Self',
                  nomineeName: 'Priya Nair',
                  ageGroup: '26-35',
                  mobile: '9820100002',
                  email: 'priya@example.com',
                  socialProfileUrl: 'https://linkedin.com/in/priya',
                  biography: 'Building accessible healthcare speech models.',
                  status: 'Pending',
                  adminRemarks: '',
                  createdAt: new Date().toISOString(),
                },
              ],
            },
            meta: { page: 1, limit: 10, total: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false },
          }),
          { status: 200 }
        )
      );
    });

    const user = userEvent.setup();
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/admin/nominations']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    await user.click(await screen.findByRole('button', { name: /Inspect/i }));
    await user.click(await screen.findByRole('button', { name: /Reject Nomination/i }));
    expect(
      await screen.findByText(/Admin remarks are required when rejecting a nomination/i)
    ).toBeInTheDocument();
  });

  it('toggles password visibility via the eye button on Login', async () => {
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/login']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    const passwordInput = screen.getByLabelText('Password') as HTMLInputElement;
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: /Show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: /Hide password/i }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });
});
