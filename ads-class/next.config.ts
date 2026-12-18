import type { NextConfig } from 'next';

/*
 * Pages are still built ahead of time, but they are served by Next.js on Vercel so that proxy.ts can keep
 * the lessons for signed-in learners. Accounts are checked with Supabase; see .env.example for the settings.
 * Burmese and English each have their own root layout, so the 404 page is app/global-not-found.tsx.
 */
const nextConfig: NextConfig = { trailingSlash: true, devIndicators: false, agentRules: false, experimental: { globalNotFound: true, agentUpgrade: false } };

export default nextConfig;
