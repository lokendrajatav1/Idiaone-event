export type UserRole = 'customer' | 'admin';
export type NominationType = 'Self' | 'Someone';
export type AgeGroup = '8-17' | '18-25' | '26-35' | '36-50' | '50+';
export type NominationStatus = 'Pending' | 'Accepted' | 'Rejected';

export interface User {
  _id: string;
  fullName: string;
  email: string;
  mobile: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface NominationQuota {
  usedCategories: number;
  maxCategories: number;
  remainingCategories: number;
  nominatedCategoryIds: string[];
}

export interface AwardCategory {
  _id: string;
  title: string;
  slug: string;
  track: string;
  description: string;
  eligibilityCriteria: string;
  isActive: boolean;
  nominationCount?: number;
  createdAt: string;
}

export interface GuardianInfo {
  fullName: string;
  relationship: string;
  mobile: string;
  email: string;
}

export interface Nomination {
  _id: string;
  nominationId: string;
  submittedBy: User | string;
  awardCategory: AwardCategory | string;
  nominationType: NominationType;
  nomineeName: string;
  ageGroup: AgeGroup;
  mobile: string;
  email: string;
  socialProfileUrl: string;
  biography: string;
  guardian?: GuardianInfo;
  status: NominationStatus;
  adminRemarks: string;
  reviewedBy?: Pick<User, '_id' | 'fullName' | 'email'> | null;
  reviewedAt?: string | null;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface AdminDashboardData {
  summary: {
    totalRegisteredUsers: number;
    totalAllUsers: number;
    totalNominations: number;
    pendingNominations: number;
    acceptedNominations: number;
    rejectedNominations: number;
    totalAwards: number;
    activeAwards: number;
  };
  recentNominations: Nomination[];
  categoryBreakdown: Array<{
    awardCategoryId: string;
    title: string;
    total: number;
    pending: number;
    accepted: number;
    rejected: number;
  }>;
}

export interface AdminUserSummary extends User {
  nominationCount: number;
  distinctCategoriesCount: number;
  pendingCount: number;
  acceptedCount: number;
  rejectedCount: number;
}
