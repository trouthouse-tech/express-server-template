import type { Request } from 'express';

/**
 * Returns the value of `headerName`, or the `Authorization: Bearer` token when the header is absent.
 */
export const readBearerOrHeader = (req: Request, headerName: string): string | null => {
  const fromHeader = req.headers[headerName.toLowerCase()];
  if (typeof fromHeader === 'string' && fromHeader.trim()) {
    return fromHeader.trim();
  }
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    const token = auth.slice('Bearer '.length).trim();
    return token || null;
  }
  return null;
};
