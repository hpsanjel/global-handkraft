"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCategoriesCatalog } from "@/lib/categories-catalog";
import { useProductsCatalog } from "@/lib/products-catalog";
import type { CategorySummary } from "@/lib/category-utils";
import type { Product } from "@/types/store";
import { ProductPrice } from "@/components/product-price";
import { Dialog, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { ProductImage } from "@/components/ui/product-image";

const PAGE_SIZE = 8;

function getPriceRange(products: Product[]) {
	const prices = products.flatMap((product) => product.variants.map((variant) => variant.price));
	if (prices.length === 0) {
		return { min: 0, max: 0 };
	}

	return { min: Math.min(...prices), max: Math.max(...prices) };
}

type ShopClientProps = {
	initialProducts?: Product[];
	initialCategories?: CategorySummary[];
};

export function ShopClient({ initialProducts, initialCategories }: ShopClientProps) {
	const products = useProductsCatalog(initialProducts);
	const categories = useCategoriesCatalog(initialCategories);
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const qParam = searchParams.get("q") || searchParams.get("search") || "";
	const sortParam = searchParams.get("sort");
	const featuredParam = searchParams.get("featured") === "true";
	const woodParam = searchParams.get("wood");
	const materialParam = searchParams.get("material");
	const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
	const [searchQuery, setSearchQuery] = useState(() => qParam);
	const [featuredOnly, setFeaturedOnly] = useState(() => featuredParam);

	useEffect(() => {
		const timer = window.setTimeout(() => {
			setSearchQuery(qParam);
		}, 0);
		return () => window.clearTimeout(timer);
	}, [qParam]);

	useEffect(() => {
		const timer = window.setTimeout(() => {
			setFeaturedOnly(featuredParam);
		}, 0);
		return () => window.clearTimeout(timer);
	}, [featuredParam]);

	const [selectedCategorySlug, setSelectedCategorySlug] = useState("All");
	const [selectedMaterial, setSelectedMaterial] = useState(() => materialParam || "All");
	const [selectedWoodType, setSelectedWoodType] = useState(() => woodParam || "All");
	const [selectedSize, setSelectedSize] = useState("All");
	const [selectedColor, setSelectedColor] = useState("All");
	const [availability, setAvailability] = useState("All");
	const [sortBy, setSortBy] = useState(() => (sortParam === "highest" || sortParam === "lowest" || sortParam === "newest" ? sortParam : "newest"));

	useEffect(() => {
		const timer = window.setTimeout(() => {
			setSelectedMaterial(materialParam || "All");
			setSelectedWoodType(woodParam || "All");
			setSortBy(sortParam === "highest" || sortParam === "lowest" || sortParam === "newest" ? sortParam : "newest");
		}, 0);
		return () => window.clearTimeout(timer);
	}, [materialParam, sortParam, woodParam]);
	const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
	const [minPrice, setMinPrice] = useState(() => getPriceRange(initialProducts ?? []).min);
	const [maxPrice, setMaxPrice] = useState(() => getPriceRange(initialProducts ?? []).max);
	const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
	const [isLoadingMore, setIsLoadingMore] = useState(false);
	const loadMoreRef = useRef<HTMLDivElement | null>(null);
	const loadMoreTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const categoryParam = searchParams.get("category");
	const [loading, setLoading] = useState(false);

	const availablePriceRange = useMemo(() => getPriceRange(products), [products]);

	const getProductPrice = useCallback((product: (typeof products)[number]) => product.variants[0]?.price ?? 0, []);

	useEffect(() => {
		const timeoutId = window.setTimeout(() => {
			setMinPrice(availablePriceRange.min);
			setMaxPrice(availablePriceRange.max);
		}, 0);

		return () => {
			window.clearTimeout(timeoutId);
		};
	}, [availablePriceRange.max, availablePriceRange.min]);

	useEffect(() => {
		const timeoutId = window.setTimeout(() => {
			if (!categoryParam) {
				setSelectedCategorySlug((current) => (current === "All" ? current : "All"));
				return;
			}

			const matchedCategory = categories.find((category) => category.slug === categoryParam || category.name.toLowerCase() === categoryParam.toLowerCase());
			setSelectedCategorySlug((current) => {
				if (!matchedCategory) {
					return current === "All" ? current : "All";
				}

				return current === matchedCategory.slug ? current : matchedCategory.slug;
			});
		}, 0);

		return () => {
			window.clearTimeout(timeoutId);
		};
	}, [categories, categoryParam]);

	const handleCategoryChange = (nextCategorySlug: string) => {
		setSelectedCategorySlug(nextCategorySlug);

		const nextParams = new URLSearchParams(searchParams.toString());
		if (nextCategorySlug === "All") {
			nextParams.delete("category");
		} else {
			nextParams.set("category", nextCategorySlug);
		}

		const query = nextParams.toString();
		router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
	};

	const filteredProducts = useMemo(() => {
		const normalizedQuery = searchQuery.trim().toLowerCase();
		const hasSearchQuery = normalizedQuery.length > 0;
		const normalizedMinPrice = Number.isFinite(minPrice) ? minPrice : availablePriceRange.min;
		const normalizedMaxPrice = Number.isFinite(maxPrice) ? maxPrice : availablePriceRange.max;

		const filtered = products.filter((product) => {
			const matchesCategory = selectedCategorySlug === "All" || product.categorySlug === selectedCategorySlug;
			const matchesFeatured = !featuredOnly || product.featured;
			const productMaterials = product.materials ?? [product.material];
			const productMinimumPrice = product.variants.length > 0 ? Math.min(...product.variants.map((variant) => variant.price)) : 0;
			const stockCount = product.variants.reduce((sum, variant) => sum + variant.stock, 0);

			const matchesMaterial = selectedMaterial === "All" || productMaterials.includes(selectedMaterial);
			const matchesWoodType = selectedWoodType === "All" || product.woodType === selectedWoodType;
			const matchesSize = selectedSize === "All" || product.sizeLabel === selectedSize || product.variants.some((variant) => variant.name === selectedSize);
			const matchesColor = selectedColor === "All" || product.color === selectedColor;
			const matchesAvailability = availability === "All" || (availability === "In stock" && stockCount > 0) || (availability === "Low stock" && stockCount > 0 && stockCount <= 5) || (availability === "Out of stock" && stockCount === 0);
			const matchesPrice = product.variants.length === 0 || (productMinimumPrice >= normalizedMinPrice && productMinimumPrice <= normalizedMaxPrice);

			const searchableText = [product.name, product.shortDescription, product.description, product.category, product.material, ...(product.materials ?? []), product.woodType ?? "", product.color ?? ""].join(" ").toLowerCase();
			const matchesSearch = hasSearchQuery ? searchableText.includes(normalizedQuery) : true;

			return matchesCategory && matchesFeatured && matchesMaterial && matchesWoodType && matchesSize && matchesColor && matchesAvailability && matchesPrice && matchesSearch;
		});

		const sorted = [...filtered];
		switch (sortBy) {
			case "lowest":
				sorted.sort((a, b) => getProductPrice(a) - getProductPrice(b));
				break;
			case "highest":
				sorted.sort((a, b) => getProductPrice(b) - getProductPrice(a));
				break;

			case "newest":
			default:
				sorted.sort((a, b) => b.id.localeCompare(a.id));
				break;
		}

		return sorted;
	}, [availability, availablePriceRange.max, availablePriceRange.min, featuredOnly, getProductPrice, maxPrice, minPrice, products, searchQuery, selectedCategorySlug, selectedColor, selectedMaterial, selectedSize, selectedWoodType, sortBy]);

	const resetFilters = () => {
		setSearchQuery("");
		setFeaturedOnly(false);
		setSelectedCategorySlug("All");
		setSelectedMaterial("All");
		setSelectedWoodType("All");
		setSelectedSize("All");
		setSelectedColor("All");
		setAvailability("All");
		setSortBy("newest");
		setMinPrice(availablePriceRange.min);
		setMaxPrice(availablePriceRange.max);
		setVisibleCount(PAGE_SIZE);
		router.replace(pathname, { scroll: false });
	};

	useEffect(() => {
		const timeoutId = window.setTimeout(() => {
			setVisibleCount(PAGE_SIZE);
		}, 0);

		return () => {
			window.clearTimeout(timeoutId);
		};
	}, [searchQuery, selectedCategorySlug, selectedMaterial, selectedWoodType, selectedSize, selectedColor, availability, sortBy, minPrice, maxPrice]);

	const visibleProducts = useMemo(() => filteredProducts.slice(0, visibleCount), [filteredProducts, visibleCount]);
	const hasMoreProducts = visibleCount < filteredProducts.length;
	const matchingResultsCount = filteredProducts.length;

	const loadMoreProducts = useCallback(() => {
		if (isLoadingMore || !hasMoreProducts) {
			return;
		}

		setIsLoadingMore(true);
		if (loadMoreTimeoutRef.current) {
			clearTimeout(loadMoreTimeoutRef.current);
		}

		loadMoreTimeoutRef.current = setTimeout(() => {
			setVisibleCount((current) => Math.min(current + PAGE_SIZE, filteredProducts.length));
			setIsLoadingMore(false);
		}, 220);
	}, [filteredProducts.length, hasMoreProducts, isLoadingMore]);

	const renderFilters = (options: { showCloseButton: boolean }) => (
		<div className="space-y-5">
			<div>
				<label htmlFor="shop-search" className="text-sm font-medium text-stone-700">
					Search
				</label>
				<input id="shop-search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search by name, material, or style" className="mt-2 w-full rounded-full border border-stone-200 bg-stone-50 px-4 py-2 text-sm text-stone-700 outline-none transition focus:border-stone-400" />
			</div>
			<div>
				<label className="text-sm font-medium text-stone-700" htmlFor="shop-category">
					Category
				</label>
				<select id="shop-category" value={selectedCategorySlug} onChange={(event) => handleCategoryChange(event.target.value)} className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900">
					<option>All</option>
					{categories.map((category) => (
						<option key={category.id} value={category.slug}>
							{category.name}
						</option>
					))}
				</select>
			</div>
			<div>
				<label className="text-sm font-medium text-stone-700" htmlFor="shop-sort">
					Sort by
				</label>
				<select id="shop-sort" value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900">
					<option value="newest">Newest</option>
					<option value="highest">Highest Price</option>
					<option value="lowest">Lowest Price</option>
				</select>
			</div>

			<div>
				<label className="text-sm font-medium text-stone-700" htmlFor="shop-min-price">
					Min price
				</label>
				<input id="shop-min-price" type="number" value={minPrice} min={availablePriceRange.min} max={availablePriceRange.max} onChange={(event) => setMinPrice(Number(event.target.value))} className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900" />
			</div>

			<div>
				<label className="text-sm font-medium text-stone-700" htmlFor="shop-max-price">
					Max price
				</label>
				<input id="shop-max-price" type="number" value={maxPrice} min={availablePriceRange.min} max={availablePriceRange.max} onChange={(event) => setMaxPrice(Number(event.target.value))} className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900" />
			</div>

			<div className="mt-2 flex items-center gap-2">
				<input
					id="shop-featured"
					type="checkbox"
					checked={featuredOnly}
					onChange={(event) => setFeaturedOnly(event.target.checked)}
					className="h-4 w-4 rounded border-stone-300 text-[#1B365D] focus:ring-[#1B365D]"
				/>
				<label htmlFor="shop-featured" className="text-sm font-medium text-stone-700">
					Best sellers &amp; featured only
				</label>
			</div>

			<button type="button" className="w-full rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-800" onClick={resetFilters}>
				Reset all filters
			</button>

			{options.showCloseButton ? (
				<button type="button" className="w-full rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100" onClick={() => setIsMobileFiltersOpen(false)}>
					Close filters
				</button>
			) : null}
		</div>
	);

	useEffect(() => {
		return () => {
			if (loadMoreTimeoutRef.current) {
				clearTimeout(loadMoreTimeoutRef.current);
			}
		};
	}, []);

	useEffect(() => {
		if (!hasMoreProducts || !loadMoreRef.current) {
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) {
					loadMoreProducts();
				}
			},
			{ rootMargin: "180px" },
		);

		observer.observe(loadMoreRef.current);

		return () => {
			observer.disconnect();
		};
	}, [filteredProducts.length, hasMoreProducts, isLoadingMore, loadMoreProducts]);

	return (
		<>
			<div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
				<div>
					<p className="text-sm font-semibold uppercase tracking-[0.3em] text-stone-700">Collection</p>
					<h1 className="mt-2 text-3xl font-semibold text-stone-900 sm:text-4xl">Handcrafted collections for sacred spaces</h1>
				</div>
				<div className="flex flex-wrap items-center gap-2 md:justify-end">
					<button type="button" className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 shadow-sm transition hover:bg-stone-100 md:hidden" onClick={() => setIsMobileFiltersOpen(true)}>
						<svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-[1.8]">
							<path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
						</svg>
						Filter
					</button>
					<div className="rounded-full border border-stone-200 bg-white px-4 py-2 text-sm text-stone-700">
						{visibleProducts.length} of {filteredProducts.length} shown
					</div>
					<div className="rounded-full border border-stone-200 bg-white p-1">
						<button type="button" aria-pressed={viewMode === "grid"} onClick={() => setViewMode("grid")} className={`rounded-full px-3 py-1 text-xs font-semibold ${viewMode === "grid" ? "bg-stone-900 text-white" : "text-stone-700"}`}>
							Grid
						</button>
						<button type="button" aria-pressed={viewMode === "list"} onClick={() => setViewMode("list")} className={`rounded-full px-3 py-1 text-xs font-semibold ${viewMode === "list" ? "bg-stone-900 text-white" : "text-stone-700"}`}>
							List
						</button>
					</div>
				</div>
			</div>

			<div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
				<aside className="hidden rounded-[1.75rem] border border-stone-200 bg-white p-6 shadow-sm lg:block">
					<p className="text-sm font-semibold uppercase tracking-[0.2em] text-stone-900">Filters</p>
					<div className="mt-4">{renderFilters({ showCloseButton: false })}</div>
				</aside>

				<Dialog open={isMobileFiltersOpen} onClose={() => setIsMobileFiltersOpen(false)} variant="sheet-bottom" className="h-[80vh] rounded-t-[1.75rem] lg:hidden">
					<div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
						<div>
							<DialogTitle className="text-sm font-semibold uppercase tracking-[0.2em] text-stone-900">Filters</DialogTitle>
							<p className="mt-1 text-xs text-stone-700">Live updates while you filter</p>
							<p className="mt-2 text-xs font-semibold text-[#1B365D]">{matchingResultsCount} results match your current search and filters</p>
						</div>
						<DialogClose label="Close filters" className="rounded-full border border-stone-200 bg-white p-2 text-stone-700 shadow-sm transition hover:bg-stone-100">
							<svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-[1.8]">
								<path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
							</svg>
						</DialogClose>
					</div>
					<div className="flex-1 overflow-y-auto px-5 py-5">{renderFilters({ showCloseButton: true })}</div>
					<div className="border-t border-stone-200 px-5 py-4">
						<button type="button" className="w-full rounded-full bg-[#1B365D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#152d4c]" onClick={() => setIsMobileFiltersOpen(false)}>
							Show {matchingResultsCount} results
						</button>
					</div>
				</Dialog>

				<div className="space-y-4">
					{filteredProducts.length === 0 ? (
						<div className="rounded-[1.75rem] border border-dashed border-stone-300 bg-white p-8 text-center shadow-sm">
							<p className="text-lg font-semibold text-stone-900">No pieces match your search yet.</p>
							<p className="mt-2 text-sm text-stone-700">Try a broader keyword or reset the category filter.</p>
							<button type="button" className="mt-4 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-stone-700" onClick={resetFilters}>
								Reset filters
							</button>
						</div>
					) : (
						<div className={viewMode === "grid" ? "grid grid-cols-2 gap-3 md:gap-6 md:grid-cols-3" : "space-y-2"}>
							{visibleProducts.map((product) => (
								<Link key={product.id} href={`/product/${product.slug}`} className={`relative rounded-[1.75rem] bg-white  md:transition md:hover:-translate-y-1 ${viewMode === "list" ? "flex gap-4" : ""}`}>
									<ProductImage src={product.image} alt={product.name} sizes="(min-width: 768px) 33vw, 50vw" className={viewMode === "list" ? "h-32 w-32 shrink-0 rounded-l-[1.75rem]" : "mx-auto aspect-4/5"} />
									<div className={`${viewMode === "list" ? "flex flex-col justify-center rounded-r-[1.75rem] px-3" : "min-w-0 flex-1 p-2 sm:px-6 sm:py-4"}`}>
										<h2 className="text-xs sm:text-sm md:text-md font-semibold text-stone-900 line-clamp-1" title={product.name}>
											{product.name}
										</h2>
										<div className={`${viewMode === "list" ? "flex flex-col items-start gap-1 mt-1" : "mt-1 flex gap-2 md:gap-3 items-center justify-between"}`}>
											<div>{product.variants[0] ? <ProductPrice amountNok={product.variants[0].price} prefix="From " className="text-xs md:text-sm font-medium text-stone-900" /> : <p className="text-xs md:text-sm font-medium text-stone-900">View details</p>}</div>

											<span className={`${loading ? "opacity-50 cursor-not-allowed" : ""} inline-flex items-center rounded-full bg-brand-orange px-3 py-1 text-xs font-semibold text-white`}>Buy</span>
										</div>

										{viewMode === "grid" ? <span className="absolute top-2 right-2 md:top-4 md:right-6 text-xs rounded-full border border-stone-200 bg-stone-50 px-2 py-1">{product.category}</span> : null}
									</div>
								</Link>
							))}

							{isLoadingMore
								? Array.from({ length: viewMode === "grid" ? 2 : 1 }).map((_, index) => (
										<div key={`loading-card-${index}`} className={`rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-sm ${viewMode === "list" ? "flex gap-5" : ""}`}>
											<div className={`${viewMode === "list" ? "h-28 w-28 shrink-0" : "mx-auto w-11/12 aspect-4/5"} animate-pulse rounded-[1.25rem] bg-stone-200`} />
											<div className="mt-5 min-w-0 flex-1 space-y-3">
												<div className="h-5 w-2/3 animate-pulse rounded-full bg-stone-200" />
												<div className="h-4 w-full animate-pulse rounded-full bg-stone-100" />
												<div className="h-4 w-4/5 animate-pulse rounded-full bg-stone-100" />
											</div>
										</div>
									))
								: null}
						</div>
					)}

					{hasMoreProducts ? (
						<div className="flex flex-col items-center gap-3 py-4">
							<div ref={loadMoreRef} className="h-2 w-full" aria-hidden="true" />
							<button type="button" className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100 disabled:opacity-60" onClick={loadMoreProducts} disabled={isLoadingMore}>
								{isLoadingMore ? "Loading..." : "Load more"}
							</button>
						</div>
					) : null}
				</div>
			</div>
		</>
	);
}
