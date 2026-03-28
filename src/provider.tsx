"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import posthog from "posthog-js";

interface AnalyticsProviderProps {
  apiKey: string;
  apiHost?: string;
  children: React.ReactNode;
  debug?: boolean;
}

let initialized = false;

export function AnalyticsProvider({
  apiKey,
  apiHost = "https://us.i.posthog.com",
  children,
  debug = false,
}: AnalyticsProviderProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Initialize PostHog once
  useEffect(() => {
    if (initialized || !apiKey || typeof window === "undefined") return;

    posthog.init(apiKey, {
      api_host: apiHost,
      capture_pageview: false, // We handle this manually
      capture_pageleave: true,
      persistence: "localStorage",
      autocapture: true,
      loaded: (ph) => {
        if (debug) {
          ph.debug();
        }
      },
    });

    initialized = true;
  }, [apiKey, apiHost, debug]);

  // Track page views on route change
  useEffect(() => {
    if (!initialized) return;

    const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "");
    posthog.capture("$pageview", { $current_url: url });
  }, [pathname, searchParams]);

  return <>{children}</>;
}
