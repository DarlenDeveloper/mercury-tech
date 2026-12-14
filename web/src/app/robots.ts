import type { MetadataRoute } from "next";

const SITE_URL = "https://www.mercurycomputerslimited.com";

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/u", "/u/", "/cart", "/ai", "/select-role", "/workshop"];
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Block crawling of both protected admin workspaces and account areas.
        disallow,
      },
      { userAgent: "OAI-SearchBot", allow: "/", disallow },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
