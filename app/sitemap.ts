import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { towns } from "@/lib/towns";
import { industries } from "@/lib/industries";
import { caseStudies } from "@/lib/work";
import { services } from "@/lib/services";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    { url: SITE_URL, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/web-design`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/websites-for`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/pricing`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/services`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    ...services.map((s) => ({
      url: `${SITE_URL}/services/${s.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    { url: `${SITE_URL}/switch`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/website-check`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/how-we-work`, lastModified, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/work`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    ...caseStudies.map((c) => ({
      url: `${SITE_URL}/work/${c.slug}`,
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
    { url: `${SITE_URL}/refer`, lastModified, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.2 },
    ...towns.map((t) => ({
      url: `${SITE_URL}/web-design/${t.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...industries.map((i) => ({
      url: `${SITE_URL}/websites-for/${i.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
