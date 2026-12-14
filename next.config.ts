import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	// Image optimization settings
	images: {
		// Enable automatic image optimization
		unoptimized: false,
		qualities: [20, 75],
		// Product/category/review photos are served from Supabase Storage's public
		// object URLs, which next/image otherwise refuses to optimize as an
		// unconfigured remote host.
		remotePatterns: [
			{
				protocol: "https",
				hostname: "*.supabase.co",
				pathname: "/storage/v1/object/public/**",
			},
		],
		// Every upload gets a fresh randomUUID() path (see the storage upload
		// routes) and the old object is deleted on replace, so a cached image
		// URL never goes stale — it's safe (and much cheaper on Supabase's
		// Storage egress quota) to let next/image cache optimized variants for
		// a long time instead of the 60s default, which was forcing a re-fetch
		// from Supabase on almost every request.
		minimumCacheTTL: 31536000,
	},
	// Enable compression for static assets
	compress: true,
	async headers() {
		return [
			{
				source: "/sw.js",
				headers: [
					{
						key: "Content-Type",
						value: "application/javascript; charset=utf-8",
					},
					{
						key: "Cache-Control",
						value: "no-cache, no-store, must-revalidate",
					},
					{
						key: "Service-Worker-Allowed",
						value: "/",
					},
				],
			},
			{
				source: "/manifest.webmanifest",
				headers: [
					{
						key: "Cache-Control",
						value: "public, max-age=0, must-revalidate",
					},
				],
			},
		];
	},
	// The document generation module reads font files from disk at runtime
	// (@react-pdf/renderer embeds them into generated PDFs). Vercel's build-time
	// file tracer can't see that dynamic fs.readFileSync call, so the font
	// assets must be declared explicitly or they're missing in production.
	outputFileTracingIncludes: {
		"app/api/**/*": ["lib/documents/assets/fonts/**"],
	},
};

export default nextConfig;
