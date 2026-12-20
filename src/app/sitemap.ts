import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

const LAST_MODIFIED = new Date("2026-12-12T00:00:00.000Z");

const ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "weekly", priority: 1.0 },
  { path: "/dashboard", changeFrequency: "weekly", priority: 0.9 },
  { path: "/rul", changeFrequency: "monthly", priority: 0.9 },
  { path: "/fault-diagnosis", changeFrequency: "monthly", priority: 0.9 },
  { path: "/fault-diagnosis/tester", changeFrequency: "monthly", priority: 0.8 },
  { path: "/assistant", changeFrequency: "monthly", priority: 0.7 },
  { path: "/calibration", changeFrequency: "monthly", priority: 0.9 },
  { path: "/models", changeFrequency: "monthly", priority: 0.8 },
  { path: "/datasets", changeFrequency: "monthly", priority: 0.8 },
  { path: "/business-model", changeFrequency: "monthly", priority: 0.7 },
  { path: "/bmc", changeFrequency: "monthly", priority: 0.6 },
  { path: "/settings", changeFrequency: "monthly", priority: 0.5 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
