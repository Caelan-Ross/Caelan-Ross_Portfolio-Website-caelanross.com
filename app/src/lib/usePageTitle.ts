import { useEffect } from "react";
import { SITE } from "../data/site";

/**
 * Sets the document title for the current page, falling back to the
 * site's default title on the home page.
 */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title
      ? `${title} | ${SITE.name}`
      : `${SITE.name} | ${SITE.role}`;
  }, [title]);
}
