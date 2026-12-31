import type { Metadata } from "next";

export const siteUrl = "https://www.mumbaigettogether.in";
export const brand = "Mumbai Get Together";

export function pageMetadata(title: string, description: string, path: string, image?: string | null): Metadata {
  const url = new URL(path, siteUrl).toString();
  const fullTitle = title + " | " + brand;
  const cover = image?.startsWith("https://") ? image : "/mumbai-meetup.png";
  return {
    title: { absolute: fullTitle }, description, alternates: { canonical: url },
    openGraph: {
      type: "website", locale: "en_IN", siteName: brand, url, title: fullTitle, description,
      images: [{ url: cover, alt: cover === image ? title : "Friends meeting by the Mumbai waterfront" }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [cover] },
  };
}

export function privateMetadata(title: string, description: string): Metadata {
  return { title, description, robots: { index: false, follow: false } };
}
