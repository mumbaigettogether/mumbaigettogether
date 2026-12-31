import type { Metadata } from "next";

export const siteUrl = "https://www.mumbaigettogether.in";
export const brand = "Mumbai Get Together";

export function shareImage(file = "mgt.jpg", alt = brand + " community meetup in Mumbai") {
  return { url: new URL("/share/" + file, siteUrl).toString(), type: "image/jpeg", width: 1200, height: 630, alt };
}

export function pageMetadata(title: string, description: string, path: string,
  event?: { id: string; updatedAt?: Date; cover?: string | null }): Metadata {
  const url = new URL(path, siteUrl).toString();
  const fullTitle = title + " | " + brand;
  const card = event
    ? shareImage(event.id + ".jpg" + (event.updatedAt ? "?v=" + event.updatedAt.getTime() : ""), fullTitle)
    : shareImage();
  const cover = event?.cover;
  return {
    title: { absolute: fullTitle }, description, alternates: { canonical: url },
    openGraph: {
      type: "website", locale: "en_IN", siteName: brand, url, title: fullTitle, description,
      images: cover?.startsWith("https://") ? [card, { url: cover, alt: title }] : [card],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [card] },
  };
}

export function privateMetadata(title: string, description: string): Metadata {
  return { title, description, robots: { index: false, follow: false } };
}
