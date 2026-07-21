export const getRouteParam = (value: string | string[] | undefined, field = 'id'): string => {
  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value) && value.length > 0) {
    return value[0];
  }

  throw new Error(`Missing route parameter: ${field}`);
};
