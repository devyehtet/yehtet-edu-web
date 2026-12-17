import type { NextConfig } from 'next';

/*
 * Every page is static: `npm run build` writes plain files to `out/`, which any web host can serve.
 * Burmese and English each have their own root layout, so the 404 page is app/global-not-found.tsx.
 */
const nextConfig: NextConfig = { output: 'export', trailingSlash: true, devIndicators: false, agentRules: false, experimental: { globalNotFound: true, agentUpgrade: false } };

export default nextConfig;
