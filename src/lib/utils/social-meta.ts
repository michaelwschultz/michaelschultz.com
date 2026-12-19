import { site } from "$lib/config/site";
import type { Post } from "$lib/content/types";
import type { Page } from "@sveltejs/kit";

export type SocialMeta = {
  title: string;
  description: string;
  image: string;
  url: string;
  type: "website" | "article";
  publishedTime?: string;
};

const routeMeta: Record<string, { title: string; description?: string }> = {
  "/work": { title: "Work" },
  "/contracting": {
    title: "Contracting",
    description:
      "Custom workflows, internal tools, and software systems designed and built for non-profits and businesses.",
  },
  "/thoughts": { title: "Thoughts" },
  "/thoughts/latest": { title: "Latest" },
  "/thoughts/tags": { title: "Tags" },
  "/games": { title: "Games" },
  "/listening": { title: "Listening" },
};

/** Normalize pathname to a canonical path without trailing slash (except `/`). */
export function canonicalPath(pathname: string): string {
  if (pathname === "/") return "/";
  return pathname.replace(/\/$/, "");
}

export function absoluteUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${site.siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function absoluteImageUrl(imagePath: string): string {
  return absoluteUrl(imagePath);
}

export function getPageSocialMeta(page: Page): SocialMeta {
  const path = canonicalPath(page.url.pathname);
  const defaultMeta: SocialMeta = {
    title: site.homeTitle,
    description: site.description,
    image: site.socialBanner,
    url: absoluteUrl(path),
    type: "website",
  };

  const post = page.data?.post as Post | undefined;
  if (post) {
    const postPath = post.canonicalUrl ?? `/thoughts/${post.slug}`;
    return {
      title: post.title,
      description: post.summary ?? site.description,
      image: post.hero ?? post.images?.[0] ?? site.socialBanner,
      url: absoluteUrl(postPath),
      type: "article",
      publishedTime: post.date,
    };
  }

  const tagTitle = page.data?.title as string | undefined;
  if (tagTitle && page.route.id?.includes("tags/[tag]")) {
    return {
      ...defaultMeta,
      title: `${tagTitle} | ${site.title}`,
      url: absoluteUrl(path),
    };
  }

  const sectionMeta = routeMeta[path];
  if (sectionMeta) {
    return {
      ...defaultMeta,
      title: `${sectionMeta.title} | ${site.title}`,
      description: sectionMeta.description ?? defaultMeta.description,
      url: absoluteUrl(path),
    };
  }

  return defaultMeta;
}
