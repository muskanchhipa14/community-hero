import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { apiRouter } from './server/routes';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Crucial middleware: parse JSON with larger limit for base64 camera image uploads
  app.use(express.json({ limit: '12mb' }));
  app.use(express.urlencoded({ limit: '12mb', extended: true }));

  // Mount backend API routes first
  app.use('/api', apiRouter);

  // Configure environment-specific file-serving
  if (process.env.NODE_ENV !== 'production') {
    console.log('[Dev Mode]: Injecting Vite development server middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('[Prod Mode]: Serving pre-compiled static frontend assets from dist/...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server Ready]: Running on port ${PORT}`);
    console.log(`Click preview or open: https://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Startup Failure]: Server failed to boot:', err);
});
