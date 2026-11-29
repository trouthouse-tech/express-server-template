/**
 * Setup Error Handling Middleware
 * Handles errors and sends appropriate responses
 */

import { Express, Request, Response, NextFunction } from 'express';

export const setupErrorHandling = (app: Express): void => {
  // 404 handler - must be after all routes
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: 'Not Found',
      message: `Cannot ${req.method} ${req.path}`,
    });
  });

  // Global error handler: log the details, never send them to the caller.
  app.use((err: Error & { status?: number; type?: string }, req: Request, res: Response, _next: NextFunction) => {
    console.error('❌ Error:', err);

    if (err.type === 'entity.too.large') {
      res.status(413).json({ success: false, error: 'Request body too large' });
      return;
    }
    if (err.type === 'entity.parse.failed') {
      res.status(400).json({ success: false, error: 'Invalid JSON body' });
      return;
    }

    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  });
};
