"use client";

import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Zap,
} from "lucide-react";

const FOOTER_LINKS = {
  Shop: [
    { label: "Gaming Mouse", href: "/products?category=gaming-mouse" },
    { label: "Mechanical Keyboard", href: "/products?category=keyboards" },
    { label: "Headsets", href: "/products?category=headsets" },
    { label: "Monitors", href: "/products?category=monitors" },
  ],
  Support: [
    { label: "Contact Us", href: "/contact" },
    { label: "Track Order", href: "/track-order" },
    { label: "Warranty", href: "/warranty" },
    { label: "Return Policy", href: "/returns" },
  ],
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Careers", href: "/careers" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms" },
  ],
};

export function Footer() {
  return (
    <footer
      style={{
        background: "#0a0a0a",
        borderTop: "1px solid #27272a",
        marginTop: "4rem",
      }}
    >
      {/* Newsletter */}
      <div
        style={{
          borderBottom: "1px solid #1f1f1f",
          padding: "3rem 1rem",
        }}
      >
        <div
          className="container"
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "2rem",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2
              style={{
                fontSize: "1.75rem",
                fontWeight: 800,
                color: "#fff",
                marginBottom: ".5rem",
              }}
            >
              Stay Updated
            </h2>
            <p
              style={{
                color: "#71717a",
                fontSize: ".95rem",
              }}
            >
              Get exclusive deals, new arrivals and gaming news.
            </p>
          </div>

          <form
            style={{
              display: "flex",
              gap: ".75rem",
              flexWrap: "wrap",
            }}
          >
            <input
              type="email"
              placeholder="Enter your email"
              style={{
                minWidth: "260px",
                background: "#111",
                border: "1px solid #27272a",
                borderRadius: "10px",
                padding: ".875rem 1rem",
                color: "#fff",
                outline: "none",
              }}
            />

            <button
              type="submit"
              style={{
                background: "#FFD700",
                color: "#0a0a0a",
                border: "none",
                borderRadius: "10px",
                padding: ".875rem 1.25rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Main footer */}
      <div
        className="container"
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "4rem 1rem",
          display: "grid",
          gridTemplateColumns: "2fr 1fr 1fr 1fr",
          gap: "3rem",
        }}
      >
        {/* Brand */}
        <div>
          <Link
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: ".75rem",
              textDecoration: "none",
              marginBottom: "1rem",
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                background: "linear-gradient(135deg,#FFD700,#FFA500)",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Zap size={22} color="#0a0a0a" strokeWidth={2.5} />
            </div>

            <div>
              <div
                style={{
                  fontSize: "1.25rem",
                  fontWeight: 800,
                  color: "#fff",
                }}
              >
                Ez<span style={{ color: "#FFD700" }}>Gadgets</span>
              </div>

              <div
                style={{
                  fontSize: ".7rem",
                  color: "#71717a",
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                }}
              >
                Gaming Accessories Store
              </div>
            </div>
          </Link>

          <p
            style={{
              color: "#a1a1aa",
              lineHeight: 1.8,
              fontSize: ".95rem",
              marginBottom: "1.5rem",
            }}
          >
            Bangladesh’s trusted gaming accessories store for pro gamers,
            streamers, and esports enthusiasts.
          </p>

          {/* Contact */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: ".75rem",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: ".75rem",
                color: "#a1a1aa",
                fontSize: ".9rem",
              }}
            >
              <MapPin size={16} color="#FFD700" />
              Dhaka, Bangladesh
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: ".75rem",
                color: "#a1a1aa",
                fontSize: ".9rem",
              }}
            >
              <Phone size={16} color="#FFD700" />
              +880 1616-141218
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: ".75rem",
                color: "#a1a1aa",
                fontSize: ".9rem",
              }}
            >
              <Mail size={16} color="#FFD700" />
              support@ezgadgets.com
            </div>
          </div>
        </div>

        {/* Footer columns */}
        {Object.entries(FOOTER_LINKS).map(([title, links]) => (
          <div key={title}>
            <h3
              style={{
                color: "#fff",
                fontWeight: 700,
                marginBottom: "1rem",
                fontSize: "1rem",
              }}
            >
              {title}
            </h3>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: ".75rem",
              }}
            >
              {links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  style={{
                    color: "#a1a1aa",
                    fontSize: ".9rem",
                    textDecoration: "none",
                    transition: "color .2s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = "#FFD700")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "#a1a1aa")
                  }
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom */}
      <div
        style={{
          borderTop: "1px solid #1f1f1f",
          padding: "1.25rem 1rem",
        }}
      >
        <div
          className="container"
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <p
            style={{
              color: "#71717a",
              fontSize: ".85rem",
            }}
          >
            © {new Date().getFullYear()} EzGadgets. All rights reserved.
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: ".75rem",
            }}
          >
            {[
            //   { icon: <Facebook size={16} />, href: "#" },
            //   { icon: <Instagram size={16} />, href: "#" },
            //   { icon: <Twitter size={16} />, href: "#" },
            //   { icon: <Youtube size={16} />, href: "#" },
            ].map((social, i) => (
              <Link
                key={i}
                href={social.href}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "8px",
                  background: "#111",
                  border: "1px solid #27272a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#a1a1aa",
                  transition: "all .2s",
                  textDecoration: "none",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#FFD700";
                  e.currentTarget.style.color = "#FFD700";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#27272a";
                  e.currentTarget.style.color = "#a1a1aa";
                }}
              >
                {social.icon}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          footer .container {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
}