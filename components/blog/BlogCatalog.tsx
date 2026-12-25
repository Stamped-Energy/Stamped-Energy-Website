"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { BlogPostCard } from "@/components/blog/BlogPostCard";
import { BLOG_CATEGORIES } from "@/lib/blog/constants";
import type { BlogPostListItem } from "@/lib/blog/posts";
import { cn } from "@/lib/utils";

type BlogCatalogProps = {
  initialPosts: BlogPostListItem[];
  /** Topics that have at least one note. */
  topics: string[];
  initialHasMore: boolean;
  initialPage: number;
};

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function BlogCatalog({
  initialPosts,
  topics,
  initialHasMore,
  initialPage,
}: BlogCatalogProps) {
  const [posts, setPosts] = useState(initialPosts);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchPosts = useCallback(
    async (options: { page: number; category: string; search: string; append: boolean }) => {
      setIsLoading(true);
      setFetchError(null);
      try {
        const params = new URLSearchParams({
          page: String(options.page),
          limit: "6",
          category: options.category,
        });
        if (options.search.trim()) {
          params.set("search", options.search.trim());
        }

        const response = await fetch(`/api/blog/posts?${params.toString()}`);
        const json = (await response.json()) as {
          success: boolean;
          data?: {
            posts: BlogPostListItem[];
            pagination: { hasMore: boolean; page: number };
          };
        };

        if (!response.ok || !json.success || !json.data) {
          throw new Error("Could not load articles right now.");
        }

        setPosts((prev) => (options.append ? [...prev, ...json.data!.posts] : json.data!.posts));
        setHasMore(json.data.pagination.hasMore);
        setPage(json.data.pagination.page);
      } catch {
        setFetchError("Could not load articles right now.");
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // Read after load, not with useSearchParams: that would leave the notes out of the served HTML.
  useEffect(() => {
    const urlSearch = new URLSearchParams(window.location.search).get("search")?.trim();
    if (!urlSearch) {
      return;
    }
    setSearch(urlSearch);
    void fetchPosts({ page: 1, category: "all", search: urlSearch, append: false });
  }, [fetchPosts]);

  const handleCategoryChange = async (categoryId: string) => {
    setActiveCategory(categoryId);
    await fetchPosts({ page: 1, category: categoryId, search, append: false });
  };

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    await fetchPosts({ page: 1, category: activeCategory, search, append: false });
  };

  // The newest note leads, and the rest follow in a grid. A few notes alone are each shown large.
  const large = (index: number) => index === 0 || (!hasMore && posts.length < 4);

  const filterButtonClass = (isActive: boolean) =>
    cn(
      "shrink-0 whitespace-nowrap rounded-full border px-5 py-2.5 font-display text-[0.95rem] font-medium transition-colors",
      isActive
        ? "border-secondary bg-secondary text-white"
        : "border-outline-variant bg-white text-on-surface-variant hover:border-on-surface/40 hover:text-on-surface",
    );

  return (
    <section
      id="blog-catalog"
      data-nav-theme="light"
      className="scroll-mt-20 bg-[#F6F6F7] py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <RevealHeading className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-medium tracking-[-0.028em] text-on-surface">
              Browse by topic
            </RevealHeading>
          </div>

          <form onSubmit={handleSearch} className="flex w-full gap-2 md:w-auto md:min-w-[22rem]" role="search">
            <label htmlFor="blog-search" className="sr-only">
              Search articles
            </label>
            <input
              id="blog-search"
              name="search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search field notes..."
              className="h-11 min-w-0 flex-1 rounded-full border border-outline-variant bg-white px-5 text-base text-on-surface outline-none placeholder:text-on-surface-variant/65 focus:border-primary"
            />
            <button
              type="submit"
              disabled={isLoading}
              aria-label="Search articles"
              className="v2-cta-pill inline-flex h-11 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-white px-5 font-display text-[0.84rem] font-medium text-on-surface transition-colors hover:border-on-surface hover:bg-secondary hover:text-white disabled:opacity-50"
            >
              <SearchIcon className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>
        </div>

        <div className="mt-7 overflow-x-auto pb-1">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter blog posts">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "all"}
              onClick={() => handleCategoryChange("all")}
              className={filterButtonClass(activeCategory === "all")}
            >
              All
            </button>
            {BLOG_CATEGORIES.filter((category) => topics.includes(category.id)).map((category) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === category.id}
                onClick={() => handleCategoryChange(category.id)}
                className={filterButtonClass(activeCategory === category.id)}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        {posts.length > 0 ? (
          <div aria-busy={isLoading} className={cn("mt-10 grid gap-6 transition-opacity duration-200 md:grid-cols-2 lg:grid-cols-3", isLoading && "opacity-50")}>
            {posts.map((post, index) => (
              <BlogPostCard key={post.id} post={post} large={large(index)} className={large(index) ? "md:col-span-2 lg:col-span-3" : undefined} />
            ))}
          </div>
        ) : null}

        {fetchError ? (
          <p className="mt-10 rounded-2xl bg-white p-6 text-center text-sm text-error" role="alert">
            {fetchError}
          </p>
        ) : null}

        {!fetchError && posts.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-outline-variant bg-white p-10 text-center md:p-14">
            <h3 className="font-display text-[1.45rem] font-medium tracking-[-0.02em] text-on-surface">
              No notes match that view yet.
            </h3>
            <p className="mx-auto mt-3 max-w-md text-[0.94rem] leading-7 text-on-surface-variant">
              New shop-floor walkthroughs are published regularly. Walk one line with our team to see Stamped on your own plant records.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/platform"
                className="v2-cta-pill inline-flex h-11 items-center border border-outline-variant bg-white px-6 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:border-on-surface"
              >
                Explore the platform
              </Link>
              <Link
                href="/contact"
                className="v2-cta-pill v2-cta-wipe inline-flex h-11 items-center bg-primary px-6 font-display text-[0.86rem] font-medium text-white"
              >
                Book a site survey
              </Link>
            </div>
          </div>
        ) : null}

        {hasMore ? (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              disabled={isLoading}
              onClick={() =>
                fetchPosts({
                  page: page + 1,
                  category: activeCategory,
                  search,
                  append: true,
                })
              }
              className="v2-cta-pill inline-flex h-11 items-center border border-outline-variant bg-white px-7 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:border-on-surface disabled:opacity-50"
            >
              {isLoading ? "Loading..." : "Load more"}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
