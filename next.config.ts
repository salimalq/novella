import type { NextConfig } from "next";

/**
 * Applied to every response.
 *
 * Note what is deliberately absent: a Content-Security-Policy with a real
 * `script-src`. Next injects its own inline hydration scripts, and the theme
 * script in the root layout runs inline before paint to avoid a flash of the
 * wrong theme — locking those down needs per-request nonces threaded through
 * `proxy.ts` and into every inline script. Shipping a CSP with
 * `'unsafe-inline'` would look like protection while providing none, so the
 * headers here are the ones that work without it.
 */
const securityHeaders = [
  // Stops the browser second-guessing our Content-Type — the vector behind
  // "upload a .jpg that is really a script" attacks.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // No framing at all: nothing here is meant to be embedded, and this is the
  // whole of the clickjacking surface.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  // Send the full URL only to ourselves; other origins see the origin alone.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The cover scanner opens the camera via an <input capture>, so `self` stays.
  // Everything else the app never asks for and therefore should not be able
  // to ask for if a script were ever injected.
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  // Ignored over plain HTTP, so it is safe to set unconditionally.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  // Hides the framework version from responses — free, and one less thing
  // pointing an automated scanner at a matching CVE list.
  poweredByHeader: false,

  images: {
    // Also a security control: without an allow-list the image optimizer will
    // fetch and re-serve arbitrary remote URLs on our behalf.
    remotePatterns: [
      { protocol: "https", hostname: "covers.openlibrary.org" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },

  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
