"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Download, RefreshCw, Share, PlusSquare, WifiOff, X } from "lucide-react";
import { Dialog, DialogClose, DialogDescription, DialogTitle } from "@/components/ui/dialog";

interface BeforeInstallPromptEvent extends Event {
	prompt: () => Promise<void>;
	userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type PwaContextValue = {
	canInstall: boolean;
	isInstalled: boolean;
	isIos: boolean;
	isOnline: boolean;
	updateAvailable: boolean;
	promptInstall: () => Promise<void>;
	applyUpdate: () => void;
};

const PwaContext = createContext<PwaContextValue>({
	canInstall: false,
	isInstalled: false,
	isIos: false,
	isOnline: true,
	updateAvailable: false,
	promptInstall: async () => {},
	applyUpdate: () => {},
});

export function usePwa() {
	return useContext(PwaContext);
}

function detectStandalone(): boolean {
	if (typeof window === "undefined") return false;
	const nav = window.navigator as Navigator & { standalone?: boolean };
	return window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
}

function detectIos(): boolean {
	if (typeof window === "undefined") return false;
	const ua = window.navigator.userAgent;
	const isClassicIos = /iPad|iPhone|iPod/.test(ua);
	const isIpadOs = window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1;
	return isClassicIos || isIpadOs;
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
	const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
	const [isInstalled, setIsInstalled] = useState(false);
	const [isIos, setIsIos] = useState(false);
	const [isOnline, setIsOnline] = useState(true);
	const [iosGuideOpen, setIosGuideOpen] = useState(false);
	const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
	const [updateDismissed, setUpdateDismissed] = useState(false);

	useEffect(() => {
		const timer = window.setTimeout(() => {
			setIsInstalled(detectStandalone());
			setIsIos(detectIos());
			setIsOnline(window.navigator.onLine);
		}, 0);

		const standaloneMedia = window.matchMedia("(display-mode: standalone)");
		const handleDisplayModeChange = (event: MediaQueryListEvent) => {
			setIsInstalled(event.matches);
		};

		const handleBeforeInstallPrompt = (event: Event) => {
			event.preventDefault();
			setDeferredPrompt(event as BeforeInstallPromptEvent);
		};

		const handleAppInstalled = () => {
			setIsInstalled(true);
			setDeferredPrompt(null);
		};

		const handleOnline = () => setIsOnline(true);
		const handleOffline = () => setIsOnline(false);

		standaloneMedia.addEventListener("change", handleDisplayModeChange);
		window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
		window.addEventListener("appinstalled", handleAppInstalled);
		window.addEventListener("online", handleOnline);
		window.addEventListener("offline", handleOffline);

		return () => {
			window.clearTimeout(timer);
			standaloneMedia.removeEventListener("change", handleDisplayModeChange);
			window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
			window.removeEventListener("appinstalled", handleAppInstalled);
			window.removeEventListener("online", handleOnline);
			window.removeEventListener("offline", handleOffline);
		};
	}, []);

	useEffect(() => {
		if (!("serviceWorker" in navigator)) {
			return;
		}

		let active = true;
		let refreshing = false;

		const handleControllerChange = () => {
			if (!refreshing) {
				refreshing = true;
				window.location.reload();
			}
		};

		navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);

		navigator.serviceWorker
			.register("/sw.js", { scope: "/" })
			.then((registration) => {
				if (!active) return;

				if (registration.waiting) {
					setWaitingWorker(registration.waiting);
				}

				registration.addEventListener("updatefound", () => {
					const newWorker = registration.installing;
					if (!newWorker) return;

					newWorker.addEventListener("statechange", () => {
						if (newWorker.state === "installed" && navigator.serviceWorker.controller && active) {
							setWaitingWorker(newWorker);
							setUpdateDismissed(false);
						}
					});
				});
			})
			.catch(() => {
				// Service worker registration may fail in restricted private browsing modes.
			});

		return () => {
			active = false;
			navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
		};
	}, []);

	const canInstall = !isInstalled && (deferredPrompt !== null || isIos);

	const promptInstall = useCallback(async () => {
		if (deferredPrompt) {
			await deferredPrompt.prompt();
			const choice = await deferredPrompt.userChoice;
			if (choice.outcome === "accepted") {
				setDeferredPrompt(null);
			}
			return;
		}

		if (isIos && !isInstalled) {
			setIosGuideOpen(true);
		}
	}, [deferredPrompt, isInstalled, isIos]);

	const applyUpdate = useCallback(() => {
		if (waitingWorker) {
			waitingWorker.postMessage({ type: "SKIP_WAITING" });
		}
	}, [waitingWorker]);

	const updateAvailable = waitingWorker !== null;

	return (
		<PwaContext.Provider
			value={{
				canInstall,
				isInstalled,
				isIos,
				isOnline,
				updateAvailable,
				promptInstall,
				applyUpdate,
			}}
		>
			{!isOnline ? (
				<div role="status" aria-live="polite" className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-[#1B365D] px-4 py-1.5 text-xs font-medium text-white">
					<WifiOff className="h-3.5 w-3.5 shrink-0" />
					<span>You are offline — showing cached pages and your saved cart.</span>
				</div>
			) : null}

			{children}

			{updateAvailable && !updateDismissed ? (
				<div role="status" className="fixed left-4 right-4 top-20 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white/95 p-3.5 shadow-xl backdrop-blur sm:left-auto sm:right-6">
					<div className="flex items-center gap-2.5 min-w-0">
						<span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1B365D]/10 text-[#1B365D]">
							<RefreshCw className="h-4 w-4" />
						</span>
						<div className="min-w-0">
							<p className="text-xs font-semibold text-stone-900">App update ready</p>
							<p className="truncate text-xs text-stone-700">Refresh to load the latest version.</p>
						</div>
					</div>
					<div className="flex shrink-0 items-center gap-1.5">
						<button type="button" onClick={applyUpdate} className="rounded-full bg-[#1B365D] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#152d4c]">
							Refresh
						</button>
						<button type="button" onClick={() => setUpdateDismissed(true)} aria-label="Dismiss update notification" className="rounded-full p-1 text-stone-700 hover:bg-stone-100">
							<X className="h-4 w-4" />
						</button>
					</div>
				</div>
			) : null}

			<Dialog open={iosGuideOpen} onClose={() => setIosGuideOpen(false)} variant="center" className="mx-4 max-w-sm p-6">
				<div className="flex items-start justify-between gap-3">
					<div className="flex items-center gap-3">
						<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#1B365D]/10 text-[#1B365D]">
							<Download className="h-5 w-5" />
						</span>
						<div>
							<DialogTitle className="text-base font-semibold text-stone-900">Install Global Handcrafts</DialogTitle>
							<DialogDescription className="text-xs text-stone-700">Add to your Home Screen for quick app access</DialogDescription>
						</div>
					</div>
					<DialogClose label="Close install instructions" className="rounded-full p-1.5 text-stone-700 hover:bg-stone-100" />
				</div>

				<ol className="mt-5 space-y-3 text-sm text-stone-700">
					<li className="flex items-start gap-3 rounded-xl bg-stone-50 p-3">
						<Share className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#1B365D]" />
						<span>
							Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
						</span>
					</li>
					<li className="flex items-start gap-3 rounded-xl bg-stone-50 p-3">
						<PlusSquare className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#1B365D]" />
						<span>
							Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
						</span>
					</li>
				</ol>
			</Dialog>
		</PwaContext.Provider>
	);
}
