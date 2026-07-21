import app from './app.js';
import { connectDB } from './src/database/mongoose.js';
import { env } from './src/config/env.js';
import { startBookingCompletionScheduler } from './src/schedulers/bookingCompletion.scheduler.js';
import { logger } from './src/utils/logger.js';

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    const bookingScheduler = startBookingCompletionScheduler();

    const server = app.listen(env.PORT, () => {
      logger.info(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    });

    const shutdown = (signal: NodeJS.Signals): void => {
      logger.info(`${signal} received. Shutting down gracefully.`);
      clearInterval(bookingScheduler);
      server.close(() => {
        logger.info('HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    const err = error as Error;
    logger.error(`Server startup failed: ${err.message}`, { stack: err.stack });
    process.exit(1);
  }
};

process.on('unhandledRejection', (error: unknown) => {
  const err = error as Error;
  logger.error(`Unhandled rejection: ${err.message}`, { stack: err.stack });
  process.exit(1);
});

process.on('uncaughtException', (error: Error) => {
  logger.error(`Uncaught exception: ${error.message}`, { stack: error.stack });
  process.exit(1);
});

void startServer();
