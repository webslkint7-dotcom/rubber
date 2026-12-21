import cookieParser from 'cookie-parser';
import express from 'express';
import { corsMiddleware, helmetMiddleware } from './config/security.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimit.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { articlesRouter } from './modules/articles/articles.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { bookstoreRouter } from './modules/bookstore/bookstore.routes.js';
import { communityRouter } from './modules/community/community.routes.js';
import { directoryRouter } from './modules/directory/directory.routes.js';
import { searchRouter } from './modules/search/search.routes.js';
import { standardsRouter } from './modules/standards/standards.routes.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  // Behind Vercel's edge proxy, req.ip must come from X-Forwarded-For so rate limiting keys on the real client.
  if (process.env.VERCEL) app.set('trust proxy', 1);
  app.use(helmetMiddleware);
  app.use(corsMiddleware);
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  app.use('/api', apiRateLimiter);

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      service: 'rubber-platform-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/admin', adminRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/articles', articlesRouter);
  app.use('/api/bookstore', bookstoreRouter);
  app.use('/api/directory', directoryRouter);
  app.use('/api/search', searchRouter);
  app.use('/api/standards', standardsRouter);
  app.use('/api/community', communityRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

// Vercel's Express preset uses this file as the function entry and requires a default-exported app.
const app = createApp();

export default app;
