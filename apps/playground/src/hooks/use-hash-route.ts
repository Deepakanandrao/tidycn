import { useCallback, useEffect, useState } from "react";

/**
 * Minimal hash router for GitHub Pages (no SPA fallback needed).
 *
 *   #/                      -> home
 *   #/docs/:slug            -> docs page
 *   #/components            -> component index
 *   #/components/:name      -> component page
 *   #/gallery               -> live gallery
 *   #/classes               -> class reference
 */
export type Route =
  | { page: "home" }
  | { page: "docs"; slug: string }
  | { page: "components" }
  | { page: "component"; name: string }
  | { page: "gallery" }
  | { page: "classes" };

export type Section = "home" | "docs" | "components" | "gallery" | "classes";

export const DEFAULT_DOCS_SLUG = "getting-started";

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, "").replace(/^\/+/, "").replace(/\/+$/, "");
  const [head, ...rest] = path.split("/").map(decodeURIComponent);

  switch (head) {
    case "docs":
      return { page: "docs", slug: rest[0] || DEFAULT_DOCS_SLUG };
    case "components":
      return rest[0] ? { page: "component", name: rest[0] } : { page: "components" };
    case "gallery":
      return { page: "gallery" };
    case "classes":
      return { page: "classes" };
    default:
      return { page: "home" };
  }
}

export function routeToHash(route: Route): string {
  switch (route.page) {
    case "home":
      return "#/";
    case "docs":
      return `#/docs/${encodeURIComponent(route.slug)}`;
    case "components":
      return "#/components";
    case "component":
      return `#/components/${encodeURIComponent(route.name)}`;
    case "gallery":
      return "#/gallery";
    case "classes":
      return "#/classes";
  }
}

export function sectionOf(route: Route): Section {
  return route.page === "component" ? "components" : route.page;
}

export const href = {
  home: () => routeToHash({ page: "home" }),
  docs: (slug = DEFAULT_DOCS_SLUG) => routeToHash({ page: "docs", slug }),
  components: () => routeToHash({ page: "components" }),
  component: (name: string) => routeToHash({ page: "component", name }),
  gallery: () => routeToHash({ page: "gallery" }),
  classes: () => routeToHash({ page: "classes" }),
};

export function routeKey(route: Route): string {
  switch (route.page) {
    case "docs":
      return `docs/${route.slug}`;
    case "component":
      return `component/${route.name}`;
    default:
      return route.page;
  }
}

export function useHashRoute(): [Route, (route: Route) => void] {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = useCallback((next: Route) => {
    const target = routeToHash(next);
    if (window.location.hash === target) return;
    window.location.hash = target;
  }, []);

  // Scroll to top on page change.
  const key = routeKey(route);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [key]);

  return [route, navigate];
}
