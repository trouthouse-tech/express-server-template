/**
 * Start Server
 * Initializes and starts the Express server
 */

import { Express } from 'express';

type ServerConfig = {
  port: number;
  /** Defaults to loopback; the project dispatcher proxies to it (ADR 011). */
  host?: string;
  environment: string;
};

export const startServer = (app: Express, config: ServerConfig): void => {
  const { port, environment, host = '127.0.0.1' } = config;

  app.listen(port, host, () => {
    console.log('');
    console.log('='.repeat(50));
    console.log(`🚀 TroutHouseTech Express Server`);
    console.log('='.repeat(50));
    console.log(`Environment: ${environment}`);
    console.log(`Listening: http://${host}:${port}`);
    console.log(`URL: http://localhost:${port}`);
    console.log(`Health Check: http://localhost:${port}/api/health`);
    console.log('='.repeat(50));
    console.log('');
  });
};
