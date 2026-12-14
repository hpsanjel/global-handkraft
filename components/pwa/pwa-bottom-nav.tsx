"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Home, ShoppingBag, LayoutGrid, ShoppingCart, User } from "lucide-react";
import { getCartCount } from "@/lib/cart";

const HIDDEN_PREFIXES = ["/admin", "/checkout", "/product/", "/login", "/register"];

export function PwaBottomNav() {
	const pathname = usePathname();
	const navRef = useRef<HTMLElement>(null);
	const [cartCount, setCartCount] = useState(0);

	const isHidden = !pathname || HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));

	useEffect(() => {
		const updateCount = () => setCartCount(getCartCount());
		const timer = window.setTimeout(updateCount, 0);

		window.addEventListener("storage", updateCount);
		window.addEventListener("cart:updated", updateCount);
		window.addEventListener("pageshow", updateCount);

		return () => {
			window.clearTimeout(timer);
			window.removeEventListener("storage", updateCount);
			window.removeEventListener("cart:updated", updateCount);
			window.removeEventListener("pageshow", updateCount);
		};
	}, []);

	useEffect(() => {
		const root = document.documentElement;
		const el = navRef.current;

		if (isHidden || !el) {
			root.style.removeProperty("--pwa-bottom-nav-height");
			return;
		}

		const updateHeight = () => {
			root.style.setProperty("--pwa-bottom-nav-height", `${el.offsetHeight}px`);
		};

		updateHeight();
		const observer = new ResizeObserver(updateHeight);
		observer.observe(el);

		return () => {
			observer.disconnect();
			root.style.removeProperty("--pwa-bottom-nav-height");
		};
	}, [isHidden]);

	if (isHidden) {
		return null;
	}

	const isHome = pathname === "/";
	const isShop = pathname.startsWith("/shop") || pathname.startsWith("/categories");
	const isAccount = pathname.startsWith("/account");

	return (
		<nav
			ref={navRef}
			aria-label="Mobile app navigation"
			className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_rgba(0,0,0,0.06)] backdrop-blur md:hidden"
		>
			<div className="grid grid-cols-5">
				<Link
					href="/"
					aria-current={isHome ? "page" : undefined}
					className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition ${
						isHome ? "text-[#1B365D]" : "text-stone-700 hover:text-stone-900"
					}`}
				>
					<Home className={`h-5 w-5 ${isHome ? "stroke-[2.3]" : ""}`} />
					<span>Home</span>
				</Link>

				<Link
					href="/shop"
					aria-current={isShop ? "page" : undefined}
					className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition ${
						isShop ? "text-[#1B365D]" : "text-stone-700 hover:text-stone-900"
					}`}
				>
					<ShoppingBag className={`h-5 w-5 ${isShop ? "stroke-[2.3]" : ""}`} />
					<span>Shop</span>
				</Link>

				<button
					type="button"
					onClick={() => window.dispatchEvent(new Event("pwa:menu:open"))}
					className="flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium text-stone-700 transition hover:text-stone-900"
					aria-label="Open menus and categories"
				>
					<LayoutGrid className="h-5 w-5" />
					<span>Menus</span>
				</button>

				<button
					type="button"
					onClick={() => window.dispatchEvent(new Event("cart:drawer:open"))}
					className="relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium text-stone-700 transition hover:text-stone-900"
					aria-label="Open shopping cart"
				>
					<div className="relative">
						<ShoppingCart className="h-5 w-5" />
						{cartCount > 0 ? (
							<span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-orange px-1 text-[10px] font-bold text-white">
								{cartCount > 99 ? "99+" : cartCount}
							</span>
						) : null}
					</div>
					<span>Cart</span>
				</button>

				<Link
					href="/account"
					aria-current={isAccount ? "page" : undefined}
					className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition ${
						isAccount ? "text-[#1B365D]" : "text-stone-700 hover:text-stone-900"
					}`}
				>
					<User className={`h-5 w-5 ${isAccount ? "stroke-[2.3]" : ""}`} />
					<span>Account</span>
				</Link>
			</div>
		</nav>
	);
}
