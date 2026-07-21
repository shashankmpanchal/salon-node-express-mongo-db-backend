import type { Application, NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import hpp from 'hpp';
import mongoSanitize from 'mongo-sanitize';

const xssCharacters: Record<string, string> = {
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '`': '&#x60;'
};

const sanitizeValue = (value: unknown): unknown => {
  if (typeof value === 'string') {
    return value.replace(/[<>"'`]/g, (character) => xssCharacters[character] ?? character);
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).reduce<Record<string, unknown>>(
      (sanitized, [key, entryValue]) => {
        sanitized[key] = sanitizeValue(entryValue);
        return sanitized;
      },
      {}
    );
  }

  return value;
};

const sanitizeObject = (value: unknown): unknown => {
  if (!value || typeof value !== 'object') return value;
  return mongoSanitize(sanitizeValue(value));
};

const setRequestValue = (req: Request, property: 'body' | 'params' | 'query', value: unknown) => {
  Object.defineProperty(req, property, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
};

export const applySecurityMiddleware = (app: Application) => {
  app.use(helmet());
  app.use(hpp());
  app.use((req: Request, _res: Response, next: NextFunction) => {
    setRequestValue(req, 'body', sanitizeObject(req.body));
    setRequestValue(req, 'params', sanitizeObject(req.params));
    setRequestValue(req, 'query', sanitizeObject(req.query));
    next();
  });
};
