import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
	return {
		id: "/",
		name: "Global Handcrafts AS - Authentic Handcrafted Treasures",
		short_name: "Global Handcrafts",
		description: "Authentic handcrafted temples, pooja items, traditional clothing, and mandaps delivered across Norway and Europe.",
		start_url: "/?source=pwa",
		scope: "/",
		display: "standalone",
		display_override: ["window-controls-overlay", "standalone", "minimal-ui"],
		orientation: "portrait-primary",
		background_color: "#fff8eb",
		theme_color: "#1b365d",
		categories: ["shopping", "lifestyle"],
		icons: [
			{
				src: "/images/android-chrome-192x192.png",
				sizes: "192x192",
				type: "image/png",
				purpose: "any",
			},
			{
				src: "/images/android-chrome-192x192.png",
				sizes: "192x192",
				type: "image/png",
				purpose: "maskable",
			},
			{
				src: "/images/android-chrome-512x512.png",
				sizes: "512x512",
				type: "image/png",
				purpose: "any",
			},
			{
				src: "/images/android-chrome-512x512.png",
				sizes: "512x512",
				type: "image/png",
				purpose: "maskable",
			},
			{
				src: "/images/apple-touch-icon.png",
				sizes: "180x180",
				type: "image/png",
			},
		],
		shortcuts: [
			{
				name: "Shop All Products",
				short_name: "Shop",
				description: "Browse handcrafted temples, pooja items, and traditional clothing",
				url: "/shop",
				icons: [{ src: "/images/android-chrome-192x192.png", sizes: "192x192", type: "image/png" }],
			},
			{
				name: "Browse Categories",
				short_name: "Categories",
				description: "Explore collections by category",
				url: "/categories",
				icons: [{ src: "/images/android-chrome-192x192.png", sizes: "192x192", type: "image/png" }],
			},
			{
				name: "My Orders",
				short_name: "Orders",
				description: "Track your orders and download receipts",
				url: "/account/orders",
				icons: [{ src: "/images/android-chrome-192x192.png", sizes: "192x192", type: "image/png" }],
			},
			{
				name: "Custom Orders & Contact",
				short_name: "Contact",
				description: "Inquire about custom temples and mandap builds",
				url: "/contact",
				icons: [{ src: "/images/android-chrome-192x192.png", sizes: "192x192", type: "image/png" }],
			},
		],
	};
}
