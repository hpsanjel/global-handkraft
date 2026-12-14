import type { CategorySummary } from "@/lib/category-utils";

export type NavSubItem = {
	label: string;
	href: string;
	description?: string;
	badge?: string;
};

export type NavGroup = {
	title: string;
	href?: string;
	badge?: string;
	items: NavSubItem[];
};

export type TopNavMenu = {
	id: string;
	label: string;
	href: string;
	groups: NavGroup[];
	featuredCta?: {
		label: string;
		description: string;
		href: string;
	};
};

function buildCategorySubItems(category: CategorySummary): NavSubItem[] {
	const slug = encodeURIComponent(category.slug);
	const key = `${category.name} ${category.slug}`.toLowerCase();

	if (key.includes("temple")) {
		return [
			{ label: `All ${category.name}`, href: `/shop?category=${slug}`, badge: `${category.productCount}` },
			{ label: "Small & Wall Mounted", href: `/shop?category=${slug}&q=Wall` },
			{ label: "Teak Wood Temples", href: `/shop?category=${slug}&wood=Teak` },
			{ label: "Rosewood Temples", href: `/shop?category=${slug}&wood=Rosewood` },
			{ label: "Custom Temple Builds", href: `/shop?category=${slug}&q=Custom` },
		];
	}

	if (key.includes("pooja")) {
		return [
			{ label: `All ${category.name}`, href: `/shop?category=${slug}`, badge: `${category.productCount}` },
			{ label: "Brass Diya, Bell & Kalash", href: `/shop?category=${slug}&q=Brass` },
			{ label: "Copper Essentials", href: `/shop?category=${slug}&q=Copper` },
			{ label: "Rudraksha & Ritual Kits", href: `/shop?category=${slug}&q=Rudraksha` },
		];
	}

	if (key.includes("cloth") || key.includes("apparel") || key.includes("wear")) {
		return [
			{ label: `All ${category.name}`, href: `/shop?category=${slug}`, badge: `${category.productCount}` },
			{ label: "Daura Suruwal & Menswear", href: `/shop?category=${slug}&q=Daura` },
			{ label: "Sarees & Festive Wear", href: `/shop?category=${slug}&q=Saree` },
			{ label: "Handloom Shawls", href: `/shop?category=${slug}&q=Shawl` },
		];
	}

	if (key.includes("mandap")) {
		return [
			{ label: `All ${category.name}`, href: `/shop?category=${slug}`, badge: `${category.productCount}` },
			{ label: "Indoor Pooja Mandaps", href: `/shop?category=${slug}&q=Indoor` },
			{ label: "Outdoor & Festival Mandaps", href: `/shop?category=${slug}&q=Outdoor` },
			{ label: "Request Custom Mandap", href: "/contact" },
		];
	}

	return [
		{ label: `All ${category.name}`, href: `/shop?category=${slug}`, badge: `${category.productCount}` },
		{ label: `Featured ${category.name}`, href: `/shop?category=${slug}&featured=true` },
		{ label: `Newest ${category.name}`, href: `/shop?category=${slug}&sort=newest` },
	];
}

export function buildStoreNavigation(categories: CategorySummary[]): TopNavMenu[] {
	const activeCategories = categories.filter((category) => category.productCount > 0);

	const collectionGroups: NavGroup[] =
		activeCategories.length > 0
			? activeCategories.map((category) => ({
					title: category.name,
					href: `/shop?category=${encodeURIComponent(category.slug)}`,
					badge: `${category.productCount}`,
					items: buildCategorySubItems(category),
				}))
			: [
					{
						title: "Explore Store",
						href: "/shop",
						items: [
							{ label: "All Handcrafted Products", href: "/shop" },
							{ label: "Browse All Categories", href: "/categories" },
							{ label: "Best Sellers", href: "/shop?featured=true" },
						],
					},
				];

	return [
		{
			id: "shop",
			label: "Shop",
			href: "/shop",
			groups: [
				{
					title: "Discover",
					href: "/shop",
					items: [
						{ label: "All Products", href: "/shop", description: "Browse our complete handcrafted catalog" },
						{ label: "Best Sellers", href: "/shop?featured=true", description: "Most loved temples & ritualware" },
						{ label: "New Arrivals", href: "/shop?sort=newest", description: "Latest artisan pieces" },
						{ label: "All Categories", href: "/categories", description: "Visual directory of collections" },
						{ label: "Price: Low to High", href: "/shop?sort=lowest", description: "Gifts and pooja essentials first" },
					],
				},
				{
					title: "Craft & Materials",
					items: [
						{ label: "Teak Wood", href: "/shop?wood=Teak", description: "Warm, durable kiln-dried teak" },
						{ label: "Rosewood", href: "/shop?wood=Rosewood", description: "Rich grain heritage carvings" },
						{ label: "Sheesham Wood", href: "/shop?wood=Sheesham", description: "Classic Bhaktapur woodwork" },
						{ label: "Brass & Copper", href: "/shop?q=Brass", description: "Diyas, bells, kalash & lotas" },
					],
				},
			],
			featuredCta: {
				label: "Explore All Collections",
				description: "Filter by category, material, wood type, and price range.",
				href: "/shop",
			},
		},
		{
			id: "collections",
			label: "Collections",
			href: "/categories",
			groups: collectionGroups,
			featuredCta: {
				label: "View Full Category Gallery",
				description: "See every collection curated from artisans in Nepal and South Asia.",
				href: "/categories",
			},
		},
		{
			id: "custom",
			label: "Custom Orders",
			href: "/contact",
			groups: [
				{
					title: "Bespoke Builds",
					items: [
						{ label: "Custom Mandap & Temple Inquiry", href: "/contact", description: "Share room dimensions, wood type, and budget" },
						{ label: "Made-to-Order Options", href: "/shop?q=Custom", description: "Browse customizable temple builds" },
						{ label: "Track Custom Requests", href: "/account/custom-requests", description: "Live thread & quotes with our team" },
					],
				},
				{
					title: "Heritage & Craft",
					items: [
						{ label: "Our Artisan Story", href: "/about", description: "Ethical sourcing & craftsmanship" },
						{ label: "Custom Build FAQ", href: "/faq", description: "Timelines, quotes, and delivery info" },
					],
				},
			],
		},
		{
			id: "support",
			label: "Support",
			href: "/faq",
			groups: [
				{
					title: "Customer Care",
					items: [
						{ label: "Contact Us", href: "/contact", description: "Email, WhatsApp & Rykkinn showroom" },
						{ label: "FAQ", href: "/faq", description: "Ordering, payments & custom builds" },
						{ label: "Shipping Policy", href: "/shipping", description: "Bring & PostNord Europe-wide delivery" },
						{ label: "Returns Policy", href: "/returns", description: "Order and return guidelines" },
					],
				},
				{
					title: "Account & Policies",
					items: [
						{ label: "My Account", href: "/account", description: "Orders, addresses & security" },
						{ label: "My Orders", href: "/account/orders", description: "Track shipments & download PDF receipts" },
						{ label: "Shopping Cart", href: "/cart", description: "Review items & shipping calculator" },
						{ label: "About Us", href: "/about" },
						{ label: "Privacy Policy", href: "/privacy" },
						{ label: "Terms & Conditions", href: "/terms" },
					],
				},
			],
		},
	];
}

export const ACCOUNT_SUBMENU_ITEMS: NavSubItem[] = [
	{ label: "Account Overview", href: "/account" },
	{ label: "My Orders", href: "/account/orders" },
	{ label: "Custom Requests", href: "/account/custom-requests" },
	{ label: "Shipping Addresses", href: "/account/addresses" },
	{ label: "Profile & Security", href: "/account/profile" },
];
