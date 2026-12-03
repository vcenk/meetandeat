import type { NextConfig } from "next";

// One year / one week in seconds — used for static-asset Cache-Control below.
const ONE_YEAR = 60 * 60 * 24 * 365; // 31_536_000
const ONE_WEEK = 60 * 60 * 24 * 7; //    604_800

const nextConfig: NextConfig = {
  images: {
    // Optimized `/_next/image` responses are cached for at least this long.
    // Next 16's default is only 4 hours, which forces frequent revalidation
    // requests (each one billed as a CDN request). Menu/food photos change
    // rarely, so a 1-week floor removes almost all repeat image requests.
    // Final Max-Age = max(minimumCacheTTL, upstream Cache-Control) — the
    // upstream headers() rule below sets the same window on the source files.
    // NOTE: the optimizer has no cache-busting; when you REPLACE a photo, give
    // it a new filename (or bump the query) so visitors see it before a week.
    minimumCacheTTL: ONE_WEEK,
  },

  // `headers()` is applied before the filesystem, so these rules set
  // Cache-Control on files served from `/public`. Without them Vercel's
  // default for public files is `public, max-age=0, must-revalidate`, which
  // disables browser caching entirely — every page view and navigation
  // re-requests every asset, inflating CDN request count. These rules let
  // browsers cache assets so repeat visits/navigations stop re-requesting.
  async headers() {
    return [
      {
        // Videos never change once published — cache hard for a year.
        source: "/videos/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: `public, max-age=${ONE_YEAR}, immutable`,
          },
        ],
      },
      {
        // Images (raw files + the upstream for /_next/image). One week lets
        // the occasional menu-photo update propagate without a year of stale
        // cache, while still eliminating the vast majority of repeat requests.
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: `public, max-age=${ONE_WEEK}, stale-while-revalidate=${ONE_WEEK}`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
