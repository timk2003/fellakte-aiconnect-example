const policy = [
  "default-src 'self'", "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''),
  "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "connect-src 'self'",
  "object-src 'none'", "frame-ancestors 'none'", "base-uri 'none'", "form-action 'self'"
].join('; ');
const config = { turbopack: {root:import.meta.dirname}, poweredByHeader: false, async headers() {return [{source:'/:path*',headers:[{key:'Content-Security-Policy',value:policy},{key:'Referrer-Policy',value:'no-referrer'}]}]} };
export default config;
