"use client";

import classNames from "classnames/bind";
import { Breadcrumb } from "design-react-kit";
import Link from "next/link";
import { useBreadcrumbs } from "@/src/contexts/BreadcrumbsContext";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

interface BreadcrumbsProps {
  lightTheme?: boolean;
  className?: string;
}

export function Breadcrumbs({
  lightTheme = false,
  className,
}: BreadcrumbsProps) {
  const breadcrumbs = useBreadcrumbs();

  if (breadcrumbs.length <= 1) return null;

  return (
    <Breadcrumb className={cn("w-100 mb-0", className)}>
      {breadcrumbs.map((item) => (
        <li
          key={item.href}
          className="breadcrumb-item"
          aria-current={item.isActive ? "page" : undefined}
        >
          {!item.isActive ? (
            <>
              <Link
                prefetch={false}
                href={item.href}
                className={lightTheme ? "text-secondary" : "text-white"}
              >
                {item.title}
              </Link>
              {/* Decorative: the ordered list already conveys the path. */}
              <span
                aria-hidden="true"
                className={cn("separator mb-0", {
                  "text-secondary": lightTheme,
                  "text-white": !lightTheme,
                })}
              >
                /
              </span>
            </>
          ) : (
            <span className={lightTheme ? "text-secondary" : "text-white"}>
              {item.title}
            </span>
          )}
        </li>
      ))}
    </Breadcrumb>
  );
}
