import { revalidatePath, revalidateTag } from "next/cache";

import { PUBLISHED_POSTS_TAG } from "@/lib/blog/constants";

export function revalidateBlogPages(slug?: string) {
  revalidateTag(PUBLISHED_POSTS_TAG);
  revalidatePath("/case-studies");
  revalidatePath("/blog");
  if (slug) {
    revalidatePath(`/blog/${slug}`);
  }
}

export function revalidateCaseStudyPages(slug?: string) {
  revalidatePath("/case-studies");
  if (slug) {
    revalidatePath(`/case-studies/${slug}`);
  }
}

export function revalidateContentSitemap() {
  revalidatePath("/sitemap.xml");
}

export function revalidateHomepageSpotlight() {
  revalidatePath("/");
  revalidatePath("/platform");
  revalidatePath("/industries");
}
