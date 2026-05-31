/**
 * VibeStock Structural Type Definitions
 */

export type AssetType = 'image' | 'video';
export type LicenseTier = 'free' | 'premium';
export type OrientationType = 'landscape' | 'portrait' | 'square';

export interface Asset {
  id: string;
  title: string;
  description: string;
  type: AssetType;
  url: string; // Direct preview link
  thumbnailUrl: string; // Compact thumbnail or poster
  category: string;
  license: LicenseTier;
  tags: string[];
  orientation: OrientationType;
  contributorId: string;
  downloads: number;
  views: number;
  createdAt: string;
  resolution: string;
  duration?: string; // Only for videos (e.g. "0:18")
  fileSize: string;
}

export interface Contributor {
  id: string;
  name: string;
  avatar: string;
  email: string;
  joinedAt: string;
  role: string;
}

export interface DeveloperApiKey {
  key: string;
  label: string;
  createdAt: string;
  callsCount: number;
}

export interface AnalyticsSummary {
  totalEarnings: number;
  totalDownloads: number;
  totalViews: number;
  months: {
    month: string;
    downloads: number;
    earnings: number;
    views: number;
  }[];
  recentActivity: {
    id: string;
    assetId: string;
    assetTitle: string;
    type: 'download' | 'view' | 'subscription';
    license: LicenseTier;
    amount: number;
    timestamp: string;
    location: string;
  }[];
  topPerformingAssets: {
    assetId: string;
    title: string;
    type: AssetType;
    downloads: number;
    earnings: number;
    views: number;
    thumbnailUrl: string;
  }[];
}

export interface UserSession {
  userId: string;
  name: string;
  email: string;
  subscription: {
    tier: LicenseTier;
    status: 'active' | 'none';
    expiresAt?: string;
  };
  apiKeys: DeveloperApiKey[];
  pexelsKeyConfigured?: boolean;
}
