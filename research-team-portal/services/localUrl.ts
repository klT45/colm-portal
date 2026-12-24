const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);

export const isLocalHost = (hostname: string) => LOCAL_HOSTS.has(hostname);

export const isLocalServiceUrl = (value: string) => {
  try {
    const url = new URL(value);
    return /^https?:$/i.test(url.protocol) && isLocalHost(url.hostname);
  } catch {
    return false;
  }
};

export const shouldUseCurrentOriginForLocalServices = () => {
  if (typeof window === 'undefined') return false;
  return !isLocalHost(window.location.hostname);
};

export const rewriteLocalServiceUrl = (value: string, portPathMap: Record<string, string>) => {
  if (!shouldUseCurrentOriginForLocalServices()) return value;

  try {
    const url = new URL(value);
    if (!/^https?:$/i.test(url.protocol) || !isLocalHost(url.hostname)) {
      return value;
    }

    const prefix = portPathMap[url.port || ''];
    if (!prefix) return value;

    const normalizedPrefix = prefix.endsWith('/') ? prefix.slice(0, -1) : prefix;
    const normalizedPath = url.pathname.startsWith('/') ? url.pathname : `/${url.pathname}`;
    return `${normalizedPrefix}${normalizedPath}${url.search}${url.hash}`;
  } catch {
    return value;
  }
};
