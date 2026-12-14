"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { LayoutDashboard, LogOut, MapPin, Package, User as UserIcon, MessageSquare, Download } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { usePwa } from "@/components/pwa/pwa-provider";

function parseAdminEmails(): Set<string> {
	const raw = process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "";

	return new Set(
		raw
			.split(/[\n,;\s]+/)
			.map((value) =>
				value
					.trim()
					.toLowerCase()
					.replace(/^["']|["']$/g, ""),
			)
			.filter(Boolean),
	);
}

function isAdminUser(user: User): boolean {
	if (user.user_metadata?.role === "admin") {
		return true;
	}

	if (!user.email) {
		return false;
	}

	return parseAdminEmails().has(user.email.trim().toLowerCase());
}

function getInitials(user: User) {
	const name = (user.user_metadata?.full_name as string | undefined) || user.email || "";
	const parts = name.trim().split(/\s+/).filter(Boolean);

	if (parts.length === 0) {
		return "?";
	}

	if (parts.length === 1) {
		return parts[0].slice(0, 2).toUpperCase();
	}

	return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function AccountMenu() {
	const [supabase] = useState(() => createClient());
	const router = useRouter();
	const [user, setUser] = useState<User | null>(null);
	const [isReady, setIsReady] = useState(false);
	const [unreadCount, setUnreadCount] = useState(0);
	const { canInstall, isInstalled, promptInstall } = usePwa();

	useEffect(() => {
		let active = true;

		supabase.auth.getUser().then(({ data }) => {
			if (!active) {
				return;
			}
			setUser(data.user ?? null);
			setIsReady(true);
		});

		const {
			data: { subscription },
		} = supabase.auth.onAuthStateChange((_event, session) => {
			setUser(session?.user ?? null);
			setIsReady(true);
		});

		return () => {
			active = false;
			subscription.unsubscribe();
		};
	}, [supabase]);

	useEffect(() => {
		let active = true;

		const fetchUnreadCount = async () => {
			try {
				const response = await fetch("/api/account/mandap-inquiries/unread-count");
				const data = (await response.json()) as { count: number };
				if (active && response.ok) {
					setUnreadCount(data.count);
				}
			} catch {
				// Silently fail - unread count is optional
			}
		};

		if (user?.email && !isAdminUser(user)) {
			fetchUnreadCount();
		}

		return () => {
			active = false;
		};
	}, [user?.email]);

	const handleSignOut = async () => {
		await fetch("/api/auth/signout", { method: "POST" });
		router.push("/");
		router.refresh();
	};

	if (!isReady) {
		return <div className="h-9 w-9 animate-pulse rounded-full bg-stone-100 sm:h-10 sm:w-10" aria-hidden="true" />;
	}

	if (!user) {
		return (
			<Button asChild variant="outline" className="h-9 rounded-full border-input px-2 text-xs sm:h-10 sm:px-4">
				<Link href="/login">Sign In</Link>
			</Button>
		);
	}

	const avatarUrl = user.user_metadata?.avatar_url as string | undefined;
	const displayName = (user.user_metadata?.full_name as string | undefined) || "Welcome back";
	const isAdmin = isAdminUser(user);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<button type="button" className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-stone-200 bg-linear-to-br from-[#1B365D] to-brand-green text-xs font-semibold text-white transition hover:ring-2 hover:ring-stone-300 hover:ring-offset-2 sm:h-10 sm:w-10 sm:text-sm" aria-label="Open account menu">
					{avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : getInitials(user)}
				</button>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="w-64">
				<div className="border-b border-stone-100 px-4 py-3">
					<div className="flex items-center gap-2">
						<p className="truncate text-sm font-semibold text-stone-900">{displayName}</p>
						{isAdmin ? <span className="rounded-full bg-[#1B365D] px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-white">Admin</span> : null}
					</div>
					<p className="truncate text-xs text-stone-700">{user.email}</p>
				</div>
				<nav className="py-2 text-sm">
					{isAdmin ? (
						<DropdownMenuItem asChild>
							<Link href="/admin" className="flex items-center gap-3 px-4 py-2.5 text-stone-700 transition hover:bg-stone-50 hover:text-stone-900">
								<LayoutDashboard className="h-4 w-4" />
								Admin Dashboard
							</Link>
						</DropdownMenuItem>
					) : null}
					<DropdownMenuItem asChild>
						<Link href="/account" className="flex items-center gap-3 px-4 py-2.5 text-stone-700 transition hover:bg-stone-50 hover:text-stone-900">
							<UserIcon className="h-4 w-4" />
							My Account
						</Link>
					</DropdownMenuItem>
					<DropdownMenuItem asChild>
						<Link href="/account/orders" className="flex items-center gap-3 px-4 py-2.5 text-stone-700 transition hover:bg-stone-50 hover:text-stone-900">
							<Package className="h-4 w-4" />
							My Orders
						</Link>
					</DropdownMenuItem>
					<DropdownMenuItem asChild>
						<Link href="/account/addresses" className="flex items-center gap-3 px-4 py-2.5 text-stone-700 transition hover:bg-stone-50 hover:text-stone-900">
							<MapPin className="h-4 w-4" />
							My Shipping Address
						</Link>
					</DropdownMenuItem>
					{!isAdmin ? (
						<DropdownMenuItem asChild>
							<Link href="/account/custom-requests" className="flex items-center gap-3 px-4 py-2.5 text-stone-700 transition hover:bg-stone-50 hover:text-stone-900">
								<div className="relative">
									<MessageSquare className="h-4 w-4" />
									{unreadCount > 0 ? <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">{unreadCount > 9 ? "9+" : unreadCount}</span> : null}
								</div>
								Custom Requests
							</Link>
						</DropdownMenuItem>
					) : null}
					{canInstall && !isInstalled ? (
						<DropdownMenuItem onSelect={() => void promptInstall()} className="gap-3 px-4 py-2.5 text-[#1B365D] hover:bg-stone-50">
							<Download className="h-4 w-4" />
							<span className="flex-1">Install App</span>
						</DropdownMenuItem>
					) : null}
				</nav>
				<DropdownMenuItem onSelect={handleSignOut} className="border-t border-stone-100 text-red-600 hover:bg-red-50">
					<LogOut className="h-4 w-4" />
					Sign out
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
