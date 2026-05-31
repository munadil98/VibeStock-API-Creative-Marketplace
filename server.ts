import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { fileURLToPath } from 'url';

// Resolve paths safely for ES Modules and CommonJS environments
const resolvedFilename = (typeof import.meta !== 'undefined' && import.meta.url)
  ? fileURLToPath(import.meta.url)
  : '';
const resolvedDirname = resolvedFilename ? path.dirname(resolvedFilename) : '';

// Initial Stock Library Data
let assets = [
  {
    id: 'stock-img-1',
    title: 'Code Matrix Canopy',
    description: 'High-tech terminal display glowing with cyber neon coding matrices and security scripts.',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1600&q=90',
    thumbnailUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80',
    category: 'Technology',
    license: 'premium',
    tags: ['code', 'cyber', 'terminal', 'security', 'neon'],
    orientation: 'landscape',
    contributorId: 'contrib-1',
    downloads: 142,
    views: 1845,
    createdAt: '2026-03-12T10:00:00Z',
    resolution: '6000 x 4000 px',
    fileSize: '8.4 MB'
  },
  {
    id: 'stock-img-2',
    title: 'Sunbeams Thru Canopy',
    description: 'Misty golden radiation of sunrise streaming into a dense mountain redwood pine forest.',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=90',
    thumbnailUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=600&q=80',
    category: 'Nature',
    license: 'free',
    tags: ['nature', 'sunlight', 'forest', 'morning', 'fog'],
    orientation: 'landscape',
    contributorId: 'contrib-1',
    downloads: 852,
    views: 3410,
    createdAt: '2026-04-05T08:30:00Z',
    resolution: '5760 x 3840 px',
    fileSize: '12.4 MB'
  },
  {
    id: 'stock-img-3',
    title: 'Modern Architecture Glass Grid',
    description: 'Reflective sky scraper panels towering elegantly into a clear cloudless morning blue sky.',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=90',
    thumbnailUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80',
    category: 'Architecture',
    license: 'premium',
    tags: ['glass', 'skyscraper', 'tower', 'office', 'modern'],
    orientation: 'portrait',
    contributorId: 'contrib-2',
    downloads: 98,
    views: 1102,
    createdAt: '2026-04-18T14:22:00Z',
    resolution: '4000 x 6000 px',
    fileSize: '7.1 MB'
  },
  {
    id: 'stock-img-4',
    title: 'Vibrant Paint Confluence',
    description: 'Vivid splashes of blue, red, and yellow paints intermingling in a beautiful chaotic macro vortex.',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1600&q=90',
    thumbnailUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=600&q=80',
    category: 'Abstract',
    license: 'free',
    tags: ['paint', 'color', 'macro', 'chaos', 'vibrant'],
    orientation: 'square',
    contributorId: 'contrib-3',
    downloads: 1243,
    views: 5932,
    createdAt: '2026-05-01T09:12:00Z',
    resolution: '3000 x 3000 px',
    fileSize: '5.2 MB'
  },
  {
    id: 'stock-img-5',
    title: 'Corporate Brainstorm',
    description: 'Diverse workspace professionals working with post-its and digital tablets around a table.',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=90',
    thumbnailUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
    category: 'People',
    license: 'premium',
    tags: ['people', 'team', 'office', 'career', 'collaboration'],
    orientation: 'landscape',
    contributorId: 'contrib-2',
    downloads: 154,
    views: 1290,
    createdAt: '2026-05-10T11:45:00Z',
    resolution: '5184 x 3456 px',
    fileSize: '9.8 MB'
  },
  {
    id: 'stock-img-6',
    title: 'Golden Gate Sunset',
    description: 'Breathtaking high-altitude sunset perspective of the iconic suspension bridge in orange mist.',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=1600&q=90',
    thumbnailUrl: 'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=600&q=80',
    category: 'Architecture',
    license: 'free',
    tags: ['bridge', 'highway', 'sunset', 'san francisco', 'landmarks'],
    orientation: 'landscape',
    contributorId: 'contrib-1',
    downloads: 1599,
    views: 7422,
    createdAt: '2026-05-15T18:10:00Z',
    resolution: '6000 x 4000 px',
    fileSize: '15.3 MB'
  },
  {
    id: 'stock-video-1',
    title: 'Sunlit Forest Stream Flow',
    description: 'Charming real-time cinematic loop of clear water bubbling over rocks amidst lush golden leaves.',
    type: 'video',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&q=80',
    category: 'Nature',
    license: 'free',
    tags: ['stream', 'forest', 'water', 'luxurious', 'flow'],
    orientation: 'landscape',
    contributorId: 'contrib-3',
    downloads: 631,
    views: 2210,
    createdAt: '2026-05-18T06:05:00Z',
    resolution: '1920 x 1080 (HD)',
    duration: '0:18',
    fileSize: '29.3 MB'
  },
  {
    id: 'stock-video-2',
    title: 'Nebula Space Flight Loop',
    description: 'Mesmerizing computer-generated trip through deep space glowing cosmic dust and stellar clusters.',
    type: 'video',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-background-1611-large.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=600&q=80',
    category: 'Abstract',
    license: 'premium',
    tags: ['galaxy', 'nebula', 'space', 'cinematic', 'stars'],
    orientation: 'landscape',
    contributorId: 'contrib-4',
    downloads: 240,
    views: 1722,
    createdAt: '2026-05-20T21:40:00Z',
    resolution: '1920 x 1080 (HD)',
    duration: '0:15',
    fileSize: '18.1 MB'
  },
  {
    id: 'stock-video-3',
    title: 'Surreal Underwater Light Shafts',
    description: 'Prismatic, undulating light rays piercing into a deep crystal ocean, pristine loop.',
    type: 'video',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-underwater-light-beams-background-loop-32219-large.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1472214222541-d510753a4907?auto=format&fit=crop&w=600&q=80',
    category: 'Nature',
    license: 'premium',
    tags: ['ocean', 'underwater', 'sunshine', 'marine', 'caustic'],
    orientation: 'landscape',
    contributorId: 'contrib-4',
    downloads: 185,
    views: 1259,
    createdAt: '2026-05-22T13:12:00Z',
    resolution: '1920 x 1080 (HD)',
    duration: '0:22',
    fileSize: '34.8 MB'
  },
  {
    id: 'stock-video-4',
    title: 'High-Altitude Shoreline Waves',
    description: 'Mesmerizing overhead drone sequence of massive ocean waves crashing on dark volcanic sand.',
    type: 'video',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-waves-crashing-on-rocks-from-above-3174-large.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=600&q=80',
    category: 'Nature',
    license: 'free',
    tags: ['beach', 'waves', 'drone', 'aerial', 'rocks'],
    orientation: 'landscape',
    contributorId: 'contrib-3',
    downloads: 902,
    views: 3108,
    createdAt: '2026-05-25T15:20:00Z',
    resolution: '1920 x 1080 (HD)',
    duration: '0:14',
    fileSize: '24.5 MB'
  }
];

// Developer API Keys Setup
let developerKeys = [
  {
    key: 'vt_live_9a7c3b2e51',
    label: 'Production Web App Key',
    createdAt: '2026-05-28T09:15:00Z',
    callsCount: 428
  },
  {
    key: 'vt_test_4f8d2a6b10',
    label: 'Sandbox Environment Key',
    createdAt: '2026-05-29T10:30:00Z',
    callsCount: 15
  }
];

// User Session Status
let userSession = {
  userId: 'user-standard',
  name: 'Munadil Rahman',
  email: 'munadil98@gmail.com',
  subscription: {
    tier: 'free',
    status: 'none'
  }
};

// Activity log for analytics
let transactionLogs = [
  { id: 'tx-1', assetId: 'stock-img-1', assetTitle: 'Code Matrix Canopy', type: 'download', license: 'premium', amount: 15.00, timestamp: '2026-05-31T11:20:00Z', location: 'United States' },
  { id: 'tx-2', assetId: 'stock-img-3', assetTitle: 'Modern Architecture Glass Grid', type: 'download', license: 'premium', amount: 15.00, timestamp: '2026-05-31T09:40:00Z', location: 'United Kingdom' },
  { id: 'tx-3', assetId: 'stock-video-2', title: 'Nebula Space Flight Loop', type: 'subscription', license: 'premium', amount: 29.00, timestamp: '2026-05-30T22:15:00Z', location: 'Germany' },
  { id: 'tx-4', assetId: 'stock-img-2', assetTitle: 'Sunbeams Thru Canopy', type: 'download', license: 'free', amount: 0.00, timestamp: '2026-05-30T17:11:00Z', location: 'Canada' },
  { id: 'tx-5', assetId: 'stock-video-3', assetTitle: 'Surreal Underwater Light Shafts', type: 'download', license: 'premium', amount: 25.00, timestamp: '2026-05-30T14:05:00Z', location: 'Australia' }
];

// Adapter function to fetch high resolution media from Pexels in real-time
async function fetchPexelsAssets(
  query: string,
  type: string,
  orientation: string,
  category: string,
  pexelsApiKey: string
): Promise<any[]> {
  const pexelsAssets: any[] = [];
  const headers = { 'Authorization': pexelsApiKey };
  let searchQuery = query || (category !== 'all' ? category : 'creative');

  try {
    // 1. Photo Catalog Pipeline
    if (type === 'all' || type === 'image') {
      const url = query || category !== 'all'
        ? `https://api.pexels.com/v1/search?query=${encodeURIComponent(searchQuery)}&per_page=12${orientation !== 'all' ? `&orientation=${orientation}` : ''}`
        : `https://api.pexels.com/v1/curated?per_page=12`;

      const res = await fetch(url, { headers });
      if (res.ok) {
        const data = await res.json() as any;
        if (data.photos && Array.isArray(data.photos)) {
          data.photos.forEach((photo: any) => {
            pexelsAssets.push({
              id: `pexels-img-${photo.id}`,
              title: photo.alt || `Photo by ${photo.photographer}`,
              description: `A stunning high-resolution stock photo captured by ${photo.photographer}. Available for download in custom resolutions under verified licensing.`,
              type: 'image',
              url: photo.src.original,
              thumbnailUrl: photo.src.large || photo.src.medium,
              category: category !== 'all' ? category : 'Photography',
              license: 'free',
              tags: photo.alt ? photo.alt.toLowerCase().split(' ') : ['pexels', 'photography'],
              orientation: photo.width > photo.height ? 'landscape' : (photo.height > photo.width ? 'portrait' : 'square'),
              contributorId: `pexels-${photo.photographer_id}`,
              downloads: Math.floor(Math.random() * 800 + 100),
              views: Math.floor(Math.random() * 5000 + 1200),
              createdAt: new Date().toISOString(),
              resolution: `${photo.width} x ${photo.height} px`,
              fileSize: '8.2 MB'
            });
          });
        }
      }
    }

    // 2. Video Footage Loop Pipeline
    if (type === 'all' || type === 'video') {
      const url = query || category !== 'all'
        ? `https://api.pexels.com/videos/search?query=${encodeURIComponent(searchQuery)}&per_page=12${orientation !== 'all' ? `&orientation=${orientation}` : ''}`
        : `https://api.pexels.com/videos/popular?per_page=12`;

      const res = await fetch(url, { headers });
      if (res.ok) {
        const data = await res.json() as any;
        if (data.videos && Array.isArray(data.videos)) {
          data.videos.forEach((video: any) => {
            const videoFile = video.video_files.find((f: any) => f.file_type === 'video/mp4' && f.quality === 'hd')
              || video.video_files.find((f: any) => f.file_type === 'video/mp4')
              || video.video_files[0];

            if (videoFile) {
              pexelsAssets.push({
                id: `pexels-video-${video.id}`,
                title: `${video.url.split('/').filter(Boolean).pop()?.replace(/-/g, ' ') || 'Cinematic Loop'}`,
                description: `A high-definition royalty-free stock footage loop by ${video.user.name}. Perfect for web backgrounds and creative visual designs.`,
                type: 'video',
                url: videoFile.link,
                thumbnailUrl: video.image,
                category: category !== 'all' ? category : 'Cinematic',
                license: 'free',
                tags: ['pexels', 'footage', 'clip'],
                orientation: video.width > video.height ? 'landscape' : (video.height > video.width ? 'portrait' : 'square'),
                contributorId: `pexels-${video.user.id}`,
                downloads: Math.floor(Math.random() * 400 + 40),
                views: Math.floor(Math.random() * 2500 + 600),
                createdAt: new Date().toISOString(),
                resolution: `${video.width} x ${video.height} px`,
                duration: `0:${video.duration < 10 ? '0' + video.duration : video.duration}`,
                fileSize: '18.4 MB'
              });
            }
          });
        }
      }
    }
  } catch (err) {
    console.error('Handshake with Pexels API encountered errors', err);
  }

  return pexelsAssets;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API 1: Fetch Stock Assets with Filters
  app.get('/api/assets', async (req, res) => {
    const { query, type, category, license, orientation } = req.query;
    const pexelsKey = (process.env.PEXELS_API_KEY || req.headers['x-pexels-key']) as string;
    
    let filtered = [...assets];

    if (pexelsKey && pexelsKey.trim().length > 0) {
      const pexelsItems = await fetchPexelsAssets(
        String(query || ''),
        String(type || 'all'),
        String(orientation || 'all'),
        String(category || 'all'),
        pexelsKey
      );
      filtered = [...pexelsItems, ...filtered];
    }

    if (query) {
      const q = String(query).toLowerCase();
      filtered = filtered.filter(item => 
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some(tag => tag.toLowerCase().includes(q))
      );
    }

    if (type && type !== 'all') {
      filtered = filtered.filter(item => item.type === type);
    }

    if (category && category !== 'all') {
      const catLower = String(category).toLowerCase();
      filtered = filtered.filter(item => item.category.toLowerCase() === catLower);
    }

    if (license && license !== 'all') {
      filtered = filtered.filter(item => item.license === license);
    }

    if (orientation && orientation !== 'all') {
      filtered = filtered.filter(item => item.orientation === orientation);
    }

    res.json(filtered);
  });

  // API 2: Add New Asset (Contributor upload pipeline)
  app.post('/api/assets', (req, res) => {
    const { title, description, type, category, license, orientation, url, tags, duration, resolution, fileSize } = req.body;
    
    if (!title || !description || !type || !category || !license || !url) {
      return res.status(400).json({ error: 'Missing required metadata properties' });
    }

    const defaultThumbs: Record<string, string> = {
      image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=600&q=80',
      video: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&q=80'
    };

    const newAsset = {
      id: `contributed-${Date.now()}`,
      title,
      description,
      type: type as 'image' | 'video',
      url,
      thumbnailUrl: type === 'video' ? defaultThumbs.video : url,
      category,
      license: license as 'free' | 'premium',
      tags: tags && Array.isArray(tags) ? tags : ['contributed', category.toLowerCase()],
      orientation: (orientation || 'landscape') as 'landscape' | 'portrait' | 'square',
      contributorId: 'contrib-user', // Simulated connected contributor profile
      downloads: 0,
      views: 0,
      createdAt: new Date().toISOString(),
      resolution: resolution || (type === 'image' ? '5472 x 3648 px' : '1920 x 1080 (HD)'),
      duration: type === 'video' ? (duration || '0:12') : undefined,
      fileSize: fileSize || (type === 'image' ? '6.5 MB' : '18.4 MB')
    };

    assets.unshift(newAsset);
    res.status(201).json(newAsset);
  });

  // API 3: User Profiles & Subscriptions
  app.get('/api/session', (req, res) => {
    res.json({
      ...userSession,
      apiKeys: developerKeys,
      pexelsKeyConfigured: !!(process.env.PEXELS_API_KEY && process.env.PEXELS_API_KEY.trim())
    });
  });

  app.post('/api/subscribe', (req, res) => {
    const { plan, source } = req.body;
    if (plan === 'premium') {
      userSession.subscription = {
        tier: 'premium',
        status: 'active',
        // Expires 1 year from now
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
      } as any;

      // Log subscription sale
      transactionLogs.unshift({
        id: `tx-${Date.now()}`,
        assetId: 'subscription-premium',
        assetTitle: 'VibeStock Pro Membership',
        type: 'subscription',
        license: 'premium',
        amount: 29.00,
        timestamp: new Date().toISOString(),
        location: source || 'User Checkout Gate'
      });
      return res.json({ success: true, session: userSession });
    }
    res.status(400).json({ error: 'Invalid plan choice' });
  });

  app.post('/api/subscribe/cancel', (req, res) => {
    userSession.subscription = {
      tier: 'free',
      status: 'none'
    };
    res.json({ success: true, session: userSession });
  });

  // API 4: Register dynamic asset views \& downloads
  app.post('/api/assets/:id/view', (req, res) => {
    const { id } = req.params;
    const target = assets.find(a => a.id === id);
    if (target) {
      target.views += 1;
      return res.json({ success: true, views: target.views });
    }
    res.status(404).json({ error: 'Asset not found' });
  });

  app.post('/api/assets/:id/download', (req, res) => {
    const { id } = req.params;
    const target = assets.find(a => a.id === id);
    if (!target) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    if (target.license === 'premium' && userSession.subscription.tier !== 'premium') {
      return res.status(403).json({ error: 'Premium asset requires membership license.' });
    }

    target.downloads += 1;

    // Log download transaction
    transactionLogs.unshift({
      id: `tx-${Date.now()}`,
      assetId: target.id,
      assetTitle: target.title,
      type: 'download',
      license: target.license,
      amount: target.license === 'premium' ? 15.00 : 0.00,
      timestamp: new Date().toISOString(),
      location: ['Germany', 'USA', 'UK', 'Australia', 'Japan', 'Canada', 'Singapore'][Math.floor(Math.random() * 7)]
    });

    // Provide pseudo secure token links
    res.json({
      success: true,
      downloads: target.downloads,
      downloadUrl: target.url,
      token: `dl-tok-secure-${Buffer.from(id + Date.now()).toString('base64').substring(0, 16)}`,
      filename: `${target.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${target.type === 'video' ? 'hd.mp4' : 'high-res.jpg'}`
    });
  });

  // API 5: Real-time Analytics Calculations
  app.get('/api/contributor/analytics', (req, res) => {
    // Computes aggregate stats dynamically based on all user actions
    const totalViews = assets.reduce((sum, a) => sum + a.views, 0);
    const totalDownloads = assets.reduce((sum, a) => sum + a.downloads, 0);
    
    // Total licensing royalty calculated dynamically: Premium assets earn $15 per download
    const totalEarnings = transactionLogs.reduce((sum, log) => sum + log.amount, 0);

    // Dynamic month tracker
    const months = [
      { month: 'Jan', downloads: 140, earnings: 1800, views: 9000 },
      { month: 'Feb', downloads: 185, earnings: 2400, views: 11000 },
      { month: 'Mar', downloads: 290, earnings: 3800, views: 18000 },
      { month: 'Apr', downloads: 410, earnings: 5120, views: 24000 },
      { month: 'May', downloads: totalDownloads, earnings: totalEarnings, views: totalViews }
    ];

    const topPerformingAssets = [...assets]
      .map(a => ({
        assetId: a.id,
        title: a.title,
        type: a.type as 'image' | 'video',
        downloads: a.downloads,
        earnings: a.license === 'premium' ? a.downloads * 15 : 0,
        views: a.views,
        thumbnailUrl: a.thumbnailUrl
      }))
      .sort((a, b) => b.downloads - a.downloads)
      .slice(0, 5);

    res.json({
      totalEarnings,
      totalDownloads,
      totalViews,
      months,
      recentActivity: transactionLogs.slice(0, 10),
      topPerformingAssets
    });
  });

  // API 6: Developer Key Management Flow
  app.post('/api/keys', (req, res) => {
    const { label } = req.body;
    if (!label) return res.status(400).json({ error: 'Label name is required' });

    const newKey = {
      key: `vt_live_${Math.random().toString(36).substring(2, 12)}`,
      label,
      createdAt: new Date().toISOString(),
      callsCount: 0
    };

    developerKeys.push(newKey);
    res.json(newKey);
  });

  app.delete('/api/keys/:key', (req, res) => {
    const { key } = req.params;
    developerKeys = developerKeys.filter(k => k.key !== key);
    res.json({ success: true, key });
  });

  // API 7: Real Developer API Gateway (The "Direct Asset Integration endpoint")
  // Requires search parameter api_key inside query or header
  app.get('/api/v1/assets', (req, res) => {
    const apiKey = (req.query.api_key || req.headers['authorization']?.slice(7)) as string;

    if (!apiKey) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized: Missing Developer API Key. Access the Dev zone inside the dashboard.'
      });
    }

    const keyConfig = developerKeys.find(k => k.key === apiKey);
    if (!keyConfig) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: Invalid key provided.'
      });
    }

    // Increment API tracking metric
    keyConfig.callsCount += 1;

    // Filter properties to match developer spec (clean json without internal admin stats)
    const cleanRepo = assets.map(item => ({
      id: item.id,
      title: item.title,
      description: item.description,
      type: item.type,
      category: item.category,
      licenseMode: item.license,
      tags: item.tags,
      formatOrientation: item.orientation,
      aspectResolution: item.resolution,
      fileSize: item.fileSize,
      mediaUrl: item.url,
      previewUrl: item.thumbnailUrl
    }));

    res.json({
      success: true,
      apiKeyLabel: keyConfig.label,
      totalAssetsCount: cleanRepo.length,
      timestamp: new Date().toISOString(),
      data: cleanRepo
    });
  });

  // Serve static UI assets
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[VibeStock API Server] running globally on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to initiate full-stack server sequence', err);
});
