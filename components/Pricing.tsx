
import React, { useState, useEffect } from 'react';
import { PricingPlan, PaymentMethod, PaymentConfig } from '../types';
import { storageService } from '../services/storageService';
import { Button } from './Button';
import { Input } from './Input';

interface PricingProps {
  plans: PricingPlan[];
  onSelectPlan: (planId: string) => void;
  isTrialEligible?: boolean;
}

export const Pricing: React.FC<PricingProps> = ({ plans, onSelectPlan, isTrialEligible = false }) => {
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [paymentConfigs, setPaymentConfigs] = useState<PaymentConfig[]>([]);
  const [activePaymentMethod, setActivePaymentMethod] = useState<string | null>(null);
  const [activeConfig, setActiveConfig] = useState<PaymentConfig | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Payment Form States
  const [mpesaPhone, setMpesaPhone] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [genericInput, setGenericInput] = useState('');

  useEffect(() => {
    // Load configured payments
    const configs = storageService.getPaymentConfigs();
    const enabledConfigs = configs.filter(c => c.enabled);
    setPaymentConfigs(enabledConfigs);
    
    // Set default active method if available
    if (enabledConfigs.length > 0) {
      setActivePaymentMethod(enabledConfigs[0].provider);
      setActiveConfig(enabledConfigs[0]);
    }
  }, []);

  const handleMethodChange = (provider: string) => {
    setActivePaymentMethod(provider);
    const config = paymentConfigs.find(c => c.provider === provider);
    setActiveConfig(config || null);
  };

  const handleInitiateCheckout = (plan: PricingPlan) => {
    setSelectedPlan(plan);
    setError('');
    setLoading(false);
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simulate API calls based on provider
    try {
      if (!activePaymentMethod) throw new Error("No payment method selected.");

      const isSandbox = activeConfig?.mode === 'SANDBOX';

      if (activePaymentMethod === PaymentMethod.MPESA) {
        if (mpesaPhone.length < 10) throw new Error("Please enter a valid M-Pesa phone number.");
        await simulateMpesaPush(isSandbox);
      } else if (activePaymentMethod === PaymentMethod.STRIPE) {
        if (!cardNumber || !cardCvc) throw new Error("Please check your card details.");
        await simulateStripeCharge(isSandbox);
      } else if (activePaymentMethod === PaymentMethod.PESAPAL) {
        await simulatePesapalRedirect(isSandbox);
      } else {
        // Generic / Custom Provider simulation
        await simulateGenericPayment(isSandbox, activePaymentMethod);
      }

      // Success
      if (selectedPlan) {
        onSelectPlan(selectedPlan.id);
      }
    } catch (err: any) {
      setError(err.message || "Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const simulateMpesaPush = (isSandbox: boolean) => new Promise<void>((resolve) => {
    console.log(`Processing M-Pesa in ${isSandbox ? 'SANDBOX' : 'PRODUCTION'}`);
    setTimeout(resolve, 3000);
  });

  const simulateStripeCharge = (isSandbox: boolean) => new Promise<void>((resolve) => {
    console.log(`Processing Stripe in ${isSandbox ? 'SANDBOX' : 'PRODUCTION'}`);
    setTimeout(resolve, 2000);
  });

  const simulatePesapalRedirect = (isSandbox: boolean) => new Promise<void>((resolve) => {
    console.log(`Processing Pesapal in ${isSandbox ? 'SANDBOX' : 'PRODUCTION'}`);
    setTimeout(resolve, 2500);
  });

  const simulateGenericPayment = (isSandbox: boolean, provider: string) => new Promise<void>((resolve) => {
    console.log(`Processing ${provider} in ${isSandbox ? 'SANDBOX' : 'PRODUCTION'}`);
    setTimeout(resolve, 2000);
  });

  // Render Payment Modal
  if (selectedPlan) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm">
        <div className="bg-slate-900 w-full max-w-lg rounded-3xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="p-6 border-b border-slate-800 bg-slate-800/50 flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold text-white">Secure Checkout</h3>
              <p className="text-sm text-slate-400">
                {isTrialEligible ? 'Start 3-Day Free Trial' : 'Complete Subscription'}
              </p>
            </div>
            <button 
              onClick={() => setSelectedPlan(null)}
              className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Plan Summary */}
          <div className="p-6 bg-indigo-900/10 border-b border-slate-800 relative overflow-hidden">
            {activeConfig?.mode === 'SANDBOX' && (
               <div className="absolute top-2 right-2 px-2 py-0.5 bg-yellow-900/50 border border-yellow-700 text-yellow-500 text-[10px] rounded uppercase font-bold tracking-wider">
                 Sandbox Mode
               </div>
            )}
            <div className="flex justify-between items-center mb-2">
              <span className="text-slate-300 font-medium">{selectedPlan.name} Plan</span>
              <span className="text-xl font-bold text-white">{selectedPlan.price}</span>
            </div>
            <p className="text-xs text-slate-500">
              {isTrialEligible 
                ? "You will not be charged today. Cancel anytime within 3 days." 
                : "Billed immediately. Recurring subscription."}
            </p>
          </div>

          {/* Payment Method Tabs */}
          <div className="flex p-2 gap-2 bg-slate-900 border-b border-slate-800 overflow-x-auto no-scrollbar">
            {paymentConfigs.length === 0 && (
              <p className="w-full text-center text-red-400 py-2 text-sm">No payment methods configured.</p>
            )}
            {paymentConfigs.map((config) => (
              <button
                key={config.provider}
                onClick={() => handleMethodChange(config.provider)}
                className={`flex-1 min-w-[80px] py-3 px-2 rounded-xl text-sm font-medium transition-all flex flex-col items-center gap-1 ${
                  activePaymentMethod === config.provider 
                    ? (config.provider === PaymentMethod.MPESA ? 'bg-green-600 text-white shadow-lg' : 
                       config.provider === PaymentMethod.PESAPAL ? 'bg-blue-500 text-white shadow-lg' :
                       config.provider === PaymentMethod.STRIPE ? 'bg-indigo-600 text-white shadow-lg' :
                       'bg-slate-600 text-white shadow-lg')
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <span className="text-lg">
                   {config.provider === PaymentMethod.STRIPE && '💳'}
                   {config.provider === PaymentMethod.MPESA && '📱'}
                   {config.provider === PaymentMethod.PESAPAL && '🌐'}
                   {![PaymentMethod.STRIPE, PaymentMethod.MPESA, PaymentMethod.PESAPAL].includes(config.provider as any) && '🏦'}
                </span>
                <span className="text-xs whitespace-nowrap">
                  {config.provider === PaymentMethod.STRIPE ? 'Card' : config.provider}
                </span>
              </button>
            ))}
          </div>

          {/* Form Content */}
          <div className="p-6 overflow-y-auto">
            {paymentConfigs.length > 0 ? (
            <form onSubmit={handlePayment} className="space-y-6">
              
              {activePaymentMethod === PaymentMethod.STRIPE && (
                <div className="space-y-4 animate-fadeIn">
                  <Input 
                    label="Name on Card" 
                    placeholder="John Doe" 
                    value={cardName}
                    onChange={e => setCardName(e.target.value)}
                    required 
                  />
                  <Input 
                    label="Card Number" 
                    placeholder="0000 0000 0000 0000" 
                    value={cardNumber}
                    onChange={e => setCardNumber(e.target.value)}
                    required 
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input 
                      label="Expiry Date" 
                      placeholder="MM/YY" 
                      value={cardExpiry}
                      onChange={e => setCardExpiry(e.target.value)}
                      required 
                    />
                    <Input 
                      label="CVC" 
                      placeholder="123" 
                      value={cardCvc}
                      onChange={e => setCardCvc(e.target.value)}
                      required 
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-2">
                    <span>🔒 Powered by Stripe</span>
                  </div>
                </div>
              )}

              {activePaymentMethod === PaymentMethod.MPESA && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="bg-green-900/20 border border-green-900/50 p-4 rounded-xl mb-4">
                    <p className="text-sm text-green-200">
                      An STK Push will be sent to your phone. Please enter your PIN to authorize the transaction.
                    </p>
                  </div>
                  <Input 
                    label="M-Pesa Phone Number" 
                    placeholder="07XX XXX XXX" 
                    type="tel"
                    value={mpesaPhone}
                    onChange={e => setMpesaPhone(e.target.value)}
                    required 
                  />
                  <div className="flex justify-center my-4">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/M-PESA_LOGO-01.svg/1200px-M-PESA_LOGO-01.svg.png" alt="M-Pesa" className="h-12 opacity-80" />
                  </div>
                </div>
              )}

              {activePaymentMethod === PaymentMethod.PESAPAL && (
                <div className="space-y-4 animate-fadeIn text-center py-4">
                   <div className="bg-blue-900/20 border border-blue-900/50 p-4 rounded-xl mb-6">
                    <p className="text-sm text-blue-200">
                      You will be redirected to the secure Pesapal gateway to complete your payment.
                    </p>
                  </div>
                  <div className="text-6xl mb-4">🔗</div>
                  <p className="text-slate-400 text-sm">Supports Visa, Mastercard, Airtel Money, and more.</p>
                </div>
              )}

              {/* Generic Form for Custom Providers */}
              {![PaymentMethod.STRIPE, PaymentMethod.MPESA, PaymentMethod.PESAPAL].includes(activePaymentMethod as any) && (
                 <div className="space-y-4 animate-fadeIn">
                   <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                     <p className="text-sm text-slate-300 mb-2">
                       Enter your account details for <strong>{activePaymentMethod}</strong>.
                     </p>
                     <Input 
                       label="Account / ID"
                       placeholder="Enter account identifier"
                       value={genericInput}
                       onChange={e => setGenericInput(e.target.value)}
                       required
                     />
                   </div>
                 </div>
              )}

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                  {error}
                </div>
              )}

              <Button 
                type="submit" 
                fullWidth 
                variant={activePaymentMethod === PaymentMethod.MPESA ? 'secondary' : 'primary'}
                isLoading={loading}
              >
                {loading 
                  ? 'Processing...' 
                  : (isTrialEligible ? `Start Free Trial with ${activePaymentMethod}` : `Pay ${selectedPlan.price}`)}
              </Button>
            </form>
            ) : (
               <div className="text-center py-10">
                 <p className="text-slate-500">Checkout is currently unavailable.</p>
               </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Plan Selection View
  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Choose Your Access Level</h2>
        <p className="text-slate-400 max-w-xl mx-auto">
          {isTrialEligible 
            ? "Your 3-Day Free Trial is ready. Select a plan to continue after the trial." 
            : "Unlock the full potential of TrendStream. Select a plan that fits your needs."}
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div 
            key={plan.id}
            className={`
              relative flex flex-col p-6 rounded-3xl border 
              ${plan.recommended 
                ? 'bg-slate-800/80 border-indigo-500 shadow-xl shadow-indigo-500/10 scale-105 z-10' 
                : 'bg-slate-900/50 border-slate-800 hover:bg-slate-800/80'
              }
              transition-all duration-300
            `}
          >
            {plan.recommended && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Most Popular
              </div>
            )}

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-slate-200">{plan.name}</h3>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-white">{plan.price.split('/')[0]}</span>
                <span className="text-slate-500 text-sm">{plan.price.includes('/') ? '/' + plan.price.split('/')[1] : ''}</span>
              </div>
            </div>

            <ul className="flex-1 space-y-4 mb-8">
              {plan.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-300">
                  <span className="text-emerald-400 text-lg mt-[-2px]">✓</span>
                  {feature}
                </li>
              ))}
            </ul>

            <Button 
              onClick={() => handleInitiateCheckout(plan)}
              variant={plan.recommended ? 'primary' : 'outline'}
              fullWidth
            >
              {isTrialEligible ? 'Start 3-Day Free Trial' : 'Subscribe Now'}
            </Button>
          </div>
        ))}
      </div>
      
      <div className="flex justify-center gap-6 mt-10 opacity-50 grayscale transition-all hover:grayscale-0 flex-wrap">
         {paymentConfigs.filter(c => c.enabled).map(c => (
            <span key={c.provider} className={`flex items-center gap-2 text-xs font-semibold ${
              c.provider === PaymentMethod.STRIPE ? 'text-slate-400' :
              c.provider === PaymentMethod.MPESA ? 'text-green-400' : 
              c.provider === PaymentMethod.PESAPAL ? 'text-blue-400' : 'text-slate-300'
            }`}>
              <span className="text-xl">
                 {c.provider === PaymentMethod.STRIPE && '💳'}
                 {c.provider === PaymentMethod.MPESA && '📱'}
                 {c.provider === PaymentMethod.PESAPAL && '🌐'}
                 {![PaymentMethod.STRIPE, PaymentMethod.MPESA, PaymentMethod.PESAPAL].includes(c.provider as any) && '🏦'}
              </span>
              {c.provider}
            </span>
         ))}
      </div>
    </div>
  );
};
