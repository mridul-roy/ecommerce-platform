// frontend/src/components/ui/Breadcrumb.tsx
"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface Props {
  items: BreadcrumbItem[];
}

export function Breadcrumb({ items }: Props) {
  return (
    <nav
      aria-label="Breadcrumb"
      style={{ display: "flex", alignItems: "center", gap: "0.25rem", flexWrap: "wrap" }}
    >
      {/* Home icon first */}
      <Link
        href="/"
        style={{
          display: "flex", alignItems: "center",
          color: "#71717A", textDecoration: "none",
          transition: "color 0.15s ease",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "#FFD700")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "#71717A")}
      >
        <Home size={13} />
      </Link>

      {items.map((item, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
          <ChevronRight size={13} color="#3F3F46" />
          {item.href ? (
            <Link
              href={item.href}
              style={{
                fontSize: "0.8125rem",
                color: "#71717A",
                textDecoration: "none",
                transition: "color 0.15s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#FFD700")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#71717A")}
            >
              {item.label}
            </Link>
          ) : (
            <span style={{
              fontSize: "0.8125rem",
              color: "#A1A1AA",
              fontWeight: 500,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: "220px",
            }}>
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
}