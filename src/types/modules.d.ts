declare module 'mongo-sanitize' {
  function sanitize<T>(value: T): T;
  export default sanitize;
}

declare module 'xss-clean' {
  import type { RequestHandler } from 'express';
  const xssClean: () => RequestHandler;
  export default xssClean;
}
