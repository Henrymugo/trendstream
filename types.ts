
export enum ViewState {
  LANDING = 'LANDING',
  AUTH_LOGIN = 'AUTH_LOGIN',
  AUTH_SIGNUP = 'AUTH_SIGNUP',
  PRICING = 'PRICING',
  DASHBOARD = 'DASHBOARD',
  ADMIN_LOGIN = 'ADMIN_LOGIN',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD'
}

export enum Platform {
  YOUTUBE = 'YouTube',
  TIKTOK = 'TikTok',
  INSTAGRAM = 'Instagram',
  TWITTER = 'Twitter'
}

export interface VideoItem {
  id: string;
  title: string;
  platform: Platform;
  thumbnailUrl: string;
  videoUrl: string;
  views: string;
  category: string;
  description: string;
  date: string;
}

export interface User {
  id: string;
  email: string;
  hasSubscription: boolean;
  subscriptionPlan?: string; // 'basic', 'pro', etc.
  biometricsEnabled: boolean;
  joinDate: string;
  trialUsed: boolean;
}

export enum SubscriptionTier {
  BASIC = 'Basic',
  PRO = 'Pro',
  ELITE = 'Elite'
}

export enum PaymentMethod {
  STRIPE = 'Stripe',
  MPESA = 'MPESA',
  PESAPAL = 'Pesapal'
}

export type PaymentMode = 'SANDBOX' | 'PRODUCTION';

export interface PaymentConfig {
  provider: PaymentMethod | string;
  enabled: boolean;
  mode: PaymentMode;
  apiKey?: string;
  secretKey?: string;
  merchantId?: string; // For things like Pesapal/MPESA
}

export interface PricingPlan {
  id: string;
  name: string; // Changed from Enum to string to allow Admin custom names
  price: string;
  features: string[];
  recommended?: boolean;
}

export const CATEGORIES = [
  "Entertainment",
  "Educational",
  "Sports",
  "Health",
  "Construction",
  "Trading",
  "Business",
  "Tech",
  "Gaming"
];
