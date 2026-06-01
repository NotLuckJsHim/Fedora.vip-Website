export type AuthUser = {
  id: string;
  email: string | null;
  displayName: string;
  avatarUrl: string | null;
  provider: 'email' | 'discord';
};

export type UserProfile = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  updated_at: string | null;
};

export type DashboardOrderItem = {
  name: string;
  quantity: number;
  variantName?: string;
  unitPrice?: number;
  lineTotal?: number;
};

export type DashboardOrder = {
  id: string;
  status: string;
  createdAt: string;
  total: number;
  currency: string;
  gateway?: string;
  items: DashboardOrderItem[];
  licenseKeys: string[];
};
