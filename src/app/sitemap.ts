
import type { MetadataRoute } from "next";

const BASE_URL = "https://senorsignature.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${BASE_URL}/`,
      changeFrequency: "weekly",
      priority: 1.0,
    },
  ];
}

