import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { readBearerOrHeader, safeEqualSecret } from '../../utils/http';

type RequireSecretOptions = {
  /** Env var that holds the expected secret, e.g. `SERVICES_API_KEY`. */
  envName: string;
  /** Header checked first, e.g. `x-services-api-key`. `Authorization: Bearer` is the fallback. */
  headerName: string;
};

/**
 * Builds middleware that requires a shared secret. Fails closed: when the env var is unset
 * every request gets `500` (never "open"), and a wrong or missing secret gets `401`.
 * Compares in constant time.
 */
export const createRequireSecretMiddleware = ({
  envName,
  headerName,
}: RequireSecretOptions): RequestHandler => {
  let warnedMissing = false;

  return (req: Request, res: Response, next: NextFunction): void => {
    const expected = process.env[envName]?.trim();
    if (!expected) {
      if (!warnedMissing) {
        warnedMissing = true;
        console.error(`❌ [security] ${envName} is not set; refusing requests until it is.`);
      }
      res.status(500).json({ success: false, error: 'Server is not configured' });
      return;
    }

    const provided = readBearerOrHeader(req, headerName);
    if (!provided || !safeEqualSecret(provided, expected)) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    next();
  };
};
