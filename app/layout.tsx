import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartDrawerProvider } from "@/components/cart-drawer-provider";
import { CookieNotice } from "@/components/cookie-notice";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { CurrencyInit } from "@/components/currency-init";
import { CurrencyBanner } from "@/components/currency-banner";
import { CountryDetection } from "@/components/country-detection";
import { PriceZonesProvider } from "@/components/price-zones-provider";
import { ShippingProvider } from "@/components/shipping-provider";
import { cookies } from "next/headers";
import { getPriceZones } from "@/lib/price-zones";
import { getShippingConfig } from "@/lib/shipping-config";
import { siteConfig } from "@/app/metadata";
import { PwaProvider } from "@/components/pwa/pwa-provider";
import { PwaBottomNav } from "@/components/pwa/pwa-bottom-nav";

export const metadata: Metadata = {
	title: {
		default: siteConfig.title,
		template: `%s | ${siteConfig.name}`,
	},
	description: siteConfig.description,
	applicationName: siteConfig.name,
	appleWebApp: {
		capable: true,
		statusBarStyle: "default",
		title: "Global Handcrafts",
	},
	formatDetection: {
		telephone: false,
	},
	metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || siteConfig.url),
	alternates: {
		canonical: "/",
	},
	robots: {
		index: true,
		follow: true,
		googleBot: {
			index: true,
			follow: true,
			"max-video-preview": -1,
			"max-image-preview": "large",
			"max-snippet": -1,
		},
	},
	icons: {
		icon: "/images/favicon_v2.ico",
		apple: "/images/apple-touch-icon.png",
		other: [
			{
				rel: "icon",
				type: "image/png",
				sizes: "192x192",
				url: "/images/android-chrome-192x192.png",
			},
			{
				rel: "icon",
				type: "image/png",
				sizes: "512x512",
				url: "/images/android-chrome-512x512.png",
			},
		],
	},
	openGraph: {
		type: "website",
		locale: "en_NO",
		url: siteConfig.url,
		title: siteConfig.title,
		description: siteConfig.description,
		siteName: siteConfig.name,
		images: [
			{
				url: siteConfig.ogImage,
				width: 1200,
				height: 630,
				alt: siteConfig.title,
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: siteConfig.title,
		description: siteConfig.description,
		images: [siteConfig.ogImage],
	},
};

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	maximumScale: 5,
	viewportFit: "cover",
	themeColor: "#1b365d",
};

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const cookieStore = await cookies();
	const initialCountry = cookieStore.get("detected_country")?.value || null;
	const [priceZones, shippingConfig] = await Promise.all([getPriceZones(), getShippingConfig()]);

	return (
		<html lang="en" className="h-full antialiased" suppressHydrationWarning>
			<head>
				<link rel="preconnect" href="https://fonts.googleapis.com" />
				<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
				<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700;800&display=swap" rel="stylesheet" />
				<meta name="google-site-verification" content="iZOJqPCsrD-D8POk_efopuqbfO2QKdnLcplpc911Gz0" />
			</head>
			<body className="min-h-full flex flex-col">
				<ShippingProvider initialConfig={shippingConfig}>
					<PriceZonesProvider priceZones={priceZones} initialCountry={initialCountry}>
						<PwaProvider>
							{children}
							<CartDrawerProvider priceZones={priceZones} />
							<PwaBottomNav />
							<CookieNotice />
							<WhatsAppButton />
							<CurrencyInit />
							<CurrencyBanner />
							<CountryDetection />
						</PwaProvider>
					</PriceZonesProvider>
				</ShippingProvider>
			</body>
		</html>
	);
}
