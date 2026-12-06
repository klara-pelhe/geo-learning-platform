"use client";

import { Analytics } from "@vercel/analytics/next";

export function SiteAnalytics() {
  return <Analytics beforeSend={(event) => {
    const path = new URL(event.url, window.location.origin).pathname;
    return path === "/assessments" || path.startsWith("/assessments/") ? null : event;
  }} />;
}
