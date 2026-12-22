import next from 'eslint-config-next/core-web-vitals';
const config = [...next, { ignores: ['.next/**','.browsers/**','evidence/**','test-results/**','next-env.d.ts'] }];
export default config;
