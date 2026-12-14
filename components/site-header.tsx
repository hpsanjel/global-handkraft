"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, Download, Menu, Search, Smartphone, ArrowRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogTitle } from "@/components/ui/dialog";
import { CartBadge } from "@/components/cart-badge";
import { AccountMenu } from "@/components/account-menu";
import { CurrencySwitcher } from "@/components/currency-switcher";
import { useCategoriesCatalog } from "@/lib/categories-catalog";
import { ACCOUNT_SUBMENU_ITEMS, buildStoreNavigation } from "@/lib/navigation";
import { usePwa } from "@/components/pwa/pwa-provider";
import { siteConfig } from "@/app/metadata";

export function SiteHeader() {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const [openDesktopMenuId, setOpenDesktopMenuId] = useState<string | null>(null);
	const [expandedMobileMenuIds, setExpandedMobileMenuIds] = useState<Record<string, boolean>>({
		shop: true,
		collections: true,
	});
	const [expandedMobileGroupKeys, setExpandedMobileGroupKeys] = useState<Record<string, boolean>>({});
	const [searchInput, setSearchInput] = useState("");
	const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const navContainerRef = useRef<HTMLDivElement>(null);

	const pathname = usePathname();
	const router = useRouter();
	const categories = useCategoriesCatalog();
	const { canInstall, isInstalled, promptInstall } = usePwa();

	const menus = useMemo(() => buildStoreNavigation(categories), [categories]);

	// Listen for mobile bottom-nav "Menus" button and close menus on route change.
	useEffect(() => {
		const handleOpenMenu = () => setMobileMenuOpen(true);
		window.addEventListener("pwa:menu:open", handleOpenMenu);
		return () => window.removeEventListener("pwa:menu:open", handleOpenMenu);
	}, []);

	useEffect(() => {
		const timer = window.setTimeout(() => {
			setOpenDesktopMenuId(null);
			setMobileMenuOpen(false);
		}, 0);
		return () => window.clearTimeout(timer);
	}, [pathname]);

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setOpenDesktopMenuId(null);
			}
		};

		const handleClickOutside = (event: MouseEvent) => {
			if (navContainerRef.current && !navContainerRef.current.contains(event.target as Node)) {
				setOpenDesktopMenuId(null);
			}
		};

		document.addEventListener("keydown", handleKeyDown);
		document.addEventListener("mousedown", handleClickOutside);
		return () => {
			document.removeEventListener("keydown", handleKeyDown);
			document.removeEventListener("mousedown", handleClickOutside);
			if (closeTimeoutRef.current) {
				clearTimeout(closeTimeoutRef.current);
			}
		};
	}, []);

	const cancelScheduledClose = () => {
		if (closeTimeoutRef.current) {
			clearTimeout(closeTimeoutRef.current);
			closeTimeoutRef.current = null;
		}
	};

	const scheduleClose = () => {
		cancelScheduledClose();
		closeTimeoutRef.current = setTimeout(() => {
			setOpenDesktopMenuId(null);
		}, 140);
	};

	const handleSearchSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		const trimmed = searchInput.trim();
		setOpenDesktopMenuId(null);
		setMobileMenuOpen(false);
		router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
	};

	const toggleMobileMenuSection = (id: string) => {
		setExpandedMobileMenuIds((prev) => ({ ...prev, [id]: !prev[id] }));
	};

	const toggleMobileGroup = (key: string) => {
		setExpandedMobileGroupKeys((prev) => ({ ...prev, [key]: !prev[key] }));
	};

	const structuredData = useMemo(
		() => ({
			"@context": "https://schema.org",
			"@graph": [
				{
					"@type": "Organization",
					"@id": `${siteConfig.url}/#organization`,
					name: siteConfig.name,
					url: siteConfig.url,
					logo: `${siteConfig.url}/images/globalhandicraft-logo.png`,
					contactPoint: {
						"@type": "ContactPoint",
						email: "contact@handcraftsglobal.com",
						telephone: "+47-91267612",
						contactType: "customer service",
					},
					address: {
						"@type": "PostalAddress",
						streetAddress: "Belsetveien 80",
						addressLocality: "Rykkinn",
						postalCode: "1348",
						addressCountry: "NO",
					},
					sameAs: ["https://wa.me/4791267612"],
				},
				{
					"@type": "WebSite",
					"@id": `${siteConfig.url}/#website`,
					url: siteConfig.url,
					name: siteConfig.name,
					description: siteConfig.description,
					publisher: {
						"@id": `${siteConfig.url}/#organization`,
					},
					potentialAction: {
						"@type": "SearchAction",
						target: {
							"@type": "EntryPoint",
							urlTemplate: `${siteConfig.url}/shop?q={search_term_string}`,
						},
						"query-input": "required name=search_term_string",
					},
				},
				{
					"@type": "ItemList",
					name: "Site Navigation",
					itemListElement: [
						{
							"@type": "SiteNavigationElement",
							position: 1,
							name: "Shop",
							description: "Browse authentic handcrafted products and collections",
							url: `${siteConfig.url}/shop`,
						},
						{
							"@type": "SiteNavigationElement",
							position: 2,
							name: "Categories",
							description: "Explore collections by category",
							url: `${siteConfig.url}/categories`,
						},
						{
							"@type": "SiteNavigationElement",
							position: 3,
							name: "About Us",
							description: "Learn about Global Handcrafts AS and artisan heritage",
							url: `${siteConfig.url}/about`,
						},
						{
							"@type": "SiteNavigationElement",
							position: 4,
							name: "FAQ",
							description: "Frequently asked questions about ordering, shipping, and custom builds",
							url: `${siteConfig.url}/faq`,
						},
						{
							"@type": "SiteNavigationElement",
							position: 5,
							name: "Contact",
							description: "Contact us for custom orders, consultations, and support",
							url: `${siteConfig.url}/contact`,
						},
						{
							"@type": "SiteNavigationElement",
							position: 6,
							name: "Shipping Policy",
							description: "Shipping rates and delivery estimates across Norway and Europe",
							url: `${siteConfig.url}/shipping`,
						},
					],
				},
			],
		}),
		[],
	);

	const activeMenu = menus.find((menu) => menu.id === openDesktopMenuId) ?? null;

	return (
		<header ref={navContainerRef} className="sticky top-0 z-30 border-b border-stone-200/70 bg-white/95 backdrop-blur">
			{/* JSON-LD structured data for Google search and sitelinks */}
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
			<div className="relative mx-auto flex max-w-7xl items-center gap-2 px-3 py-1 sm:gap-3 sm:px-4 sm:py-0">
				<div className="flex items-center gap-1">
					<div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden sm:h-20 sm:w-20 lg:h-24 lg:w-24">
						<img src="/images/globalhandicraft-logo.png" alt="Global Handcrafts Logo" width={100} height={100} className="h-full w-full scale-125 object-contain" />
					</div>
					<Link href="/" className="max-w-[36vw] text-xs font-semibold leading-4 text-stone-900 uppercase sm:max-w-none sm:text-base sm:leading-5 lg:text-lg">
						Global <br />
						Handcrafts
					</Link>
				</div>

				{/* Desktop Menus & Submenus */}
				<nav aria-label="Main navigation" className="hidden flex-1 items-center justify-center gap-1 md:flex lg:gap-2">
					{menus.map((menu) => {
						const isOpen = openDesktopMenuId === menu.id;
						const isRouteActive =
							(menu.id === "shop" && pathname.startsWith("/shop")) ||
							(menu.id === "collections" && pathname.startsWith("/categories")) ||
							(menu.id === "custom" && pathname.startsWith("/contact")) ||
							(menu.id === "support" && ["/faq", "/about", "/shipping", "/returns", "/privacy", "/terms"].some((p) => pathname.startsWith(p)));

						return (
							<div
								key={menu.id}
								onMouseEnter={() => {
									cancelScheduledClose();
									setOpenDesktopMenuId(menu.id);
								}}
								onMouseLeave={scheduleClose}
								className="relative"
							>
								<button
									type="button"
									aria-expanded={isOpen}
									aria-haspopup="true"
									onClick={() => setOpenDesktopMenuId((current) => (current === menu.id ? null : menu.id))}
									className={`inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium transition lg:px-4 ${
										isOpen || isRouteActive ? "bg-stone-100 text-stone-950" : "text-stone-700 hover:bg-stone-50 hover:text-stone-950"
									}`}
								>
									<span>{menu.label}</span>
									<ChevronDown className={`h-3.5 w-3.5 transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`} />
								</button>
							</div>
						);
					})}
				</nav>

				<div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
					{canInstall && !isInstalled ? (
						<button
							type="button"
							onClick={() => void promptInstall()}
							className="hidden items-center gap-1.5 rounded-full border border-[#1B365D]/20 bg-[#1B365D]/5 px-3 py-2 text-xs font-semibold text-[#1B365D] transition hover:bg-[#1B365D] hover:text-white lg:inline-flex"
							title="Install Global Handcrafts app"
						>
							<Download className="h-3.5 w-3.5" />
							<span>Install App</span>
						</button>
					) : null}
					<CartBadge />
					<Button asChild className="hidden rounded-full bg-stone-900 px-4 py-2 text-sm sm:inline-flex">
						<Link href="/shop">Shop Now</Link>
					</Button>
					<CurrencySwitcher />
					<AccountMenu />
					<button
						type="button"
						onClick={() => setMobileMenuOpen(true)}
						className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 md:hidden"
						aria-label="Open navigation menu"
						aria-expanded={mobileMenuOpen}
					>
						<Menu className="h-4 w-4" />
					</button>
				</div>

				{/* Desktop Mega-Menu Panel */}
				{activeMenu ? (
					<div
						onMouseEnter={cancelScheduledClose}
						onMouseLeave={scheduleClose}
						className="absolute left-4 right-4 top-full z-40 hidden pt-1.5 md:block"
					>
						<div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl">
							{activeMenu.id === "shop" ? (
								<form onSubmit={handleSearchSubmit} className="flex items-center gap-2 border-b border-stone-100 bg-stone-50/70 px-6 py-3.5">
									<Search className="h-4 w-4 shrink-0 text-stone-700" />
									<input
										type="search"
										value={searchInput}
										onChange={(event) => setSearchInput(event.target.value)}
										placeholder="Search handcrafted temples, brass pooja items, sarees, or mandaps..."
										className="flex-1 bg-transparent text-sm text-stone-900 placeholder:text-stone-600 focus:outline-none"
									/>
									<button type="submit" className="rounded-full bg-[#1B365D] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#152d4c]">
										Search
									</button>
								</form>
							) : null}

							<div className={`grid gap-6 p-6 ${activeMenu.groups.length >= 3 ? "grid-cols-3" : "grid-cols-2"}`}>
								{activeMenu.groups.map((group) => (
									<div key={group.title} className="space-y-2.5">
										<div className="flex items-center justify-between border-b border-stone-100 pb-2">
											{group.href ? (
												<Link
													href={group.href}
													onClick={() => setOpenDesktopMenuId(null)}
													className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1B365D] transition hover:text-stone-950"
												>
													{group.title}
												</Link>
											) : (
												<p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-700">{group.title}</p>
											)}
											{group.badge ? (
												<span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
													{group.badge}
												</span>
											) : null}
										</div>

										<ul className="space-y-1">
											{group.items.map((item) => (
												<li key={`${group.title}-${item.href}-${item.label}`}>
													<Link
														href={item.href}
														onClick={() => setOpenDesktopMenuId(null)}
														className="group flex items-start justify-between gap-2 rounded-xl px-2.5 py-2 transition hover:bg-stone-50"
													>
														<div className="min-w-0">
															<p className="text-sm font-medium text-stone-900 group-hover:text-[#1B365D]">{item.label}</p>
															{item.description ? <p className="mt-0.5 text-xs text-stone-700">{item.description}</p> : null}
														</div>
														{item.badge ? (
															<span className="shrink-0 rounded-full border border-stone-200 bg-white px-2 py-0.5 text-[11px] font-medium text-stone-700">
																{item.badge}
															</span>
														) : null}
													</Link>
												</li>
											))}
										</ul>
									</div>
								))}
							</div>

							{activeMenu.featuredCta ? (
								<div className="flex items-center justify-between gap-4 border-t border-stone-100 bg-stone-50/80 px-6 py-3.5">
									<div>
										<p className="text-sm font-semibold text-stone-900">{activeMenu.featuredCta.label}</p>
										<p className="text-xs text-stone-700">{activeMenu.featuredCta.description}</p>
									</div>
									<Link
										href={activeMenu.featuredCta.href}
										onClick={() => setOpenDesktopMenuId(null)}
										className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800"
									>
										<span>Browse</span>
										<ArrowRight className="h-3.5 w-3.5" />
									</Link>
								</div>
							) : null}
						</div>
					</div>
				) : null}
			</div>

			{/* Mobile & PWA Drawer with Accordion Menus & Submenus */}
			<Dialog open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} variant="drawer-left" className="w-[88vw] max-w-sm bg-white md:hidden">
				<div className="flex items-center justify-between border-b border-stone-200 px-4 py-3.5">
					<div className="flex items-center gap-2.5">
						<img src="/images/globalhandicraft-logo.png" alt="" className="h-9 w-9 object-contain" />
						<div>
							<DialogTitle className="text-sm font-semibold uppercase tracking-wide text-stone-900">Global Handcrafts</DialogTitle>
							<p className="text-[11px] text-stone-700">Menus &amp; Collections</p>
						</div>
					</div>
					<DialogClose label="Close navigation menu" className="rounded-full border border-stone-200 p-1.5 text-stone-700 hover:bg-stone-100" />
				</div>

				{/* Quick Search inside Mobile Drawer */}
				<form onSubmit={handleSearchSubmit} className="border-b border-stone-100 bg-stone-50/80 px-4 py-3">
					<div className="flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-2 shadow-xs">
						<Search className="h-4 w-4 shrink-0 text-stone-700" />
						<input
							type="search"
							value={searchInput}
							onChange={(event) => setSearchInput(event.target.value)}
							placeholder="Search products, wood, brass..."
							className="min-w-0 flex-1 bg-transparent text-sm text-stone-900 placeholder:text-stone-600 focus:outline-none"
						/>
						{searchInput.trim() ? (
							<button type="submit" className="rounded-full bg-[#1B365D] px-2.5 py-1 text-[11px] font-semibold text-white">
								Go
							</button>
						) : null}
					</div>
				</form>

				{/* Scrollable Menus & Nested Submenus */}
				<div className="flex-1 overflow-y-auto px-3 py-3">
					<div className="space-y-1.5">
						{menus.map((menu) => {
							const isExpanded = Boolean(expandedMobileMenuIds[menu.id]);
							return (
								<div key={menu.id} className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white">
									<button
										type="button"
										aria-expanded={isExpanded}
										onClick={() => toggleMobileMenuSection(menu.id)}
										className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-stone-900 transition hover:bg-stone-50"
									>
										<span>{menu.label}</span>
										<ChevronDown className={`h-4 w-4 text-stone-700 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
									</button>

									{isExpanded ? (
										<div className="border-t border-stone-100 bg-stone-50/40 px-2 py-2">
											{menu.groups.map((group) => {
												const groupKey = `${menu.id}:${group.title}`;
												const hasNestedToggle = menu.id === "collections" && group.items.length > 1;
												const isGroupOpen = !hasNestedToggle || Boolean(expandedMobileGroupKeys[groupKey]);

												return (
													<div key={groupKey} className="mb-1 last:mb-0">
														{hasNestedToggle ? (
															<button
																type="button"
																aria-expanded={isGroupOpen}
																onClick={() => toggleMobileGroup(groupKey)}
																className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold uppercase tracking-[0.12em] text-[#1B365D] hover:bg-white"
															>
																<span className="flex items-center gap-2">
																	<span>{group.title}</span>
																	{group.badge ? (
																		<span className="rounded-full bg-stone-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-stone-800">
																			{group.badge}
																		</span>
																	) : null}
																</span>
																<ChevronRight className={`h-3.5 w-3.5 transition-transform ${isGroupOpen ? "rotate-90" : ""}`} />
															</button>
														) : (
															<p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-stone-700">
																{group.title}
															</p>
														)}

														{isGroupOpen ? (
															<ul className="space-y-0.5 pl-2">
																{group.items.map((item) => (
																	<li key={`${groupKey}-${item.href}-${item.label}`}>
																		<Link
																			href={item.href}
																			onClick={() => setMobileMenuOpen(false)}
																			className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-stone-800 transition hover:bg-white hover:text-[#1B365D]"
																		>
																			<span>{item.label}</span>
																			{item.badge ? (
																				<span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700">
																					{item.badge}
																				</span>
																			) : null}
																		</Link>
																	</li>
																))}
															</ul>
														) : null}
													</div>
												);
											})}
										</div>
									) : null}
								</div>
							);
						})}

						{/* Account Submenu in Mobile Drawer */}
						<div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white">
							<button
								type="button"
								aria-expanded={Boolean(expandedMobileMenuIds.account)}
								onClick={() => toggleMobileMenuSection("account")}
								className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-stone-900 transition hover:bg-stone-50"
							>
								<span>My Account</span>
								<ChevronDown className={`h-4 w-4 text-stone-700 transition-transform ${expandedMobileMenuIds.account ? "rotate-180" : ""}`} />
							</button>
							{expandedMobileMenuIds.account ? (
								<ul className="space-y-0.5 border-t border-stone-100 bg-stone-50/40 px-2 py-2">
									{ACCOUNT_SUBMENU_ITEMS.map((item) => (
										<li key={item.href}>
											<Link
												href={item.href}
												onClick={() => setMobileMenuOpen(false)}
												className="block rounded-xl px-3 py-2 text-sm text-stone-800 transition hover:bg-white hover:text-[#1B365D]"
											>
												{item.label}
											</Link>
										</li>
									))}
								</ul>
							) : null}
						</div>
					</div>
				</div>

				{/* Drawer Footer: Shop Now + PWA Install */}
				<div className="space-y-2 border-t border-stone-200 bg-stone-50/70 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
					{canInstall && !isInstalled ? (
						<button
							type="button"
							onClick={() => {
								setMobileMenuOpen(false);
								void promptInstall();
							}}
							className="flex w-full items-center justify-center gap-2 rounded-full border border-[#1B365D]/30 bg-white px-4 py-2.5 text-sm font-semibold text-[#1B365D] transition hover:bg-[#1B365D] hover:text-white"
						>
							<Download className="h-4 w-4" />
							<span>Install Web App</span>
						</button>
					) : isInstalled ? (
						<div className="flex items-center justify-center gap-2 rounded-full bg-green-50 px-4 py-2 text-xs font-semibold text-green-800">
							<Smartphone className="h-3.5 w-3.5" />
							<span>Running as Installed App</span>
						</div>
					) : null}

					<Link
						href="/shop"
						onClick={() => setMobileMenuOpen(false)}
						className="inline-flex w-full items-center justify-center rounded-full bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
					>
						Shop All Products
					</Link>
				</div>
			</Dialog>
		</header>
	);
}
