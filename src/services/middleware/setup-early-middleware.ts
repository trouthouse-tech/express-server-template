/**
 * Setup Early Middleware
 * Security headers, CORS allowlist, and size-limited body parsing.
 */

import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { parseCorsOrigins } from '../../utils/http';

const DEFAULT_BODY_LIMIT = '100kb';

export const setupEarlyMiddleware = (app: Express): void => {
  app.disable('x-powered-by');
  app.use(helmet());

  // CORS: only origins listed in CORS_ALLOWED_ORIGINS may call this API from a browser.
  // Requests without an Origin header (server-to-server, curl) are unaffected.
  const allowedOrigins = parseCorsOrigins(process.env.CORS_ALLOWED_ORIGINS);
  if (allowedOrigins.length === 0) {
    console.warn('⚠️ [cors] CORS_ALLOWED_ORIGINS is empty; browsers on other origins are blocked.');
  }
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        callback(null, allowedOrigins.includes(origin.replace(/\/+$/, '')));
      },
    }),
  );

  const bodyLimit = process.env.JSON_BODY_LIMIT?.trim() || DEFAULT_BODY_LIMIT;
  app.use(express.json({ limit: bodyLimit }));
  app.use(express.urlencoded({ extended: true, limit: bodyLimit }));
};
