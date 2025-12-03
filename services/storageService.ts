
import { PricingPlan, User, SubscriptionTier, PaymentConfig, PaymentMethod } from '../types';
import { PLANS as DEFAULT_PLANS } from '../constants';

// Keys for LocalStorage
const STORAGE_KEYS = {
  USED_EMAILS: 'trendstream_used_emails', // The "File" that saves used emails
  SUBSCRIBERS: 'trendstream_subscribers',
  PLANS: 'trendstream_plans',
  PAYMENT_CONFIGS: 'trendstream_payment_configs'
};

const DEFAULT_PAYMENT_CONFIGS: PaymentConfig[] = [
  { provider: PaymentMethod.STRIPE, enabled: true, mode: 'SANDBOX', apiKey: 'pk_test_...', secretKey: 'sk_test_...' },
  { provider: PaymentMethod.MPESA, enabled: true, mode: 'SANDBOX', merchantId: '174379', secretKey: '...' },
  { provider: PaymentMethod.PESAPAL, enabled: true, mode: 'SANDBOX', merchantId: 'demo_merchant', secretKey: '...' }
];

class StorageService {
  // --- Trial & Abuse Prevention ---
  
  // Checks if an email has already used the free trial
  hasUsedTrial(email: string): boolean {
    const usedEmails = this.getUsedEmails();
    return usedEmails.includes(email.toLowerCase());
  }

  // Registers an email as having used the trial
  markTrialAsUsed(email: string): void {
    const usedEmails = this.getUsedEmails();
    if (!usedEmails.includes(email.toLowerCase())) {
      usedEmails.push(email.toLowerCase());
      localStorage.setItem(STORAGE_KEYS.USED_EMAILS, JSON.stringify(usedEmails));
    }
  }

  private getUsedEmails(): string[] {
    const data = localStorage.getItem(STORAGE_KEYS.USED_EMAILS);
    return data ? JSON.parse(data) : [];
  }

  // --- Subscriber Management ---

  getSubscribers(): User[] {
    const data = localStorage.getItem(STORAGE_KEYS.SUBSCRIBERS);
    return data ? JSON.parse(data) : [];
  }

  addSubscriber(user: User): void {
    const subscribers = this.getSubscribers();
    // Prevent duplicates
    if (!subscribers.find(s => s.email === user.email)) {
      subscribers.push(user);
      localStorage.setItem(STORAGE_KEYS.SUBSCRIBERS, JSON.stringify(subscribers));
    }
    // Also mark trial as used automatically when they become a subscriber
    this.markTrialAsUsed(user.email);
  }

  removeSubscriber(email: string): void {
    const subscribers = this.getSubscribers().filter(s => s.email !== email);
    localStorage.setItem(STORAGE_KEYS.SUBSCRIBERS, JSON.stringify(subscribers));
  }

  // --- Plan Management ---

  getPlans(): PricingPlan[] {
    const data = localStorage.getItem(STORAGE_KEYS.PLANS);
    if (!data) {
      // Initialize with default constants if empty
      localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(DEFAULT_PLANS));
      return DEFAULT_PLANS;
    }
    return JSON.parse(data);
  }

  addPlan(plan: PricingPlan): void {
    const plans = this.getPlans();
    plans.push(plan);
    localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(plans));
  }

  removePlan(planId: string): void {
    const plans = this.getPlans().filter(p => p.id !== planId);
    localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(plans));
  }

  // --- Payment Configuration ---

  getPaymentConfigs(): PaymentConfig[] {
    const data = localStorage.getItem(STORAGE_KEYS.PAYMENT_CONFIGS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.PAYMENT_CONFIGS, JSON.stringify(DEFAULT_PAYMENT_CONFIGS));
      return DEFAULT_PAYMENT_CONFIGS;
    }
    return JSON.parse(data);
  }

  updatePaymentConfig(config: PaymentConfig): void {
    let configs = this.getPaymentConfigs();
    const index = configs.findIndex(c => c.provider === config.provider);
    if (index >= 0) {
      configs[index] = config;
    } else {
      configs.push(config);
    }
    localStorage.setItem(STORAGE_KEYS.PAYMENT_CONFIGS, JSON.stringify(configs));
  }
}

export const storageService = new StorageService();
