import { PricingPlan, SubscriptionTier } from './types';

export const PLANS: PricingPlan[] = [
  {
    id: 'plan_basic',
    name: SubscriptionTier.BASIC,
    price: '$4.99/mo',
    features: ['Access to daily trends', '3 Categories', 'Standard Support'],
  },
  {
    id: 'plan_pro',
    name: SubscriptionTier.PRO,
    price: '$9.99/mo',
    features: ['Access to all history', 'All Categories', 'Ad-free experience', 'Priority Support'],
    recommended: true,
  },
  {
    id: 'plan_elite',
    name: SubscriptionTier.ELITE,
    price: '$19.99/mo',
    features: ['Real-time updates', 'Exclusive Analytics', 'API Access', '24/7 Concierge'],
  }
];

export const MOCK_PREVIEW_VIDEOS = [
  {
    id: 'prev_1',
    title: 'Top 10 AI Tools in 2024',
    platform: 'YouTube',
    thumbnailUrl: 'https://picsum.photos/400/225?random=1',
    videoUrl: 'https://www.youtube.com/results?search_query=Top+10+AI+Tools+in+2024',
    views: '1.2M',
    category: 'Tech',
    description: 'The definitive list of AI tools you need.',
    date: new Date().toISOString()
  },
  {
    id: 'prev_2',
    title: 'Insane Parkour Run POV',
    platform: 'TikTok',
    thumbnailUrl: 'https://picsum.photos/400/225?random=2',
    videoUrl: 'https://www.tiktok.com/tag/parkour',
    views: '850K',
    category: 'Sports',
    description: 'Rooftop jumping in Paris.',
    date: new Date().toISOString()
  }
];