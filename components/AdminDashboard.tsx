
import React, { useState, useEffect } from 'react';
import { User, PricingPlan, PaymentConfig, PaymentMethod } from '../types';
import { storageService } from '../services/storageService';
import { Button } from './Button';
import { Input } from './Input';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'subscribers' | 'plans' | 'trials' | 'payments'>('subscribers');
  const [subscribers, setSubscribers] = useState<User[]>([]);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [usedEmails, setUsedEmails] = useState<string[]>([]);
  const [paymentConfigs, setPaymentConfigs] = useState<PaymentConfig[]>([]);
  
  // New Plan Form State
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanPrice, setNewPlanPrice] = useState('');
  const [newPlanFeatures, setNewPlanFeatures] = useState('');

  // Editing Payment State
  const [editingPayment, setEditingPayment] = useState<PaymentConfig | null>(null);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setSubscribers(storageService.getSubscribers());
    setPlans(storageService.getPlans());
    setPaymentConfigs(storageService.getPaymentConfigs());
    // @ts-ignore - Accessing private method via workaround for demo visualization or public getter
    setUsedEmails(JSON.parse(localStorage.getItem('trendstream_used_emails') || '[]'));
  };

  const handleRemoveSubscriber = (email: string) => {
    if (confirm(`Are you sure you want to remove subscriber ${email}?`)) {
      storageService.removeSubscriber(email);
      refreshData();
    }
  };

  const handleRemovePlan = (id: string) => {
    if (confirm('Delete this plan?')) {
      storageService.removePlan(id);
      refreshData();
    }
  };

  const handleAddPlan = (e: React.FormEvent) => {
    e.preventDefault();
    const plan: PricingPlan = {
      id: `plan_${Date.now()}`,
      name: newPlanName,
      price: newPlanPrice,
      features: newPlanFeatures.split(',').map(f => f.trim())
    };
    storageService.addPlan(plan);
    setNewPlanName('');
    setNewPlanPrice('');
    setNewPlanFeatures('');
    refreshData();
  };

  const handleSavePaymentConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPayment) {
      storageService.updatePaymentConfig(editingPayment);
      setEditingPayment(null);
      refreshData();
    }
  };

  const togglePaymentMode = (config: PaymentConfig) => {
    const newConfig = { ...config, mode: config.mode === 'SANDBOX' ? 'PRODUCTION' : 'SANDBOX' } as PaymentConfig;
    storageService.updatePaymentConfig(newConfig);
    refreshData();
  };

  const togglePaymentEnabled = (config: PaymentConfig) => {
    const newConfig = { ...config, enabled: !config.enabled };
    storageService.updatePaymentConfig(newConfig);
    refreshData();
  };

  const handleConnectNewProvider = () => {
    const providerName = prompt("Enter the name of the new payment provider (e.g., PayPal, Crypto):");
    if (providerName) {
      const newConfig: PaymentConfig = {
        provider: providerName,
        enabled: true,
        mode: 'SANDBOX',
        apiKey: '',
        secretKey: ''
      };
      storageService.updatePaymentConfig(newConfig);
      refreshData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-slate-700 pb-1 overflow-x-auto no-scrollbar">
        {['subscribers', 'plans', 'payments', 'trials'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors capitalize ${
              activeTab === tab ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        {activeTab === 'subscribers' && (
          <div>
            <h3 className="text-xl font-bold mb-4">Current Subscribers</h3>
            {subscribers.length === 0 ? (
              <p className="text-slate-500">No active subscribers found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-400">
                  <thead className="text-xs uppercase bg-slate-800 text-slate-200">
                    <tr>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Plan</th>
                      <th className="px-4 py-3">Joined</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subscribers.map((sub) => (
                      <tr key={sub.email} className="border-b border-slate-800">
                        <td className="px-4 py-3 font-medium text-white">{sub.email}</td>
                        <td className="px-4 py-3">
                          <span className="bg-indigo-900/50 text-indigo-300 px-2 py-1 rounded text-xs">
                            {sub.subscriptionPlan || 'Trial'}
                          </span>
                        </td>
                        <td className="px-4 py-3">{new Date(sub.joinDate).toLocaleDateString()}</td>
                        <td className="px-4 py-3">
                          <button 
                            onClick={() => handleRemoveSubscriber(sub.email)}
                            className="text-red-400 hover:text-red-300"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'plans' && (
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-xl font-bold">Active Plans</h3>
              {plans.map(plan => (
                <div key={plan.id} className="flex items-center justify-between p-4 bg-slate-800 rounded-lg border border-slate-700">
                  <div>
                    <h4 className="font-bold text-white">{plan.name}</h4>
                    <p className="text-sm text-indigo-400">{plan.price}</p>
                    <p className="text-xs text-slate-500 mt-1">{plan.features.length} features</p>
                  </div>
                  <button 
                    onClick={() => handleRemovePlan(plan.id)}
                    className="text-red-400 hover:bg-red-400/10 p-2 rounded"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 h-fit">
              <h3 className="text-lg font-bold mb-4">Add New Plan</h3>
              <form onSubmit={handleAddPlan} className="space-y-4">
                <Input 
                  label="Plan Name" 
                  placeholder="e.g. Enterprise"
                  value={newPlanName}
                  onChange={e => setNewPlanName(e.target.value)}
                  required
                />
                <Input 
                  label="Price" 
                  placeholder="e.g. $29.99/mo"
                  value={newPlanPrice}
                  onChange={e => setNewPlanPrice(e.target.value)}
                  required
                />
                <Input 
                  label="Features (comma separated)" 
                  placeholder="Feature 1, Feature 2..."
                  value={newPlanFeatures}
                  onChange={e => setNewPlanFeatures(e.target.value)}
                  required
                />
                <Button type="submit" fullWidth>Add Plan</Button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="space-y-6">
             <div className="flex justify-between items-center">
               <h3 className="text-xl font-bold">Payment Integrations</h3>
               <button 
                 onClick={handleConnectNewProvider}
                 className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center gap-1 border border-indigo-500/30 px-3 py-1 rounded-lg hover:bg-indigo-500/10 transition-colors"
               >
                 <span>+</span> Connect New Provider
               </button>
             </div>
             
             <div className="grid md:grid-cols-2 gap-6">
                {paymentConfigs.map((config) => (
                  <div key={config.provider} className={`p-5 rounded-xl border transition-all ${config.enabled ? 'bg-slate-800 border-indigo-500/50 shadow-lg shadow-indigo-900/10' : 'bg-slate-800/50 border-slate-700 opacity-75'}`}>
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                         <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl ${config.enabled ? 'bg-indigo-500/20' : 'bg-slate-700'}`}>
                           {config.provider === PaymentMethod.STRIPE && '💳'}
                           {config.provider === PaymentMethod.MPESA && '📱'}
                           {config.provider === PaymentMethod.PESAPAL && '🌐'}
                           {![PaymentMethod.STRIPE, PaymentMethod.MPESA, PaymentMethod.PESAPAL].includes(config.provider as any) && '🏦'}
                         </div>
                         <div>
                           <h4 className="font-bold text-white">{config.provider}</h4>
                           <div className="flex items-center gap-2 mt-1">
                             <div className={`w-2 h-2 rounded-full ${config.enabled ? 'bg-emerald-500' : 'bg-slate-500'}`}></div>
                             <span className="text-xs text-slate-400">{config.enabled ? 'Active' : 'Disabled'}</span>
                           </div>
                         </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                           onClick={() => togglePaymentEnabled(config)}
                           className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config.enabled ? 'bg-emerald-500' : 'bg-slate-600'}`}
                        >
                          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${config.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-slate-700/50">
                      <div className="flex items-center justify-between">
                         <span className="text-sm text-slate-400">Environment</span>
                         <button 
                           onClick={() => togglePaymentMode(config)}
                           className={`text-xs px-2 py-1 rounded border ${
                             config.mode === 'PRODUCTION' 
                             ? 'bg-red-900/20 text-red-400 border-red-900' 
                             : 'bg-yellow-900/20 text-yellow-400 border-yellow-900'
                           }`}
                         >
                           {config.mode === 'PRODUCTION' ? '🚀 PRODUCTION' : '🚧 SANDBOX'}
                         </button>
                      </div>

                      {editingPayment?.provider === config.provider ? (
                         <form onSubmit={handleSavePaymentConfig} className="space-y-3 bg-slate-900/50 p-3 rounded-lg mt-2">
                           <Input 
                             label="Public Key / ID" 
                             value={editingPayment.apiKey || editingPayment.merchantId || ''}
                             onChange={e => setEditingPayment({...editingPayment, apiKey: e.target.value, merchantId: e.target.value})}
                             className="text-xs py-1"
                           />
                           <Input 
                             label="Secret Key" 
                             type="password"
                             value={editingPayment.secretKey || ''}
                             onChange={e => setEditingPayment({...editingPayment, secretKey: e.target.value})}
                             className="text-xs py-1"
                           />
                           <div className="flex gap-2 justify-end pt-2">
                             <button type="button" onClick={() => setEditingPayment(null)} className="text-xs text-slate-400 hover:text-white">Cancel</button>
                             <Button type="submit" className="text-xs px-3 py-1 h-auto">Save</Button>
                           </div>
                         </form>
                      ) : (
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xs text-slate-500 font-mono">
                            {config.apiKey ? `PK: ${config.apiKey.substring(0, 8)}...` : `ID: ${config.merchantId}`}
                          </span>
                          <button 
                            onClick={() => setEditingPayment(config)}
                            className="text-xs text-indigo-400 hover:text-indigo-300"
                          >
                            Edit Keys
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
             </div>
          </div>
        )}

        {activeTab === 'trials' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Past & Current Trial Users</h3>
              <span className="text-xs bg-red-900/30 text-red-400 border border-red-900 px-2 py-1 rounded">
                Cannot be edited (Anti-abuse)
              </span>
            </div>
            <p className="text-sm text-slate-400 mb-4">
              This list represents the secure file of emails that have already utilized the free trial.
            </p>
            <div className="bg-black/20 rounded-lg p-4 font-mono text-xs text-slate-400 max-h-96 overflow-y-auto">
              {usedEmails.length > 0 ? usedEmails.map((email, i) => (
                <div key={i} className="py-1 border-b border-slate-800/50 flex items-center gap-2">
                  <span className="text-slate-600">{i + 1}.</span>
                  {email}
                </div>
              )) : "No history recorded yet."}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
