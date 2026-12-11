import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { productsRouter } from './server/routes/products';
import { ordersRouter } from './server/routes/orders';
import { viewerRouter } from './server/routes/viewer';
import { adminRouter } from './server/routes/admin';
import { authRouter } from './server/routes/auth';
import { pdfService } from './server/pdfService';
import { firebaseSync } from './server/firebaseSync';
import { db, PUBLIC_UPLOADS_DIR } from './server/db';
import {
  createRateLimiter,
  csrfOriginGuard,
  inputSanitizerMiddleware,
  startAutomatedBackupScheduler,
} from './server/security';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '6mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Comprehensive defensive security headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (isProd || req.secure || req.headers['x-forwarded-proto'] === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    if (req.path.startsWith('/api/admin') || req.path.startsWith('/api/auth')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      res.setHeader('Pragma', 'no-cache');
    }
    next();
  });

  // Serve admin-uploaded public assets (banners, product thumbnails, QR codes)
  app.use(
    '/uploads',
    express.static(PUBLIC_UPLOADS_DIR, {
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self' data:; style-src 'none'; script-src 'none'");
      },
    })
  );

  // API Input Sanitization, CSRF Origin Verification & Rate Limiting
  const generalApiLimiter = createRateLimiter({
    name: 'general-api',
    windowMs: 60 * 1000,
    maxRequests: 240,
  });
  const authApiLimiter = createRateLimiter({
    name: 'student-auth',
    windowMs: 15 * 60 * 1000,
    maxRequests: 35,
  });
  const checkoutApiLimiter = createRateLimiter({
    name: 'checkout-orders',
    windowMs: 15 * 60 * 1000,
    maxRequests: 30,
  });
  const viewerApiLimiter = createRateLimiter({
    name: 'pdf-viewer',
    windowMs: 5 * 60 * 1000,
    maxRequests: 80,
  });

  app.use('/api', inputSanitizerMiddleware);
  app.use('/api', csrfOriginGuard);
  app.use('/api', generalApiLimiter);

  // Basic request logger
  app.use((req, _res, next) => {
    if (req.path.startsWith('/api')) {
      console.log(`[API] ${req.method} ${req.path}`);
    }
    next();
  });

  // Start automated read-only database backup snapshots (never modifies live DB)
  startAutomatedBackupScheduler();

  // Initialize seed BCA Question Bank PDFs in private storage
  try {
    await pdfService.initializeSeedPdfs();
    console.log('Seed question bank PDFs initialized successfully in private storage.');
    // Realtime sync products, banners, packages, offers, and settings to Firebase Realtime Database
    Promise.all([
      firebaseSync.syncProducts(db.getProducts()),
      firebaseSync.syncBanners(db.getBanners()),
      firebaseSync.syncPackages(db.getPackages()),
      firebaseSync.syncOffers(db.getOffers()),
      firebaseSync.syncSiteSettings(db.getSiteSettings()),
      firebaseSync.syncEffectivePricing(db.getEffectivePackagePricing()),
    ]).catch((e) => {
      console.warn('Firebase RTDB boot sync warning:', e?.message || e);
    });
  } catch (err) {
    console.error('Error initializing seed question banks:', err);
  }

  // Mount API Routers with targeted rate limiters
  app.use('/api', productsRouter);
  app.use('/api/auth', authApiLimiter, authRouter);
  app.use('/api/checkout', checkoutApiLimiter, ordersRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/viewer', viewerApiLimiter, viewerRouter);
  app.use('/api/admin', adminRouter);

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'healthy',
      app: 'BCA STUDY POINT',
      timestamp: new Date().toISOString(),
    });
  });

  // Strict API 404 handler: ensures /api requests NEVER fall through to HTML or Vite
  app.all('/api/*', (req, res) => {
    res.status(404).json({
      success: false,
      error: 'ENDPOINT_NOT_FOUND',
      message: `API endpoint ${req.method} ${req.path} not found.`,
    });
  });

  // Global API error handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.path.startsWith('/api')) {
      console.error('[API Error]', err);
      const status = err.status || 500;
      return res.status(status).json({
        success: false,
        error: err.code || 'SERVER_ERROR',
        message: status >= 500 && isProd ? 'Internal server error occurred.' : err.message || 'Internal server error occurred.',
      });
    }
    next(err);
  });

  if (!isProd) {
    // Vite middleware for development
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        host: '0.0.0.0',
        port: PORT,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BCA STUDY POINT server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
