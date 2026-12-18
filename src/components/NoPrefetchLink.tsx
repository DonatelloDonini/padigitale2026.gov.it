import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * next/link without prefetching, as used across the site. Meant as the `tag`
 * of design-react-kit / reactstrap components that render a plain <a>, so that
 * they navigate client-side instead of reloading the page.
 */
export function NoPrefetchLink(props: ComponentProps<typeof Link>) {
  return <Link prefetch={false} {...props} />;
}
