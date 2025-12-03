
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Auth } from './components/Auth';
import { Pricing } from './components/Pricing';
import { VideoCard } from './components/VideoCard';
import { Button } from './components/Button';
import { AdminDashboard } from './components/AdminDashboard';
import { ViewState, User, CATEGORIES, VideoItem } from './types';
import { MOCK_PREVIEW_VIDEOS } from './constants';
import { fetchTrendingVideos } from './services/geminiService';
import { storageService } from './services/storageService';

export default function App() {
  const [viewState, setViewState] = useState<ViewState>(ViewState.LANDING);
  const [user, setUser] = useState<User | null>(null);
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);
  const [dateFilter, setDateFilter] = useState<'today' | 'yesterday' | 'week' | 'custom'>('today');
  const [customDate, setCustomDate] = useState('');
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [signupEmail, setSignupEmail] = useState<string>(''); // Temp store during flow

  // Initial Data Load (Preview)
  useEffect(() => {
    if (viewState === ViewState.LANDING) {
      setVideos(MOCK_PREVIEW_VIDEOS);
    }
  }, [viewState]);

  // Fetch videos when category or date changes in Dashboard
  useEffect(() => {
    if (viewState === ViewState.DASHBOARD) {
      const loadDashboardData = async () => {
        setLoadingVideos(true);
        const dateString = dateFilter === 'custom' ? customDate : dateFilter;
        // Fetch videos using Gemini Service
        const fetchedVideos = await fetchTrendingVideos(selectedCategory, dateString);
        setVideos(fetchedVideos);
        setLoadingVideos(false);
      };
      
      loadDashboardData();
    }
  }, [viewState, selectedCategory, dateFilter, customDate]);

  const handleAuthSuccess = (email: string) => {
    // Check for Admin Login
    if (viewState === ViewState.ADMIN_LOGIN) {
      // Simple mock admin check
      if (email.toLowerCase().includes('admin')) {
        setUser({ 
          id: 'admin_1', 
          email, 
          hasSubscription: true, 
          biometricsEnabled: false, 
          joinDate: new Date().toISOString(),
          trialUsed: false
        });
        setViewState(ViewState.ADMIN_DASHBOARD);
      } else {
        alert("Invalid Admin Credentials");
      }
      return;
    }

    // Regular User Flow
    if (viewState === ViewState.AUTH_LOGIN) {
      // Simulate Login
      const subscribers = storageService.getSubscribers();
      const existingUser = subscribers.find(u => u.email === email);
      
      if (existingUser) {
        setUser(existingUser);
        setViewState(ViewState.DASHBOARD);
      } else {
        alert("User not found. Please sign up.");
        setViewState(ViewState.AUTH_SIGNUP);
      }
    } else if (viewState === ViewState.AUTH_SIGNUP) {
      // Store email and move to pricing
      setSignupEmail(email);
      setViewState(ViewState.PRICING);
    }
  };

  const handlePlanSelection = (planId: string) => {
    const plans = storageService.getPlans();
    const selectedPlan = plans.find(p => p.id === planId);
    
    // Payment is already confirmed by the Pricing component
    // Create the user and log them in
    const newUser: User = {
      id: `user_${Date.now()}`,
      email: signupEmail,
      hasSubscription: true,
      subscriptionPlan: selectedPlan?.name,
      biometricsEnabled: true,
      joinDate: new Date().toISOString(),
      trialUsed: true // Mark trial/account as consumed
    };

    storageService.addSubscriber(newUser);
    setUser(newUser);
    setViewState(ViewState.DASHBOARD);
  };

  const renderLanding = () => (
    <div className="space-y-16">
      <section className="text-center space-y-6 pt-10">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white">
          See What's <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
            Going Viral
          </span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg text-slate-400">
          The only platform you need to track trending videos across TikTok, YouTube, Instagram, and Twitter in real-time.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Button onClick={() => setViewState(ViewState.AUTH_SIGNUP)} className="h-12 px-8 text-lg">
            Start 3-Day Free Trial
          </Button>
          <Button variant="outline" onClick={() => setViewState(ViewState.AUTH_LOGIN)} className="h-12 px-8 text-lg">
            Log In
          </Button>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Live Preview</h2>
          <span className="text-sm text-indigo-400">Sample Data</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MOCK_PREVIEW_VIDEOS.map(video => (
            <VideoCard key={video.id} video={video} />
          ))}
          {/* Add a blurred card to tease more content */}
          <div className="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center group cursor-pointer" onClick={() => setViewState(ViewState.AUTH_SIGNUP)}>
            <div className="absolute inset-0 bg-slate-800/50 filter blur-xl"></div>
            <div className="relative z-10 text-center p-6">
              <span className="text-4xl mb-2 block">🔒</span>
              <h3 className="text-xl font-bold text-white">Unlock 500+ Videos</h3>
              <p className="text-slate-400 text-sm mt-2">Sign up to see full trends</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl sticky top-20 z-40 backdrop-blur-md">
        <div className="flex flex-col gap-4">
          {/* Date Filter */}
          <div className="flex flex-wrap gap-2 overflow-x-auto no-scrollbar pb-2 sm:pb-0">
            {['today', 'yesterday', 'week'].map((filter) => (
              <button
                key={filter}
                onClick={() => setDateFilter(filter as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  dateFilter === filter 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
            <input 
              type="date" 
              className="bg-slate-800 text-slate-400 text-sm rounded-lg px-3 border-none focus:ring-2 focus:ring-indigo-500"
              onChange={(e) => {
                setCustomDate(e.target.value);
                setDateFilter('custom');
              }}
            />
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-500'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content Grid */}
      {loadingVideos ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mb-4"></div>
          <p className="text-slate-400 animate-pulse">AI is curating trends for you...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <Layout 
      user={user} 
      onLogout={() => {
        setUser(null);
        setViewState(ViewState.LANDING);
      }}
      onAdminClick={() => setViewState(ViewState.ADMIN_LOGIN)}
      title={
        viewState === ViewState.DASHBOARD ? `Trending in ${selectedCategory}` : 
        viewState === ViewState.ADMIN_DASHBOARD ? 'Admin Dashboard' : undefined
      }
    >
      {viewState === ViewState.LANDING && renderLanding()}
      
      {(viewState === ViewState.AUTH_LOGIN || viewState === ViewState.AUTH_SIGNUP || viewState === ViewState.ADMIN_LOGIN) && (
        <Auth 
          mode={
            viewState === ViewState.AUTH_LOGIN ? 'login' : 
            viewState === ViewState.ADMIN_LOGIN ? 'admin_login' : 'signup'
          }
          onAuthSuccess={handleAuthSuccess}
          onSwitchMode={() => {
            if (viewState === ViewState.ADMIN_LOGIN) {
               setViewState(ViewState.LANDING);
            } else {
               setViewState(viewState === ViewState.AUTH_LOGIN ? ViewState.AUTH_SIGNUP : ViewState.AUTH_LOGIN)
            }
          }}
        />
      )}

      {viewState === ViewState.PRICING && (
        <Pricing 
          plans={storageService.getPlans()} 
          onSelectPlan={handlePlanSelection} 
          isTrialEligible={!storageService.hasUsedTrial(signupEmail)}
        />
      )}

      {viewState === ViewState.DASHBOARD && renderDashboard()}
      
      {viewState === ViewState.ADMIN_DASHBOARD && <AdminDashboard />}
    </Layout>
  );
}
