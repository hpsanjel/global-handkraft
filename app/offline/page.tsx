"use client";

import Link from "next/link";
import { RefreshCw, WifiOff, ShoppingBag, Home, Layers, ShoppingCart } from "lucide-react";

export default function OfflinePage() {
	const handleRetry = () => {
		window.location.reload();
	};

	return (
		<div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-4 py-16 text-stone-800">
			<div className="w-full max-w-md rounded-[2rem] border border-stone-200 bg-white p-8 text-center shadow-lg">
				<div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-stone-100 text-[#1B365D]">
					<WifiOff className="h-8 w-8" />
				</div>
				<p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-stone-700">Global Handcrafts AS</p>
				<h1 className="mt-2 font-heading text-3xl font-semibold text-stone-900">You&apos;re offline</h1>
				<p className="mt-3 text-sm leading-6 text-stone-700">
					It looks like your internet connection dropped. Previously visited pages and your saved shopping cart remain available, or you can reconnect and try again.
				</p>

				<button
					type="button"
					onClick={handleRetry}
					className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B365D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#152d4c]"
				>
					<RefreshCw className="h-4 w-4" />
					Try again
				</button>

				<div className="mt-6 border-t border-stone-200 pt-5">
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-700">Quick links</p>
					<div className="mt-3 grid grid-cols-2 gap-2 text-sm">
						<Link href="/" className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 font-medium text-stone-800 transition hover:bg-stone-100">
							<Home className="h-4 w-4" />
							Home
						</Link>
						<Link href="/shop" className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 font-medium text-stone-800 transition hover:bg-stone-100">
							<ShoppingBag className="h-4 w-4" />
							Shop
						</Link>
						<Link href="/categories" className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 font-medium text-stone-800 transition hover:bg-stone-100">
							<Layers className="h-4 w-4" />
							Categories
						</Link>
						<Link href="/cart" className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 font-medium text-stone-800 transition hover:bg-stone-100">
							<ShoppingCart className="h-4 w-4" />
							Cart
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
}
