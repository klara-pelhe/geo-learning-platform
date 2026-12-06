"use client";

import { Analytics } from "@vercel/analytics/next";

export function SiteAnalytics() {
  return <Analytics beforeSend={(event) => {
    const path = new URL(event.url, window.location.origin).pathname;
    const workspace = ["/assessments", "/admin"].some((prefix) => path === prefix || path.startsWith(prefix + "/"));
    return workspace ? null : event;
  }} />;
}
