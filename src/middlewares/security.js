import helmet from 'helmet';
import hpp from 'hpp';
import mongoSanitize from 'mongo-sanitize';

const xssCharacters = {
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '`': '&#x60;'
};

const sanitizeValue = (value) => {
  if (typeof value === 'string') {
    return value.replace(/[<>"'`]/g, (character) => xssCharacters[character]);
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value && typeof value === 'object') {
    return Object.entries(value).reduce((sanitized, [key, entryValue]) => {
      sanitized[key] = sanitizeValue(entryValue);
      return sanitized;
    }, {});
  }

  return value;
};

const sanitizeObject = (value) => {
  if (!value || typeof value !== 'object') return value;
  return mongoSanitize(sanitizeValue(value));
};

const setRequestValue = (req, property, value) => {
  Object.defineProperty(req, property, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
};

export const applySecurityMiddleware = (app) => {
  app.use(helmet());
  app.use(hpp());
  app.use((req, _res, next) => {
    setRequestValue(req, 'body', sanitizeObject(req.body));
    setRequestValue(req, 'params', sanitizeObject(req.params));
    setRequestValue(req, 'query', sanitizeObject(req.query));
    next();
  });
};
