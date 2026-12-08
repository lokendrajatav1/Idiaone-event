import {
  AdminDashboardData,
  AdminUserSummary,
  AgeGroup,
  AwardCategory,
  GuardianInfo,
  Nomination,
  NominationQuota,
  NominationStatus,
  NominationType,
  PaginationMeta,
  User,
} from '../types';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || '/api';

export const TOKEN_STORAGE_KEY = 'ocai_awards_token';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly errors?: Array<{ field: string; message: string }>;

  constructor(
    status: number,
    code: string,
    message: string,
    errors?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  code?: string;
  data: T;
  meta?: PaginationMeta;
  errors?: Array<{ field: string; message: string }>;
}

function toQueryString(params: Record<string, string | number | boolean | undefined>): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== '') {
      qs.set(key, String(val));
    }
  });
  const encoded = qs.toString();
  return encoded ? `?${encoded}` : '';
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiEnvelope<T>> {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const body = (await response.json().catch(() => ({}))) as ApiEnvelope<T>;
  if (response.status === 401 && !path.startsWith('/auth/login')) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
  if (!response.ok || body.success === false) {
    throw new ApiClientError(
      response.status,
      body.code || 'REQUEST_FAILED',
      body.message || 'Request failed. Please try again.',
      body.errors
    );
  }

  return body;
}

export const authApi = {
  register: (payload: {
    fullName: string;
    email: string;
    mobile: string;
    password: string;
  }) =>
    request<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ user: User; token: string; quota: NominationQuota }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    request<{ loggedOut: boolean }>('/auth/logout', {
      method: 'POST',
    }),

  me: () => request<{ user: User; quota: NominationQuota }>('/auth/me'),
};

export const awardsApi = {
  listPublic: (params: {
    page?: number;
    limit?: number;
    search?: string;
    track?: string;
  } = {}) =>
    request<{ awards: AwardCategory[]; tracks: string[] }>(
      `/awards${toQueryString(params)}`
    ),
};

export const nominationsApi = {
  submit: (payload: {
    nominationType: NominationType;
    nomineeName: string;
    awardCategory: string;
    ageGroup: AgeGroup;
    mobile: string;
    email: string;
    socialProfileUrl: string;
    biography: string;
    guardian?: GuardianInfo;
  }) =>
    request<{ nomination: Nomination; quota: NominationQuota }>('/nominations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listMine: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: NominationStatus | '';
  } = {}) =>
    request<{ nominations: Nomination[]; quota: NominationQuota }>(
      `/nominations/me${toQueryString(params)}`
    ),
};

export const adminApi = {
  getDashboard: () => request<AdminDashboardData>('/admin/dashboard'),

  listNominations: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: NominationStatus | '';
    awardCategory?: string;
    ageGroup?: AgeGroup | '';
  } = {}) =>
    request<{ nominations: Nomination[] }>(
      `/admin/nominations${toQueryString(params)}`
    ),

  updateNominationStatus: (
    id: string,
    payload: { status: 'Accepted' | 'Rejected'; adminRemarks: string }
  ) =>
    request<{ nomination: Nomination }>(`/admin/nominations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  listAwards: (params: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: 'true' | 'false' | '';
    track?: string;
  } = {}) =>
    request<{ awards: AwardCategory[]; tracks: string[] }>(
      `/admin/awards${toQueryString(params)}`
    ),

  createAward: (payload: {
    title: string;
    track: string;
    description: string;
    eligibilityCriteria: string;
    isActive: boolean;
  }) =>
    request<{ award: AwardCategory }>('/admin/awards', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAward: (
    id: string,
    payload: Partial<{
      title: string;
      track: string;
      description: string;
      eligibilityCriteria: string;
      isActive: boolean;
    }>
  ) =>
    request<{ award: AwardCategory }>(`/admin/awards/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  listUsers: (params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
  } = {}) =>
    request<{ users: AdminUserSummary[] }>(
      `/admin/users${toQueryString(params)}`
    ),

  getUserDetail: (id: string) =>
    request<{
      user: User;
      quota: NominationQuota;
      nominations: Nomination[];
    }>(`/admin/users/${id}`),
};
