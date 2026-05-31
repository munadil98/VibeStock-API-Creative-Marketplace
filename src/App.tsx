import React, { useState, useEffect, FormEvent } from 'react';
import { motion } from 'motion/react';
import { 
  Camera, 
  Video, 
  Search, 
  Sparkles, 
  Upload, 
  Shield, 
  SlidersHorizontal, 
  Download, 
  CreditCard, 
  Lock, 
  Unlock, 
  Check, 
  CheckCircle, 
  TrendingUp, 
  BarChart3, 
  Code, 
  Trash2, 
  Key, 
  FileCode, 
  ExternalLink, 
  ChevronRight, 
  Info, 
  Globe, 
  RefreshCw, 
  X, 
  User, 
  CheckCircle2, 
  AlertTriangle,
  Play,
  Layers,
  ArrowRight
} from 'lucide-react';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { Asset, LicenseTier, OrientationType, AssetType, UserSession, AnalyticsSummary, DeveloperApiKey } from './types';

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'market' | 'contributor' | 'developer'>('market');

  // Core Data States
  const [assets, setAssets] = useState<Asset[]>([]);
  const [session, setSession] = useState<UserSession | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterLicense, setFilterLicense] = useState<string>('all');
  const [filterOrientation, setFilterOrientation] = useState<string>('all');
  const [showFilters, setShowFilters] = useState<boolean>(false);

  // Active / Selected Asset Modals
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloadResult, setDownloadResult] = useState<{ downloadUrl: string; token: string; filename: string } | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  // Payment/Upgrade Modal State
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [paymentType, setPaymentType] = useState<'upgrade' | 'asset'>('upgrade');
  const [payingForAsset, setPayingForAsset] = useState<Asset | null>(null);
  const [cardHolder, setCardHolder] = useState<string>('');
  const [cardNumber, setCardNumber] = useState<string>('');
  const [cardExpiry, setCardExpiry] = useState<string>('');
  const [cardCvv, setCardCvv] = useState<string>('');
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);
  const [paymentSuccess, setPaymentSuccess] = useState<boolean>(false);

  // Contributor Upload Pipeline States
  const [uploadTitle, setUploadTitle] = useState<string>('');
  const [uploadDesc, setUploadDesc] = useState<string>('');
  const [uploadType, setUploadType] = useState<AssetType>('image');
  const [uploadCategory, setUploadCategory] = useState<string>('Nature');
  const [uploadLicense, setUploadLicense] = useState<LicenseTier>('free');
  const [uploadOrientation, setUploadOrientation] = useState<OrientationType>('landscape');
  const [uploadUrl, setUploadUrl] = useState<string>('');
  const [uploadTagsString, setUploadTagsString] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState<string | null>(null);

  // Developer API Sandbox States
  const [apiKeyLabel, setApiKeyLabel] = useState<string>('');
  const [selectedApiKeyForTest, setSelectedApiKeyForTest] = useState<string>('');
  const [apiResponsePayload, setApiResponsePayload] = useState<string>('');
  const [isTestingApi, setIsTestingApi] = useState<boolean>(false);
  const [apiTestSuccess, setApiTestSuccess] = useState<boolean | null>(null);

  // Live Pexels API Integration States
  const [pexelsApiKey, setPexelsApiKey] = useState<string>(() => localStorage.getItem('pexels_api_key') || '');
  const [pexelsStatusMsg, setPexelsStatusMsg] = useState<string | null>(null);
  const [pexelsStatusError, setPexelsStatusError] = useState<boolean>(false);

  // Suggested Upload Presets for Fast Testing
  const uploadPresets = [
    {
      title: 'Neon Tokyo Alleyway',
      description: 'Futuristic moody scene of wet Tokyo alley roads glowing with corporate holograms.',
      url: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1600&q=90',
      category: 'Technology',
      tags: 'cyberpunk, city, japan, neon, rain',
      type: 'image' as AssetType,
      orientation: 'landscape' as OrientationType
    },
    {
      title: 'Majestic Mountain Peak',
      description: 'Lush green valley leading up to white snowy mountain tops surrounded by fog.',
      url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=90',
      category: 'Nature',
      tags: 'mountains, forest, skyline, adventure',
      type: 'image' as AssetType,
      orientation: 'landscape' as OrientationType
    },
    {
      title: 'Slow Motion Bokeh River',
      description: 'A close up shot of water droplets glistening with abstract summer color tints.',
      url: 'https://assets.mixkit.co/videos/preview/mixkit-slow-motion-bokeh-of-water-in-a-river-3520-large.mp4',
      category: 'Abstract',
      tags: 'bokeh, slowmo, fluid, colorful',
      type: 'video' as AssetType,
      orientation: 'landscape' as OrientationType
    }
  ];

  // Load standard data dependencies on init
  useEffect(() => {
    fetchUserData();
    fetchAssets();
    fetchAnalytics();
  }, [filterType, filterCategory, filterLicense, filterOrientation, searchQuery]);

  // Handle live search with debouncing logic
  const fetchAssets = async () => {
    setIsLoading(true);
    try {
      const queryParams = new URLSearchParams({
        query: searchQuery,
        type: filterType,
        category: filterCategory,
        license: filterLicense,
        orientation: filterOrientation
      });

      const customHeaders: Record<string, string> = {};
      const localPexelsKey = localStorage.getItem('pexels_api_key');
      if (localPexelsKey) {
        customHeaders['x-pexels-key'] = localPexelsKey;
      }

      const response = await fetch(`/api/assets?${queryParams.toString()}`, {
        headers: customHeaders
      });
      if (response.ok) {
        const data = await response.json();
        setAssets(data);
      }
    } catch (e) {
      console.error('Failed to query assets pipeline', e);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/session');
      if (response.ok) {
        const data = await response.json();
        setSession(data);
        if (data.apiKeys && data.apiKeys.length > 0 && !selectedApiKeyForTest) {
          setSelectedApiKeyForTest(data.apiKeys[0].key);
        }
      }
    } catch (er) {
      console.error('Failed to load user credentials', er);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/contributor/analytics');
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      }
    } catch (err) {
      console.error('Failed to load real-time analytics dashboards', err);
    }
  };

  // Trigger individual asset viewing increment
  const registerAssetView = async (asset: Asset) => {
    try {
      fetch(`/api/assets/${asset.id}/view`, { method: 'POST' });
    } catch (err) {
      console.warn('Logging silent view metric failed', err);
    }
  };

  const handleAssetSelect = (asset: Asset) => {
    setSelectedAsset(asset);
    setDownloadResult(null);
    setDownloadError(null);
    registerAssetView(asset);
  };

  // Secure Downloader Flow with subscription check
  const triggerDownload = async (asset: Asset) => {
    if (asset.license === 'premium' && session?.subscription.tier !== 'premium') {
      // Prompt single checkout or upgrade option
      setPayingForAsset(asset);
      setPaymentType('asset');
      setShowPaymentModal(true);
      return;
    }

    setIsDownloading(true);
    setDownloadError(null);
    try {
      const response = await fetch(`/api/assets/${asset.id}/download`, { method: 'POST' });
      const data = await response.json();
      if (response.ok) {
        setDownloadResult(data);
        // Prompt custom client download
        const link = document.createElement('a');
        link.href = data.downloadUrl;
        link.setAttribute('download', data.filename || 'download');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Update counts live
        fetchAssets();
        fetchAnalytics();
      } else {
        setDownloadError(data.error || 'Server rejected download token verification.');
      }
    } catch (e) {
      setDownloadError('Could not securely authenticate download session. Check server connections.');
    } finally {
      setIsDownloading(false);
    }
  };

  // Payment checkout flow simulator
  const handleCheckoutPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardHolder || !cardExpiry || !cardCvv) {
      alert('Please fill in checkouts authorization fields.');
      return;
    }

    setIsProcessingPayment(true);
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate bank tokenization
    
    try {
      if (paymentType === 'upgrade') {
        const response = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ plan: 'premium', source: 'Stripe Global Checkout' })
        });
        if (response.ok) {
          setPaymentSuccess(true);
          await fetchUserData();
          await fetchAnalytics();
          setTimeout(() => {
            setShowPaymentModal(false);
            setPaymentSuccess(false);
            resetCheckoutForm();
          }, 2000);
        }
      } else if (paymentType === 'asset' && payingForAsset) {
        // Individual purchase completed. Direct simulated token issue.
        setPaymentSuccess(true);
        // Force session change metadata or auto trigger download
        setIsDownloading(true);
        try {
          const response = await fetch(`/api/assets/${payingForAsset.id}/download`, { method: 'POST' });
          if (response.ok) {
            const data = await response.json();
            setDownloadResult(data);
            const link = document.createElement('a');
            link.href = data.downloadUrl;
            link.setAttribute('download', data.filename || 'download');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
        } catch (downloadErr) {
          console.error(downloadErr);
        } finally {
          setIsDownloading(false);
        }

        // Fetch upgraded indices
        await fetchAssets();
        await fetchAnalytics();

        setTimeout(() => {
          setShowPaymentModal(false);
          setPaymentSuccess(false);
          setPayingForAsset(null);
          resetCheckoutForm();
        }, 2000);
      }
    } catch (err) {
      alert('Secure gateway error occurred.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const cancelSubscription = async () => {
    if (confirm('Are you sure you want to revert to the Free tier? Premium downloads will require manual invoice checkouts.')) {
      try {
        const response = await fetch('/api/subscribe/cancel', { method: 'POST' });
        if (response.ok) {
          await fetchUserData();
          alert('Membership reverted to Free tier successfully.');
        }
      } catch (er) {
        console.error(er);
      }
    }
  };

  const applyUploadPreset = (preset: typeof uploadPresets[0]) => {
    setUploadTitle(preset.title);
    setUploadDesc(preset.description);
    setUploadUrl(preset.url);
    setUploadCategory(preset.category);
    setUploadTagsString(preset.tags);
    setUploadType(preset.type);
    setUploadOrientation(preset.orientation);
  };

  const resetCheckoutForm = () => {
    setCardHolder('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
  };

  // Contributor file asset registration pipeline
  const handleAssetUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle || !uploadDesc || !uploadUrl || !uploadCategory) {
      alert('Please fill out all standard asset details.');
      return;
    }

    setIsUploading(true);
    setUploadSuccessMessage(null);

    // Dynamic sizing generators matching professional high-res files
    const calculatedFileSize = uploadType === 'image' ? `${(Math.random() * 8 + 4).toFixed(1)} MB` : `${(Math.random() * 25 + 15).toFixed(1)} MB`;
    const calculatedResolution = uploadType === 'image' ? '5184 x 3456 px' : '1920 x 1080 (HD)';
    const calculatedDuration = uploadType === 'video' ? `0:${Math.floor(Math.random() * 20 + 10)}` : undefined;

    const tagsArray = uploadTagsString
      .split(',')
      .map(tag => tag.trim().toLowerCase())
      .filter(tag => tag.length > 0);

    try {
      const response = await fetch('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: uploadTitle,
          description: uploadDesc,
          type: uploadType,
          category: uploadCategory,
          license: uploadLicense,
          orientation: uploadOrientation,
          url: uploadUrl,
          tags: tagsArray,
          duration: calculatedDuration,
          resolution: calculatedResolution,
          fileSize: calculatedFileSize
        })
      });

      if (response.ok) {
        setUploadSuccessMessage('Asset successfully queued, authorized, and distributed.');
        // Clean Form fields
        setUploadTitle('');
        setUploadDesc('');
        setUploadUrl('');
        setUploadTagsString('');
        
        // Refresh catalog and list databases
        await fetchAssets();
        await fetchAnalytics();
      } else {
        alert('Server validation rejected the uploaded asset file payload.');
      }
    } catch (err) {
      alert('Network pipeline communication mismatch during upload registration.');
    } finally {
      setIsUploading(false);
    }
  };

  // Developer Key Creation Pipeline
  const createApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKeyLabel.trim()) return;

    try {
      const response = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: apiKeyLabel })
      });
      if (response.ok) {
        setApiKeyLabel('');
        await fetchUserData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const deleteApiKey = async (key: string) => {
    if (confirm('Revoking this key will immediately shut down any direct API connections dependent on it. Continue?')) {
      try {
        const response = await fetch(`/api/keys/${key}`, { method: 'DELETE' });
        if (response.ok) {
          await fetchUserData();
          if (selectedApiKeyForTest === key) {
            setSelectedApiKeyForTest('');
          }
        }
      } catch (er) {
        console.error(er);
      }
    }
  };

  // Integrated API Live Sandbox Tester
  const executeSandboxTest = async () => {
    if (!selectedApiKeyForTest) {
      setApiResponsePayload('// Select or generate a developer key to begin polling the API.');
      return;
    }

    setIsTestingApi(true);
    setApiResponsePayload('// Initiating TLS transaction to VibeStock API gateway...\n// Authorizing API signature key credentials...');
    
    await new Promise(resolve => setTimeout(resolve, 800)); // Visual processing buffer

    try {
      const response = await fetch(`/api/v1/assets?api_key=${selectedApiKeyForTest}`);
      const data = await response.json();
      setApiResponsePayload(JSON.stringify(data, null, 2));
      setApiTestSuccess(response.ok);
    } catch (err) {
      setApiResponsePayload('// Secure handshake failed. Verify internet connection to server.');
      setApiTestSuccess(false);
    } finally {
      setIsTestingApi(false);
    }
  };

  // Formatting credit card input to standard numbers
  const handleCardNumberChange = (val: string) => {
    const formatted = val.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().substring(0, 19);
    setCardNumber(formatted);
  };

  const handleExpiryChange = (val: string) => {
    const formatted = val.replace(/\D/g, '').replace(/(.{2})/g, '$1/').trim();
    const clean = formatted.endsWith('/') ? formatted.slice(0, -1) : formatted;
    setCardExpiry(clean.substring(0, 5));
  };


  return (
    <div id="vibestock-app" className="min-h-screen bg-[#070b13] text-slate-100 font-sans selection:bg-sky-500 selection:text-white flex flex-col antialiased">
      
      {/* 1. TOP GLOBAL NOTIFY BANNER & UPGRADE HEADLINE */}
      <div className="bg-gradient-to-r from-sky-600 to-indigo-700 text-white text-xs px-4 py-2 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5 font-medium">
          <div className="flex items-center gap-1.5 text-center sm:text-left">
            <span className="bg-white/20 text-white px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider">LATEST STABLE v1.2</span>
            <span>Real-time payouts, HD Video loops, and direct developer API queries are actively broadcasting live globally.</span>
          </div>
          {session?.subscription.tier === 'free' ? (
            <button 
              id="upgrade-payout-banner-btn"
              onClick={() => { setPaymentType('upgrade'); setShowPaymentModal(true); }}
              className="bg-white text-indigo-900 border border-transparent hover:bg-slate-100 transition-all text-[11px] px-3 py-1 rounded-full font-bold shadow-sm cursor-pointer flex items-center gap-1 shrink-0"
            >
              <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
              Go Premium Pro for $29/yr
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                <CheckCircle className="w-2.5 h-2.5" /> PRO ACTIVE
              </span>
              <button 
                onClick={cancelSubscription}
                className="text-white/70 hover:text-white text-[10px] underline transition-all bg-transparent border-0 cursor-pointer"
              >
                Cancel Membership
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2. CORPORATE CORE BRAND HEADER */}
      <header className="bg-[#0b1220]/90 backdrop-blur-md border-b border-slate-800/80 px-6 py-4.5 sticky top-8 z-30 transition-all">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-3">
            <div className="w-10.5 h-10.5 rounded-xl bg-gradient-to-tr from-sky-500 via-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-sky-500/10">
              <Camera className="w-5.5 h-5.5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-display font-bold text-white tracking-tight">VibeStock</h1>
                <span className="text-[10px] font-mono tracking-widest text-sky-400 font-bold border border-sky-400/20 bg-sky-400/5 px-2 py-0.5 rounded">CRAFT MARKET</span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Global stock media platform for high-resolution photography, video & dynamic APIs</p>
            </div>
          </div>

          {/* Tab Selection */}
          <nav className="flex bg-slate-950 border border-slate-800 p-1 rounded-xl w-full md:w-auto" aria-label="Main Navigation">
            <button
              id="nav-tab-market"
              onClick={() => setActiveTab('market')}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4.5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${activeTab === 'market' ? 'bg-sky-500 text-white shadow-md shadow-sky-500/10' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Layers className="w-3.5 h-3.5" />
              Creative Market
            </button>
            <button
              id="nav-tab-contributor"
              onClick={() => setActiveTab('contributor')}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4.5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${activeTab === 'contributor' ? 'bg-sky-500 text-white shadow-md shadow-sky-500/10' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Upload className="w-3.5 h-3.5" />
              Contributor Zone
            </button>
            <button
              id="nav-tab-developer"
              onClick={() => setActiveTab('developer')}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4.5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${activeTab === 'developer' ? 'bg-sky-500 text-white shadow-md shadow-sky-500/10' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Code className="w-3.5 h-3.5" />
              Developer Sandpit
            </button>
          </nav>
        </div>
      </header>

      {/* 3. MAIN PORT CONTENT BODY */}
      <main className="flex-grow py-8 px-6 max-w-7xl mx-auto w-full">
        
        {/* =======================================================
            TAB 1: CREATIVE MARKET
           ======================================================= */}
        {activeTab === 'market' && (
          <div className="space-y-8 animate-fade-in">
            
            {/* HERO PROMOTIONAL HEADLINE ZONE */}
            <div className="relative rounded-3xl overflow-hidden mb-10 py-16 px-8 sm:px-12 text-center bg-radial from-[#121c2e] via-[#090f19] to-[#070b13] border border-slate-800/60 shadow-2xl">
              
              {/* Abs Design elements */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-sky-500/5 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="relative z-10 max-w-2xl mx-auto space-y-4">
                <span className="inline-flex items-center gap-1.5 bg-sky-500/10 border border-sky-500/20 text-sky-400 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                  <Sparkles className="w-3 h-3 text-amber-400" /> Curated Assets Globally Sourced
                </span>
                <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-white leading-tight">
                  Premium Visual Ecosystem for High-Impact Creations
                </h2>
                <p className="text-sm text-slate-400 max-w-lg mx-auto font-medium">
                  Search through thousands of high-resolution stock photography assets & cinematic video layers licensed under verified developer profiles.
                </p>

                {/* ADVANCED ADVOCATED SEARCH CORE */}
                <div className="pt-4 max-w-xl mx-auto">
                  <div className="relative bg-slate-950/80 border border-slate-800 rounded-2xl p-2 flex flex-col sm:flex-row items-stretch gap-2 shadow-xl focus-within:ring-2 focus-within:ring-sky-500/40 transition-all">
                    
                    {/* Input field */}
                    <div className="relative flex-grow flex items-center pl-3">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                      <input 
                        id="market-search-box"
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search assets by tags (e.g. 'cyber', 'forest', 'nature')..." 
                        className="w-full bg-transparent text-slate-105 border-0 focus:ring-0 text-sm py-2 pl-7.5 outline-none placeholder:text-slate-500"
                      />
                      {searchQuery && (
                        <button 
                          onClick={() => setSearchQuery('')}
                          className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full transition-all border-0 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Filter Slider toggle for layout settings */}
                    <div className="flex gap-2 shrink-0">
                      <button
                        id="market-advanced-filters-btn"
                        onClick={() => setShowFilters(!showFilters)}
                        className={`flex items-center gap-1.5 px-3.5 py-2 border rounded-xl text-xs font-semibold cursor-pointer transition-all ${showFilters ? 'bg-sky-500/20 border-sky-400/40 text-sky-400' : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'}`}
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        Filters
                        { (filterCategory !== 'all' || filterType !== 'all' || filterLicense !== 'all' || filterOrientation !== 'all') && (
                          <span className="w-1.5 h-1.5 bg-sky-400 rounded-full"></span>
                        )}
                      </button>

                      <button
                        id="market-search-submit-btn"
                        onClick={fetchAssets}
                        className="bg-sky-500 hover:bg-sky-400 transition-all text-white font-bold text-xs px-5 py-2 rounded-xl shadow-lg shadow-sky-500/10 cursor-pointer"
                      >
                        Search
                      </button>
                    </div>

                  </div>
                </div>

                {/* Popular Tags Fast Filter */}
                <div className="pt-2 flex flex-wrap justify-center items-center gap-1.5 text-xs text-slate-400 font-medium">
                  <span>Popular searches:</span>
                  {['Nature', 'Technology', 'Abstract', 'Architecture', 'People'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => { setFilterCategory(cat); if(!showFilters) setShowFilters(true); }}
                      className={`px-2.5 py-1 rounded-full text-[11px] border cursor-pointer transition-all ${filterCategory === cat ? 'bg-sky-500/10 border-sky-400 text-sky-400 font-bold' : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:text-slate-200'}`}
                    >
                      {cat}
                    </button>
                  ))}
                  {(filterCategory !== 'all' || filterType !== 'all' || filterLicense !== 'all' || filterOrientation !== 'all' || searchQuery) && (
                    <button
                      onClick={() => {
                        setFilterCategory('all');
                        setFilterType('all');
                        setFilterLicense('all');
                        setFilterOrientation('all');
                        setSearchQuery('');
                      }}
                      className="text-red-400 hover:text-red-300 font-bold ml-2 underline text-[10px] cursor-pointer"
                    >
                      Reset All
                    </button>
                  )}
                </div>

                {/* PEXELS LIVE CONNECTIVITY STATUS BADGE */}
                {(pexelsApiKey || session?.pexelsKeyConfigured) ? (
                  <div className="pt-4 flex items-center justify-center">
                    <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border bg-emerald-500/5 border-emerald-500/20 text-emerald-400 text-xs font-medium font-sans">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                      <span className="font-mono text-[10.5px]">
                        {session?.pexelsKeyConfigured ? '🟢 Live Pexels API Core Integration Active' : '🟢 Live Pexels Custom Key Syncing'}
                      </span>
                      <button 
                        onClick={() => {
                          if (!session?.pexelsKeyConfigured) {
                            localStorage.removeItem('pexels_api_key');
                            setPexelsApiKey('');
                            fetchAssets();
                          } else {
                            setActiveTab('developer');
                          }
                        }}
                        className="text-[9.5px] hover:text-emerald-300 font-bold ml-2 border border-emerald-500/20 hover:border-emerald-400/30 px-2 py-0.5 rounded cursor-pointer bg-emerald-950/40 transition-all font-mono"
                      >
                        {!session?.pexelsKeyConfigured ? 'Disconnect' : 'Configure'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-4 flex items-center justify-center">
                    <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border bg-slate-900/80 border-slate-850 text-slate-450 text-xs font-medium font-sans">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-550"></div>
                      <span className="text-[10.5px]">
                        Live Pexels Catalog is offline
                      </span>
                      <button 
                        onClick={() => setActiveTab('developer')}
                        className="text-[9.5px] font-bold ml-2 border border-sky-500/20 text-sky-400 hover:text-sky-300 px-2 py-0.5 rounded cursor-pointer bg-slate-950 transition-all font-mono"
                      >
                        Plug Pexels API Key
                      </button>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* EXTENSIVE SEARCH FILTERS MODULE PANEL */}
            {showFilters && (
              <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-2xl space-y-5 animate-fade-in-down">
                <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-sky-400" />
                    <h3 className="font-display font-bold text-sm text-white">Advanced Metadata Filters</h3>
                  </div>
                  <button 
                    onClick={() => setShowFilters(false)}
                    className="text-slate-400 hover:text-white border-0 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  
                  {/* Category Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono tracking-wider text-slate-400 uppercase font-bold" htmlFor="filter-select-category">Category Focus</label>
                    <select
                      id="filter-select-category"
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer"
                    >
                      <option value="all">All Categories</option>
                      <option value="Nature">Nature</option>
                      <option value="Technology">Technology</option>
                      <option value="Architecture">Architecture</option>
                      <option value="Abstract">Abstract</option>
                      <option value="People">People</option>
                    </select>
                  </div>

                  {/* Asset Format Type Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono tracking-wider text-slate-400 uppercase font-bold" htmlFor="filter-select-format">Media Format</label>
                    <select
                      id="filter-select-format"
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer"
                    >
                      <option value="all">Image & Video</option>
                      <option value="image">Still Images</option>
                      <option value="video">Motion Video Loop</option>
                    </select>
                  </div>

                  {/* License Tier Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono tracking-wider text-slate-400 uppercase font-bold" htmlFor="filter-select-license">Licensing Cost</label>
                    <select
                      id="filter-select-license"
                      value={filterLicense}
                      onChange={(e) => setFilterLicense(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer"
                    >
                      <option value="all">All Tiers</option>
                      <option value="free">Free Domain License</option>
                      <option value="premium">Premium Pro Membership Tier</option>
                    </select>
                  </div>

                  {/* Grid orientation Aspect Aspect ratio Select */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono tracking-wider text-slate-400 uppercase font-bold" htmlFor="filter-select-orientation">Aspect Alignment</label>
                    <select
                      id="filter-select-orientation"
                      value={filterOrientation}
                      onChange={(e) => setFilterOrientation(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer"
                    >
                      <option value="all">Any Orientation</option>
                      <option value="landscape">Landscape Panorama</option>
                      <option value="portrait">Portrait Desktop</option>
                      <option value="square">Square Frame</option>
                    </select>
                  </div>

                </div>
              </div>
            )}

            {/* CORE ASSET RESULTS GRID */}
            <div>
              <div className="flex items-center justify-between gap-3 mb-6">
                <div>
                  <h3 className="text-lg font-display font-semibold text-slate-200">
                    {assets.length === 0 ? 'No matched creative assets found' : `Query yielded ${assets.length} production asset${assets.length === 1 ? '' : 's'}`}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">Click on an asset cards to stream high-resolution licensing, download tokens, and payments</p>
                </div>
                
                <button
                  onClick={fetchAssets}
                  className="flex items-center gap-1.5 border border-slate-800 bg-slate-900 text-slate-300 hover:text-white px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reload Live
                </button>
              </div>

              {isLoading ? (
                <div className="py-24 text-center">
                  <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-slate-400 text-sm font-medium">Polling VibeStock cloud node database...</p>
                </div>
              ) : assets.length === 0 ? (
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-16 text-center space-y-4">
                  <div className="w-14 h-14 bg-slate-800 rounded-full flex items-center justify-center mx-auto">
                    <Info className="w-6 h-6 text-slate-500" />
                  </div>
                  <h4 className="text-white font-display font-bold text-base">No matched entries in active market registry</h4>
                  <p className="text-slate-400 text-xs max-w-sm mx-auto font-medium">
                    Try adjusting filters, selecting standard orientation types, clearing query parameters, or contributing custom media URLs inside the Contributor Zone.
                  </p>
                  <button
                    onClick={() => {
                      setFilterCategory('all');
                      setFilterType('all');
                      setFilterLicense('all');
                      setFilterOrientation('all');
                      setSearchQuery('');
                    }}
                    className="bg-slate-800 text-slate-200 hover:bg-slate-700 text-xs font-bold px-4 py-2 rounded-xl transition-all border-0 cursor-pointer"
                  >
                    Clear Filter Pipeline
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6.5">
                  {assets.map((asset) => (
                    <motion.div
                      layout
                      key={asset.id}
                      onClick={() => handleAssetSelect(asset)}
                      className="group bg-[#0b1220] border border-slate-850 hover:border-slate-750 rounded-2xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 cursor-pointer transition-all duration-300 flex flex-col justify-between"
                      id={`asset-card-${asset.id}`}
                    >
                      {/* Media Thumbnail representation */}
                      <div className="relative aspect-[16/10] bg-slate-950 overflow-hidden flex items-center justify-center">
                        {asset.type === 'video' ? (
                          <>
                            <div className="absolute top-2.5 right-2.5 z-10 bg-slate-900/90 backdrop-blur-md px-2 py-1 rounded text-[9px] font-bold text-sky-400 border border-sky-500/20 uppercase flex items-center gap-1.5">
                              <Video className="w-3 h-3 text-sky-400" />
                              Video {asset.duration && `• ${asset.duration}`}
                            </div>
                            {/* Overlay play pointer indicator */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 bg-slate-900/80 backdrop-blur-sm border border-white/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform z-10">
                              <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                            </div>
                          </>
                        ) : (
                          <div className="absolute top-2.5 right-2.5 z-10 bg-slate-900/90 backdrop-blur-md px-2 py-1 rounded text-[9px] font-bold text-slate-300 border border-slate-700/55 uppercase flex items-center gap-1.5">
                            <Camera className="w-3 h-3 text-slate-400" />
                            Image
                          </div>
                        )}

                        <img 
                          src={asset.thumbnailUrl} 
                          alt={asset.title} 
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />

                        {/* Protective subtle repeated custom design watermark simulation to imply protection */}
                        <div className="absolute inset-0 watermark-overlay opacity-[0.25] pointer-events-none"></div>

                        {/* Cost/Access Tag styling bar */}
                        <div className="absolute bottom-2.5 left-2.5 z-10">
                          {asset.license === 'premium' ? (
                            <span className="bg-amber-500 text-slate-950 text-[9px] font-bold px-2 py-1 tracking-wider uppercase rounded flex items-center gap-1 font-mono">
                              <Lock className="w-2.5 h-2.5" /> Premium Pro Key
                            </span>
                          ) : (
                            <span className="bg-emerald-500 text-white text-[9px] font-bold px-2 py-1 tracking-wider uppercase rounded flex items-center gap-1 font-mono">
                              <Unlock className="w-2.5 h-2.5" /> Free Licensing
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Details Segment */}
                      <div className="p-4.5 space-y-2 flex-grow flex flex-col justify-between bg-gradient-to-b from-[#0b1220] to-[#0e1729]">
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                            <span>{asset.category}</span>
                            <span className="text-slate-500">{asset.resolution}</span>
                          </div>
                          <h4 className="font-display font-bold text-sm text-white group-hover:text-sky-400 transition-colors line-clamp-1 mt-1.5 leading-tight">
                            {asset.title}
                          </h4>
                          <p className="text-slate-400 text-xs line-clamp-2 mt-1 leading-relaxed">
                            {asset.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-850 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                          <span className="flex items-center gap-1 text-slate-400 bg-slate-900/60 px-1.5 py-0.5 rounded">
                            ID: <span className="text-slate-200">{asset.id.slice(0, 10)}</span>
                          </span>
                          <span className="flex items-center gap-2">
                            <span>{asset.views} views</span>
                            <span>•</span>
                            <span className="text-emerald-400 font-bold">{asset.downloads} downloads</span>
                          </span>
                        </div>
                      </div>

                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* SEAMLESS LICENSING PROMOTIONAL HIGHLIGHT SECTION */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6.5 pt-6">
              
              <div className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl flex items-start gap-4 shadow-sm">
                <div className="w-10 h-10 bg-sky-500/10 border border-sky-500/20 text-sky-400 shrink-0 rounded-xl flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-display font-bold text-white">Commercial Rights Cleared</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium">Use free and premium assets safely in personal, corporate, or broadcast media without royalty litigation risks.</p>
                </div>
              </div>

              <div className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl flex items-start gap-4 shadow-sm">
                <div className="w-10 h-10 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 shrink-0 rounded-xl flex items-center justify-center">
                  <Code className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-display font-bold text-white">Full Developer API Access</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium">Integrate assets directly into custom design environments, staging sites, and content delivery pipelines utilizing API keys.</p>
                </div>
              </div>

              <div className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl flex items-start gap-4 shadow-sm">
                <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0 rounded-xl flex items-center justify-center">
                  <Globe className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-display font-bold text-white">Global Contributors Royalty</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium">Fair distribution architecture. Premium asset downline channels pay up to 85% of royalty payments back to certified uploaders.</p>
                </div>
              </div>

            </div>

          </div>
        )}


        {/* =======================================================
            TAB 2: CONTRIBUTOR ZONE (PORTAL & ANALYTICS)
           ======================================================= */}
        {activeTab === 'contributor' && (
          <div className="space-y-10 animate-fade-in">
            
            {/* CONTRIBUTOR VALUE HEADER / METRICS BOARD */}
            <div className="bg-gradient-to-tr from-[#0e1729] to-[#0c121e] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-800">
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-emerald-400 bg-emerald-400/5 border border-emerald-500/10 px-2.5 py-1 rounded">CONTRIBUTOR HUB</span>
                  <h2 className="text-2xl font-display font-extrabold text-white text-gradient">Monetize Your Visual Content</h2>
                  <p className="text-xs text-slate-400 max-w-xl font-medium">Manage licensing configurations, track monthly downline royalty earnings, and review real-time client downloads below.</p>
                </div>
                
                {/* Active Simulated Status Card */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center gap-3 shrink-0">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/25 flex items-center justify-center text-emerald-400">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[9px] font-mono text-slate-500 block uppercase font-bold">Contributor Profile</span>
                    <span className="text-xs font-bold text-slate-200 block">Munadil Rahman</span>
                    <span className="text-[10px] text-emerald-400 font-semibold block">Id: contrib-user (Verified Uploader)</span>
                  </div>
                </div>
              </div>

              {/* THREE MAIN COUNTER TILES */}
              {analytics ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6">
                  
                  <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-850 hover:border-slate-800 transition-all">
                    <span className="text-[10px] font-mono tracking-wider uppercase text-slate-500 font-bold block">Aggregate Royalty Payout</span>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-3xl font-display font-black text-emerald-400 tracking-tight">
                        ${analytics.totalEarnings.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">USD</span>
                    </div>
                    <span className="text-[10px] text-emerald-500 flex items-center gap-1 mt-1 font-semibold">
                      <TrendingUp className="w-3 h-3" /> +18.4% compared to standard month
                    </span>
                  </div>

                  <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-850 hover:border-slate-800 transition-all">
                    <span className="text-[10px] font-mono tracking-wider uppercase text-slate-500 font-bold block">Consolidated Downloads</span>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-3xl font-display font-black text-sky-400 tracking-tight">
                        {analytics.totalDownloads.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">times</span>
                    </div>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1 font-medium">
                      Average resolution requested: 4K UHD
                    </span>
                  </div>

                  <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-850 hover:border-slate-800 transition-all">
                    <span className="text-[10px] font-mono tracking-wider uppercase text-slate-500 font-bold block">Catalog Media Reach</span>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-3xl font-display font-black text-violet-400 tracking-tight">
                        {analytics.totalViews.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">views</span>
                    </div>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1 font-medium">
                      Conversion rate index: {(analytics.totalDownloads / (analytics.totalViews || 1) * 100).toFixed(1)}% CTR
                    </span>
                  </div>

                </div>
              ) : (
                <div className="py-6 text-center text-slate-500 text-xs">Computing aggregated stats telemetry query...</div>
              )}
            </div>

            {/* CHARTS CONTAINER (DYNAMIC METRIC CHARTING AND CONTROLLER) */}
            {analytics?.months ? (
              <AnalyticsCharts data={analytics.months} />
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
                <p>Telemetry metrics charging loading...</p>
              </div>
            )}

            {/* METRIC SPLITTING MODULES: UPLOAD PORTAL VS TRANSACTION LOGS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* COMPONENT 2.1: INTUITIVE CONTRIBUTOR UPLOAD PORTAL */}
              <div className="bg-slate-900 border border-slate-805 rounded-3xl p-6.5 shadow-xl space-y-6">
                <div>
                  <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                    <Upload className="w-5 h-5 text-emerald-400" />
                    Upload Stock PHOTOGRAPHY & VIDEO
                  </h3>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">Publish your artwork directly. Use sandbox quick-fill triggers below to instantly test the form.</p>
                </div>

                {/* FAST SANDBOX FORM INJECTORS */}
                <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl space-y-2">
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-500 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" /> Fast Testing Utilities
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <p className="text-[10px] text-slate-400 font-medium">Click a preset below to populate details automatically:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {uploadPresets.map((preset, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => applyUploadPreset(preset)}
                          className="bg-slate-900 border border-slate-800 text-[10px] text-slate-300 hover:text-white hover:border-slate-700 px-2.5 py-1.5 rounded-md font-semibold transition-all cursor-pointer"
                        >
                          {preset.title} ({preset.type})
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Core Upload Form */}
                <form id="contributor-upload-form" onSubmit={handleAssetUpload} className="space-y-4">
                  {uploadSuccessMessage && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs p-3.5 rounded-xl flex items-center gap-2 font-medium">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{uploadSuccessMessage}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Media Type */}
                    <div className="space-y-1.5">
                      <label id="lbl-upload-type" className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wide">Category Media Format</label>
                      <div className="flex bg-slate-950 border border-slate-850 p-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => setUploadType('image')}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5 ${uploadType === 'image' ? 'bg-sky-500 text-white' : 'text-slate-400'}`}
                        >
                          <Camera className="w-3.5 h-3.5" /> Still Image
                        </button>
                        <button
                          type="button"
                          id="btn-set-video-type"
                          onClick={() => setUploadType('video')}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5 ${uploadType === 'video' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                        >
                          <Video className="w-3.5 h-3.5" /> Motion Video
                        </button>
                      </div>
                    </div>

                    {/* License Tier Option */}
                    <div className="space-y-1.5">
                      <label id="lbl-upload-license" className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wide">License Price tier</label>
                      <div className="flex bg-slate-950 border border-slate-850 p-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => setUploadLicense('free')}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5 ${uploadLicense === 'free' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}
                        >
                          <Unlock className="w-3.5 h-3.5" /> Free Tier
                        </button>
                        <button
                          type="button"
                          id="btn-set-premium-license"
                          onClick={() => setUploadLicense('premium')}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5 ${uploadLicense === 'premium' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'}`}
                        >
                          <Lock className="w-3.5 h-3.5" /> Premium Pro ($15)
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label id="lbl-upload-title" className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wide" htmlFor="input-upload-title">Asset Display Title</label>
                    <input
                      id="input-upload-title"
                      type="text"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      placeholder="e.g. Majestic Redwood Forest Light"
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-emerald-500 placeholder:text-slate-600 font-medium"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label id="lbl-upload-desc" className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wide" htmlFor="input-upload-desc">Brief Creative Description</label>
                    <textarea
                      id="input-upload-desc"
                      rows={2}
                      value={uploadDesc}
                      onChange={(e) => setUploadDesc(e.target.value)}
                      placeholder="Describe the mood, color palette, and suitable uses..."
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-emerald-500 placeholder:text-slate-600 font-medium resize-none"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[11px] font-mono uppercase tracking-wide">
                      <label id="lbl-upload-url" className="font-bold text-slate-400" htmlFor="input-upload-url">Source File Web URL (High-Res Link)</label>
                      <span className="text-slate-500 font-medium">Auto-rendered preview supported</span>
                    </div>
                    <input
                      id="input-upload-url"
                      type="url"
                      value={uploadUrl}
                      onChange={(e) => setUploadUrl(e.target.value)}
                      placeholder="e.g. https://images.unsplash.com/photo-... or custom mp4 link"
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-emerald-500 placeholder:text-slate-600 font-medium"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Category option Selection */}
                    <div className="space-y-1.5">
                      <label id="lbl-upload-category" className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wide" htmlFor="select-upload-category">Niche Category</label>
                      <select
                        id="select-upload-category"
                        value={uploadCategory}
                        onChange={(e) => setUploadCategory(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 px-3.5 py-2.5 rounded-xl text-xs text-slate-200 focus:border-emerald-500 focus:outline-none cursor-pointer font-medium"
                      >
                        <option value="Nature">Nature</option>
                        <option value="Technology">Technology</option>
                        <option value="Architecture">Architecture</option>
                        <option value="Abstract">Abstract</option>
                        <option value="People">People</option>
                      </select>
                    </div>

                    {/* Orientation selection */}
                    <div className="space-y-1.5">
                      <label id="lbl-upload-orientation" className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wide" htmlFor="select-upload-orientation">Aspect ratio orientation</label>
                      <select
                        id="select-upload-orientation"
                        value={uploadOrientation}
                        onChange={(e) => setUploadOrientation(e.target.value as OrientationType)}
                        className="w-full bg-slate-950 border border-slate-850 px-3.5 py-2.5 rounded-xl text-xs text-slate-200 focus:border-emerald-500 focus:outline-none cursor-pointer font-medium"
                      >
                        <option value="landscape">Landscape panorama</option>
                        <option value="portrait">Portrait layout</option>
                        <option value="square">Square block</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label id="lbl-upload-tags" className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wide" htmlFor="input-upload-tags">Search Tags / Keywords (Comma separated)</label>
                    <input
                      id="input-upload-tags"
                      type="text"
                      value={uploadTagsString}
                      onChange={(e) => setUploadTagsString(e.target.value)}
                      placeholder="e.g. sunset, redwood, morning, fog, moody"
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-emerald-500 placeholder:text-slate-600 font-medium"
                    />
                  </div>

                  <button
                    id="contributor-submit-btn"
                    type="submit"
                    disabled={isUploading}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-sm tracking-wide py-3 rounded-xl shadow-lg shadow-emerald-500/10 cursor-pointer transition-all flex items-center justify-center gap-2"
                  >
                    {isUploading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                        Distributing asset variables...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        Queue & Authorize Licensing Payout
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* COMPONENT 2.2: REAL TIME TRANSACTION LOGS */}
              <div className="bg-slate-900 border border-slate-805 rounded-3xl p-6.5 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-indigo-400" />
                      Audited Downline Operations
                    </h3>
                    <span className="bg-slate-950 text-indigo-400 font-mono text-[9px] font-bold border border-indigo-400/20 px-2 py-0.5 rounded tracking-wide uppercase">PAYMENTS LEDGER</span>
                  </div>
                  <p className="text-xs text-slate-400 font-medium">Real-time ledger audit logs of downloading transactions, locations, and asset royalties.</p>

                  <div className="mt-6 space-y-3 max-h-[430px] overflow-y-auto pr-1">
                    {analytics?.recentActivity && analytics.recentActivity.length > 0 ? (
                      analytics.recentActivity.map((log, index) => (
                        <div key={log.id || index} className="bg-slate-950 border border-slate-850 p-3 rounded-xl flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${log.amount > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-450'}`}>
                              {log.type === 'subscription' ? <Sparkles className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                            </div>
                            <div className="min-w-0">
                              <span className="font-bold text-slate-200 block truncate leading-tight">
                                {log.assetTitle || 'System Subscription Renewal'}
                              </span>
                              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium mt-0.5">
                                <span className="bg-slate-900 text-slate-400 px-1.5 py-0.2 rounded font-mono uppercase">{log.type}</span>
                                <span>{log.location}</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className={`font-mono font-bold text-xs ${log.amount > 0 ? 'text-emerald-400' : 'text-slate-400'}`}>
                              {log.amount > 0 ? `+$${log.amount.toFixed(2)}` : 'FREE'}
                            </span>
                            <span className="text-[9px] text-slate-600 block mt-0.5 font-mono">
                              {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12 text-slate-500 text-xs font-medium">No system activity logged. Try triggering downloads inside the market.</div>
                    )}
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl flex items-center gap-3.5 mt-4">
                  <div className="w-8 h-8 bg-amber-500/10 text-amber-500 rounded-lg shrink-0 flex items-center justify-center">
                    <Info className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Secure Bank Settlement Integrations</h4>
                    <p className="text-[10px] text-slate-400 leading-normal font-medium">Payouts are resolved automatically through ACH Transfer limits once balances exceed $50.00.</p>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* =======================================================
            TAB 3: DEVELOPER ZONE (API CONFIGS & INTEGRATIONS)
           ======================================================= */}
        {activeTab === 'developer' && (
          <div className="space-y-8 animate-fade-in">
            
            {/* DEVELOPER SECTION BANNER */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-800">
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-sky-400 bg-sky-450/5 border border-sky-400/15 px-2.5 py-1 rounded">BUILDERS SPECIFICATIONS</span>
                  <h2 className="text-2xl font-display font-extrabold text-white">Plug & Play Media integration API</h2>
                  <p className="text-xs text-slate-400 max-w-xl font-medium">Generate live signature tokens, and query our raw assets content delivery network using standard REST endpoints inside your external products.</p>
                </div>
                <div className="flex items-center gap-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl p-4 shrink-0">
                  <div className="w-9 h-9 bg-sky-500/10 text-sky-400 rounded-xl flex items-center justify-center font-mono text-xs font-bold border border-sky-500/20">GET</div>
                  <div className="font-mono text-xs text-slate-300">
                    <span className="text-slate-500 block">HTTP Global Endpoint</span>
                    <span className="text-white font-semibold">/api/v1/assets?api_key=XYZ</span>
                  </div>
                </div>
              </div>

              {/* TWO COLUMN FLOWS: KEY CREATOR VS TESTING TERMINAL */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
                
                {/* COLUMN 1: KEY CREATOR MODULES (Lefthand grid 5 columns) */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* PEXELS API GATEWAY CONFIGURATION */}
                  <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-4">
                    <div>
                      <h4 className="text-sm font-display font-bold text-white flex items-center gap-1.5 flex-wrap">
                        <Globe className="w-4 h-4 text-emerald-400" />
                        Pexels Live Catalog Integration
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-normal font-medium">
                        Enter your Pexels API Key to query real-time, high-definition photography and live cinematic video loops on the Creative Market. Acquire a free key at{' '}
                        <a 
                          href="https://www.pexels.com/api/key/" 
                          target="_blank" 
                          rel="noreferrer" 
                          referrerPolicy="no-referrer"
                          className="text-emerald-400 underline hover:text-emerald-305 font-bold"
                        >
                          pexels.com/api/key
                        </a>.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex gap-2.5">
                        <input
                          type="password"
                          value={pexelsApiKey}
                          onChange={(e) => setPexelsApiKey(e.target.value)}
                          placeholder="Paste Pexels API Key..."
                          className="flex-grow bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-emerald-500 placeholder:text-slate-650 font-mono"
                        />
                        <button
                          onClick={() => {
                            if (pexelsApiKey.trim()) {
                              localStorage.setItem('pexels_api_key', pexelsApiKey.trim());
                              setPexelsStatusMsg("Key activated successfully! Syncing live media.");
                              setPexelsStatusError(false);
                              fetchAssets();
                            } else {
                              localStorage.removeItem('pexels_api_key');
                              setPexelsStatusMsg("Disconnected custom key.");
                              setPexelsStatusError(true);
                              fetchAssets();
                            }
                            setTimeout(() => setPexelsStatusMsg(null), 4000);
                          }}
                          className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs px-4 rounded-xl transition-all shadow-md shadow-emerald-500/10 cursor-pointer"
                        >
                          Save
                        </button>
                      </div>

                      {pexelsStatusMsg && (
                        <div className={`p-2.5 rounded-xl text-[10px] font-mono leading-normal ${pexelsStatusError ? 'bg-red-500/5 text-red-400 border border-red-500/10' : 'bg-emerald-500/5 text-emerald-400 border border-emerald-500/10'}`}>
                          {pexelsStatusMsg}
                        </div>
                      )}

                      {pexelsApiKey && (
                        <div className="flex items-center justify-between text-[10px] text-emerald-500 font-mono pt-1">
                          <span className="flex items-center gap-1">🟢 Connected dynamically</span>
                          <button
                            onClick={() => {
                              localStorage.removeItem('pexels_api_key');
                              setPexelsApiKey('');
                              setPexelsStatusMsg("Cleared key.");
                              setPexelsStatusError(true);
                              fetchAssets();
                              setTimeout(() => setPexelsStatusMsg(null), 3000);
                            }}
                            className="text-slate-400 hover:text-red-400 underline cursor-pointer bg-transparent border-0"
                          >
                            Disconnect
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* GENERATOR CARD */}
                  <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-4">
                    <div>
                      <h4 className="text-sm font-display font-bold text-white flex items-center gap-1.5">
                        <Key className="w-4 h-4 text-sky-400" />
                        Provision Custom developer Key
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1 font-medium">Issue API keys for developers to query current assets repository from remote platforms.</p>
                    </div>

                    <form id="api-key-generation-form" onSubmit={createApiKey} className="flex gap-2.5">
                      <input
                        type="text"
                        value={apiKeyLabel}
                        onChange={(e) => setApiKeyLabel(e.target.value)}
                        placeholder="e.g. My Portfolio Dev Key"
                        className="flex-grow bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-sky-500 placeholder:text-slate-650 font-medium"
                        required
                      />
                      <button
                        id="api-key-submit-btn"
                        type="submit"
                        className="bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs px-4 rounded-xl transition-all shadow-md shadow-sky-500/10 cursor-pointer"
                      >
                        Generate
                      </button>
                    </form>
                  </div>

                  {/* ACTIVE KEYS INSTANCE CONTAINER */}
                  <div className="space-y-3.5">
                    <h4 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">
                      Active Access Keys ({session?.apiKeys.length || 0})
                    </h4>

                    <div className="space-y-2.5">
                      {session?.apiKeys && session.apiKeys.length > 0 ? (
                        session.apiKeys.map((keyObj) => (
                          <div 
                            key={keyObj.key}
                            id={`keyitem-${keyObj.key}`}
                            className={`p-3.5 rounded-xl border transition-all flex justify-between items-center gap-4 ${selectedApiKeyForTest === keyObj.key ? 'bg-sky-500/5 border-sky-400/30' : 'bg-slate-950/60 border-slate-855'}`}
                          >
                            <div className="space-y-1 text-xs">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-200">{keyObj.label}</span>
                                <span className="bg-slate-900 border border-slate-800 text-sky-400 px-1 rounded font-mono text-[8px]">{keyObj.callsCount} calls logged</span>
                              </div>
                              <span className="font-mono text-slate-500 text-[10px] tracking-wide block">{keyObj.key}</span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => setSelectedApiKeyForTest(keyObj.key)}
                                className={`text-[10px] font-bold px-2 px-2.5 py-1.5 cursor-pointer rounded-lg border transition-all ${selectedApiKeyForTest === keyObj.key ? 'bg-sky-500 border-transparent text-white' : 'bg-slate-900 border-slate-800 hover:border-slate-750 text-slate-350'}`}
                              >
                                Test live
                              </button>
                              <button
                                onClick={() => deleteApiKey(keyObj.key)}
                                className="text-slate-400 hover:text-red-400 hover:bg-red-500/10 p-1.5 rounded-lg border border-transparent hover:border-red-500/10 transition-all cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 rounded-xl border border-dashed border-slate-850 text-slate-500 text-xs font-medium">
                          No developer credentials mapped. Generate an API Key to begin database queries.
                        </div>
                      )}
                    </div>
                  </div>

                </div>

                {/* COLUMN 2: CODE SANDBOX SANDPIT TERMINAL (Righthand 7 columns) */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-bold text-slate-400 flex items-center gap-1.5">
                      <FileCode className="w-4 h-4 text-violet-400" />
                      Dynamic API Sandbox sandbox
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-500 font-medium">Selected:</span>
                      <span className="font-mono text-[10px] text-sky-400 font-bold bg-sky-950 px-2 py-0.5 rounded border border-sky-500/10">
                        {selectedApiKeyForTest ? selectedApiKeyForTest.slice(0, 15) + '...' : 'None Select'}
                      </span>
                    </div>
                  </div>

                  {/* SANDBOX CONTAINER TERMINAL */}
                  <div className="bg-slate-950 border border-slate-850 rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between min-h-[400px]">
                    
                    {/* Header bar controls */}
                    <div className="bg-slate-900 px-4 py-3 border-b border-slate-850 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-yellow-500"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                        <span className="text-[10px] font-mono text-slate-400 font-bold ml-2">sandbox-shell • API test zone</span>
                      </div>
                      
                      <button
                        id="sandbox-test-run-btn"
                        onClick={executeSandboxTest}
                        disabled={isTestingApi || !selectedApiKeyForTest}
                        className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-all shadow-md shadow-violet-600/10"
                      >
                        {isTestingApi ? 'Polling Gateway...' : 'Execute Live GET Query'}
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Code Container Output screen */}
                    <div className="p-4 flex-grow bg-[#05080f] font-mono text-[11px] leading-relaxed text-slate-350 min-h-[290px] overflow-auto max-h-[350px]">
                      {apiResponsePayload ? (
                        <pre className="whitespace-pre-wrap">{apiResponsePayload}</pre>
                      ) : (
                        <div className="space-y-4 text-slate-500">
                          <p>// Press "Execute Live GET Query" above to trigger a mock API handshake.</p>
                          <p>// The test gateway parses asset variables and returns clean developer payloads.</p>
                          <div className="pt-2 text-[10px] space-y-1 border-t border-slate-900">
                            <p className="font-bold text-slate-400 font-mono">Example Curl Request syntax:</p>
                            <p className="text-sky-300">curl -X GET "http://localhost:3000/api/v1/assets?api_key={selectedApiKeyForTest || 'YOUR_KEY_HERE'}"</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer bar */}
                    <div className="bg-slate-900 border-t border-slate-850 px-4.5 py-2.5 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>Response Signature status:</span>
                      {apiTestSuccess !== null && (
                        <span className={`font-bold flex items-center gap-1 ${apiTestSuccess ? 'text-emerald-400' : 'text-red-400'}`}>
                          ● {apiTestSuccess ? '200 OK SUCCESS' : 'CONNECTION FAIL'}
                        </span>
                      )}
                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>
        )}

      </main>

      {/* 4. MODALS OVERLAYS: ASSET DETAIL DRAWER WITH SECURITIES */}
      {selectedAsset && (
        <div className="fixed inset-0 bg-[#04060b]/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          
          <div className="bg-[#0b1220] border border-slate-800 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col md:flex-row relative">
            <button
              id="asset-detail-close-btn"
              onClick={() => setSelectedAsset(null)}
              className="absolute top-4 right-4 z-20 bg-slate-950/80 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 text-slate-400 hover:text-white p-2.5 rounded-full transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Visual media preview pane block */}
            <div className="w-full md:w-1/2 aspect-[4/3] md:aspect-auto bg-slate-950 relative flex items-center justify-center">
              
              {selectedAsset.type === 'video' ? (
                <video
                  id={`video-player-${selectedAsset.id}`}
                  src={selectedAsset.url}
                  poster={selectedAsset.thumbnailUrl}
                  controls
                  loop
                  autoPlay
                  className="w-full h-full object-cover"
                />
              ) : (
                <img 
                  src={selectedAsset.url} 
                  alt={selectedAsset.title} 
                  className="w-full h-full object-cover"
                />
              )}

              {/* Secure Watermark */}
              {selectedAsset.license === 'premium' && session?.subscription.tier !== 'premium' && (
                <div className="absolute inset-0 watermark-overlay flex flex-col items-center justify-center p-4 pointer-events-none text-center bg-slate-950/30">
                  <div className="bg-slate-900/90 border border-orange-500/30 px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs text-amber-400 backdrop-blur-sm">
                    <Lock className="w-3.5 h-3.5 animate-pulse" />
                    <span>Protected under VibeStock License Contract</span>
                  </div>
                </div>
              )}
            </div>

            {/* Detail context fields pane block */}
            <div className="w-full md:w-1/2 p-6.5 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-[#0b1220] to-[#080d19]">
              
              <div className="space-y-4.5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="bg-slate-900 text-sky-400 font-mono text-[9px] font-bold border border-sky-400/20 px-2.5 py-0.5 rounded tracking-wider uppercase">{selectedAsset.category}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{selectedAsset.fileSize} / {selectedAsset.resolution}</span>
                  </div>
                  <h3 className="text-xl font-display font-extrabold text-white mt-2 leading-tight">
                    {selectedAsset.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed mt-2">
                    {selectedAsset.description}
                  </p>
                </div>

                {/* Splicing Tags List */}
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-500">Indexed metadata tags</span>
                  <div className="flex flex-wrap gap-1">
                    {selectedAsset.tags.map((tag, i) => (
                      <span key={i} className="bg-slate-950 border border-slate-855 text-slate-300 text-[10px] px-2 py-0.5 rounded-md font-medium">#{tag}</span>
                    ))}
                  </div>
                </div>

                {/* Splicer information table */}
                <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 text-xs font-medium space-y-2.5">
                  <div className="flex justify-between items-center text-slate-405">
                    <span className="text-slate-500">Licensing cost tier</span>
                    {selectedAsset.license === 'premium' ? (
                      <span className="text-amber-400 font-bold flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Premium Membership Pro
                      </span>
                    ) : (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <Unlock className="w-3 h-3" /> Free standard domain
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center text-slate-405">
                    <span className="text-slate-500">Asset dimensions</span>
                    <span className="font-mono text-slate-300 text-[11px]">{selectedAsset.resolution}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-405">
                    <span className="text-slate-500">Download weights</span>
                    <span className="font-mono text-slate-300 text-[11px]">{selectedAsset.fileSize}</span>
                  </div>
                </div>

                {/* Downloader Result Area */}
                {downloadResult && (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs p-3.5 rounded-xl space-y-2">
                    <div className="flex items-center gap-1.5 font-bold">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>Licensing Session Registered successfully!</span>
                    </div>
                    <div className="text-[10px] text-slate-300 space-y-1 leading-relaxed font-mono">
                      <p>Token: <span className="text-emerald-300 font-bold">{downloadResult.token}</span></p>
                      <p>Filename: <span className="text-slate-400">{downloadResult.filename}</span></p>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal font-medium">Your browser has initiated download streams of the raw, un-watermarked high-resolution file directly.</p>
                  </div>
                )}

                {downloadError && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3.5 rounded-xl flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold">Authorisation failure</p>
                      <p className="text-[10px] text-slate-305 leading-normal">{downloadError}</p>
                    </div>
                  </div>
                )}

              </div>

              {/* Bottom buttons controller */}
              <div className="pt-5 border-t border-slate-850 flex flex-col gap-2">
                <button
                  id={`asset-download-btn-${selectedAsset.id}`}
                  onClick={() => triggerDownload(selectedAsset)}
                  disabled={isDownloading}
                  className={`w-full font-bold text-xs tracking-wide py-3 px-4 rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2 ${
                    selectedAsset.license === 'premium' && session?.subscription.tier !== 'premium'
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/10'
                      : 'bg-sky-500 hover:bg-sky-400 text-white shadow-lg shadow-sky-500/10'
                    }`}
                >
                  {isDownloading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                      Encrypting downline connection...
                    </>
                  ) : selectedAsset.license === 'premium' && session?.subscription.tier !== 'premium' ? (
                    <>
                      <CreditCard className="w-4 h-4" />
                      Unlock Single Asset Pro License ($15)
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      Secure Instant Download ({selectedAsset.fileSize})
                    </>
                  )}
                </button>
                
                {selectedAsset.license === 'premium' && session?.subscription.tier !== 'premium' && (
                  <button
                    onClick={() => {
                      setPaymentType('upgrade');
                      setShowPaymentModal(true);
                    }}
                    className="w-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                    Upgrade to Unlimited Premium Pro Access for $29/yr
                  </button>
                )}

                <p className="text-[9px] text-slate-500 text-center leading-normal font-medium mt-1">
                  By executing download triggers, you agree to our verified developer copyright distribution regulations.
                </p>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* 5. PAYMENTS / MEMBERSHIP UPGRADE Stripe-like Mock MODAL */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-[#04060b]/85 backdrop-blur-sm flex items-center justify-center p-4 z-55 animate-fade-in">
          
          <div className="bg-[#0b1220] border border-slate-820 rounded-3xl w-full max-w-md h-auto overflow-hidden shadow-2xl relative">
            <button
              onClick={() => { setShowPaymentModal(false); setPayingForAsset(null); setPaymentSuccess(false); resetCheckoutForm(); }}
              className="absolute top-4.5 right-4.5 z-20 bg-slate-950/80 hover:bg-slate-900 text-slate-450 hover:text-white p-2 rounded-full transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Card Modal Heading Header */}
            <div className="bg-gradient-to-r from-sky-600 via-indigo-600 to-violet-700 p-6 text-white text-center space-y-1.5 relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-16 bg-white/5 rounded-full blur-xl pointer-events-none"></div>
              
              <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-1 border border-white/20">
                <CreditCard className="w-5 h-5 text-sky-200" />
              </div>
              <h3 className="text-lg font-display font-black tracking-tight dialog-title">
                {paymentType === 'upgrade' ? 'Choose VibeStock Premium Pro' : 'Indivdual Asset License Checkout'}
              </h3>
              <p className="text-[11px] text-sky-200 leading-normal font-medium max-w-xs mx-auto">
                {paymentType === 'upgrade' 
                  ? 'Complete high-integrity multi-region payment to unlock unlimited high-res video and still image downloads.' 
                  : `Single license deployment checkouts for "${payingForAsset?.title}"`
                }
              </p>
            </div>

            {/* Core Card Payment form */}
            <div className="p-6.5 space-y-5 bg-[#0a101d]">
              {paymentSuccess ? (
                <div className="py-10 text-center space-y-3">
                  <div className="w-14 h-14 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20 flex items-center justify-center mx-auto scale-110 duration-500 glow-ring">
                    <Check className="w-8 h-8 font-extrabold" />
                  </div>
                  <h4 className="text-white font-display font-medium text-base">Payment Authed & Secured</h4>
                  <p className="text-slate-400 text-xs font-medium">ACH Settlement and token emission verified. Initiating download sequences...</p>
                </div>
              ) : (
                <form id="secure-payment-gateway-form" onSubmit={handleCheckoutPayment} className="space-y-4">
                  
                  {/* Total Invoicing detail */}
                  <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex items-center justify-between text-xs font-medium font-mono text-slate-350">
                    <span>Invoiced transaction amount:</span>
                    <span className="text-emerald-400 font-extrabold text-base">
                      {paymentType === 'upgrade' ? '$29.00 USD' : '$15.00 USD'}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <label id="lbl-pay-name" className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider" htmlFor="input-pay-name">Cardholder Full Name</label>
                    <input
                      id="input-pay-name"
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="e.g. Munadil Rahman"
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-sky-500 font-medium"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label id="lbl-pay-number" className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider" htmlFor="input-pay-number">Debit or Credit Card Number</label>
                    <div className="relative">
                      <input
                        id="input-pay-number"
                        type="text"
                        value={cardNumber}
                        onChange={(e) => handleCardNumberChange(e.target.value)}
                        placeholder="4111 2222 3333 4444"
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 pl-10 text-xs text-slate-200 outline-none focus:border-sky-500 font-mono tracking-wide"
                        maxLength={19}
                        required
                      />
                      <CreditCard className="w-4 h-4 text-slate-500 absolute left-3.5 top-3 pointer-events-none" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label id="lbl-pay-expiry" className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider" htmlFor="input-pay-expiry">Expiry Date</label>
                      <input
                        id="input-pay-expiry"
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => handleExpiryChange(e.target.value)}
                        placeholder="MM/YY"
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-sky-500 text-center font-mono"
                        maxLength={5}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label id="lbl-pay-cvv" className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider" htmlFor="input-pay-cvv">CVV / CVC Code</label>
                      <input
                        id="input-pay-cvv"
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 4))}
                        placeholder="•••"
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-sky-500 text-center font-mono"
                        maxLength={4}
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 pt-1 text-[10px] text-slate-500 font-medium leading-normal">
                    <Shield className="w-4.5 h-4.5 text-sky-500 shrink-0 mt-0.5" />
                    <span>Your transaction is routed over a 256-bit encrypted TLS pipeline. Card credentials are never recorded on standard storage frames.</span>
                  </div>

                  <button
                    id="secure-payment-submit-btn"
                    type="submit"
                    disabled={isProcessingPayment}
                    className="w-full bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 disabled:opacity-50 text-white font-bold text-xs tracking-wider py-3.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-sky-500/10 flex items-center justify-center gap-1.5"
                  >
                    {isProcessingPayment ? (
                      <>
                        <div className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Validating bank credentials...
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        Authorize Secure License Purchase
                      </>
                    )}
                  </button>

                </form>
              )}
            </div>

            {/* Footer notice lines */}
            <div className="bg-slate-900 border-t border-slate-850 px-6 py-4.5 text-center text-slate-500 text-[10px] leading-relaxed">
              <span className="font-semibold block text-slate-400 text-[11px] mb-0.5">VibeStock Merchant Authorization</span>
              <span>Need billing support? Contact licensing@vibestock.co for direct bank refunds.</span>
            </div>

          </div>

        </div>
      )}

      {/* 6. GLOBAL SIMULATOR FOOTER INDICATORS */}
      <footer className="bg-slate-950 py-10 px-6.5 text-slate-500 border-t border-slate-900 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <span className="font-display font-bold text-slate-400 block tracking-wider text-sm">VibeStock Creative Ecosystem</span>
            <p className="text-[11px] text-slate-600 max-w-sm mx-auto md:mx-0 leading-normal">
              A premium, high-integrity content delivery pipeline powered globally by real-time analytics telemetry, secure payment checkouts, and developer sandboxing.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-6 font-mono text-[10.5pt] md:text-[11px] pl-1 font-semibold text-slate-600">
            <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5 text-emerald-500" /> Payment Protection Verified</span>
            <span className="flex items-center gap-1"><Code className="w-3.5 h-3.5 text-sky-500" /> Authorized Open Developer Api Mode</span>
            <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5 text-indigo-500 font-bold" /> High-Res CDN Online</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
