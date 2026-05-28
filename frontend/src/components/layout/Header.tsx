// frontend/src/components/layout/Header.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart, Search, Menu, X, ChevronDown,
  Heart, LogOut, Package, Settings, Zap, User,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { useUIStore } from "@/store/uiStore";

// ── Nav data ────────────────────────────────────────────────
const NAV_LINKS = [
  { label: "Home", href: "/" },
  {
    label: "Products",
    href: "/products",
    mega: [
      {
        heading: "Categories",
        links: [
          { label: "Gaming Mouse",    href: "/products?category=gaming-mouse" },
          { label: "Keyboards",       href: "/products?category=keyboards" },
          { label: "Headsets",        href: "/products?category=headsets" },
          { label: "Monitors",        href: "/products?category=monitors" },
          { label: "Mousepads",       href: "/products?category=mousepads" },
          { label: "Controllers",     href: "/products?category=controllers" },
        ],
      },
      {
        heading: "Shop By",
        links: [
          { label: "🔥 Hot Deals",    href: "/products?is_hot_deal=true" },
          { label: "✨ New Arrivals", href: "/products?is_new_arrival=true" },
          { label: "🏷️ On Sale",      href: "/products?is_on_sale=true" },
          { label: "⭐ Featured",     href: "/products?is_featured=true" },
        ],
      },
      {
        heading: "Top Brands",
        links: [
          { label: "Logitech",    href: "/products?brand=logitech" },
          { label: "Razer",       href: "/products?brand=razer" },
          { label: "SteelSeries", href: "/products?brand=steelseries" },
          { label: "HyperX",      href: "/products?brand=hyperx" },
        ],
      },
    ],
  },
  { label: "Brands",   href: "/brands" },
  { label: "Sale",     href: "/products?is_on_sale=true" },
  { label: "Contact",  href: "/contact" },
];

const SUGGESTIONS = ["Gaming Mouse", "Mechanical Keyboard", "Headset", "Monitor", "Mousepad"];

export function Header() {
  const router = useRouter();
  const { totalItems, toggleCart } = useCartStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useUIStore();

  const [scrolled, setScrolled]       = useState(false);
  const [searchOpen, setSearchOpen]   = useState(false);
  const [query, setQuery]             = useState("");
  const [activeMega, setActiveMega]   = useState<string | null>(null);
  const [userOpen, setUserOpen]       = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);
  const megaTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 100);
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/products/search?q=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
    setQuery("");
  };

  const onMegaEnter = (label: string) => {
    clearTimeout(megaTimer.current);
    setActiveMega(label);
  };

  const onMegaLeave = () => {
    megaTimer.current = setTimeout(() => setActiveMega(null), 150);
  };

  const handleLogout = () => {
    logout();
    setUserOpen(false);
    router.push("/");
  };

  // ── styles ────────────────────────────────────────────────
  const S = {
    header: {
      position: "sticky" as const,
      top: 0, zIndex: 50,
      backgroundColor: scrolled ? "rgba(10,10,10,.96)" : "#0a0a0a",
      backdropFilter: scrolled ? "blur(12px)" : "none",
      borderBottom: "1px solid #27272a",
      transition: "all .3s ease",
    },
    topBar: { backgroundColor: "#111", borderBottom: "1px solid #1a1a1a", padding: "5px 0" },
    topInner: { display: "flex", justifyContent: "space-between", alignItems: "center" },
    main: { display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px", gap: "1.5rem" },
    navLink: { display: "flex", alignItems: "center", gap: "4px", padding: ".5rem .75rem", fontSize: ".875rem", fontWeight: 500, color: "#a1a1aa", borderRadius: ".375rem", transition: "color .2s", textDecoration: "none" },
    iconBtn: { padding: "7px", background: "transparent", border: "1px solid #27272a", borderRadius: "8px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
  };

  return (
    <>
      <header style={S.header}>
        {/* Top bar */}
        <div style={S.topBar}>
          <div className="container" style={{ ...S.topInner }}>
            <span style={{ fontSize: ".75rem", color: "#a1a1aa" }}>
              📦 Free delivery on orders over ৳2,000
            </span>
            <div style={{ display: "flex", gap: "1rem" }}>
              {["About", "Contact", "Track Order"].map((t) => (
                <Link key={t} href={`/${t.toLowerCase().replace(" ", "-")}`}
                  style={{ fontSize: ".75rem", color: "#a1a1aa" }}>{t}</Link>
              ))}
            </div>
          </div>
        </div>

        {/* Main */}
        <div className="container">
          <div style={S.main}>

            {/* Logo */}
            <Link href="/" style={{ display: "flex", alignItems: "center", gap: ".5rem", flexShrink: 0, textDecoration: "none" }}>
              <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#FFD700,#FFA500)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Zap size={20} color="#0a0a0a" strokeWidth={2.5} />
              </div>
              <div style={{ lineHeight: 1 }}>
                <span style={{ fontSize: "1.125rem", fontWeight: 800, color: "#fff" }}>
                  Ez<span style={{ color: "#FFD700" }}>Gadgets</span>
                </span>
                <div style={{ fontSize: ".6rem", color: "#71717a", letterSpacing: "1px", textTransform: "uppercase" }}>Gaming Store</div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav style={{ display: "flex", alignItems: "center", gap: ".25rem", flex: 1 }}
              className="hdr-nav">
              {NAV_LINKS.map((link) => (
                <div key={link.label} style={{ position: "relative" }}
                  onMouseEnter={() => link.mega && onMegaEnter(link.label)}
                  onMouseLeave={() => link.mega && onMegaLeave()}>
                  <Link href={link.href} style={S.navLink}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "#a1a1aa")}>
                    {link.label}
                    {link.mega && <ChevronDown size={13} />}
                  </Link>

                  {/* Mega menu */}
                  {link.mega && activeMega === link.label && (
                    <div
                      style={{
                        position: "absolute", top: "calc(100% + 8px)", left: "50%",
                        transform: "translateX(-50%)",
                        background: "#141414", border: "1px solid #27272a",
                        borderRadius: "12px", padding: "1.5rem",
                        display: "grid", gridTemplateColumns: "repeat(3,1fr)",
                        gap: "2rem", minWidth: "580px",
                        boxShadow: "0 20px 60px rgba(0,0,0,.85)",
                        zIndex: 100,
                        animation: "scale-in .15s ease",
                      }}
                      onMouseEnter={() => clearTimeout(megaTimer.current)}
                      onMouseLeave={onMegaLeave}
                    >
                      {link.mega.map((sec) => (
                        <div key={sec.heading}>
                          <div style={{ fontSize: ".7rem", fontWeight: 700, color: "#71717a", letterSpacing: "1px", textTransform: "uppercase", marginBottom: ".75rem" }}>
                            {sec.heading}
                          </div>
                          {sec.links.map((item) => (
                            <Link key={item.label} href={item.href}
                              onClick={() => setActiveMega(null)}
                              style={{ display: "block", fontSize: ".875rem", color: "#a1a1aa", padding: ".25rem 0", transition: "color .15s", textDecoration: "none" }}
                              onMouseEnter={(e) => (e.currentTarget.style.color = "#FFD700")}
                              onMouseLeave={(e) => (e.currentTarget.style.color = "#a1a1aa")}>
                              {item.label}
                            </Link>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Right actions */}
            <div style={{ display: "flex", alignItems: "center", gap: ".5rem", flexShrink: 0 }}>

              {/* Search */}
              <button onClick={() => setSearchOpen(true)} style={S.iconBtn} title="Search">
                <Search size={17} color="#a1a1aa" />
              </button>

              {/* Wishlist */}
              {isAuthenticated && (
                <Link href="/dashboard/wishlist" style={{ ...S.iconBtn, textDecoration: "none" }}>
                  <Heart size={17} color="#a1a1aa" />
                </Link>
              )}

              {/* Cart */}
              <button onClick={toggleCart} style={{ ...S.iconBtn, position: "relative" }} title="Cart">
                <ShoppingCart size={17} color="#a1a1aa" />
                {totalItems > 0 && (
                  <span style={{
                    position: "absolute", top: -6, right: -6,
                    background: "#FFD700", color: "#0a0a0a",
                    fontSize: ".6rem", fontWeight: 700,
                    width: 17, height: 17, borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {totalItems > 99 ? "99+" : totalItems}
                  </span>
                )}
              </button>

              {/* User */}
              <div style={{ position: "relative" }}>
                {isAuthenticated ? (
                  <>
                    <button
                      onClick={() => setUserOpen(!userOpen)}
                      style={{
                        display: "flex", alignItems: "center", gap: ".5rem",
                        padding: ".375rem .75rem",
                        background: "#1a1a1a", border: "1px solid #27272a",
                        borderRadius: "8px", cursor: "pointer",
                      }}
                    >
                      <div style={{
                        width: 28, height: 28, background: "#FFD700",
                        borderRadius: "50%", display: "flex", alignItems: "center",
                        justifyContent: "center", fontSize: ".75rem", fontWeight: 700, color: "#0a0a0a",
                      }}>
                        {user?.first_name?.[0]?.toUpperCase() ?? "U"}
                      </div>
                      <ChevronDown size={13} color="#71717a" />
                    </button>

                    {userOpen && (
                      <div style={{
                        position: "absolute", top: "calc(100% + 8px)", right: 0,
                        background: "#141414", border: "1px solid #27272a",
                        borderRadius: "12px", padding: ".5rem",
                        minWidth: "200px",
                        boxShadow: "0 20px 60px rgba(0,0,0,.85)",
                        zIndex: 100,
                        animation: "scale-in .15s ease",
                      }}>
                        <div style={{ padding: ".75rem 1rem", borderBottom: "1px solid #27272a", marginBottom: ".25rem" }}>
                          <div style={{ fontSize: ".875rem", fontWeight: 600, color: "#fff" }}>
                            {user?.first_name} {user?.last_name}
                          </div>
                          <div style={{ fontSize: ".75rem", color: "#71717a" }}>{user?.email}</div>
                        </div>

                        {[
                          { icon: <User size={14} />,    label: "Dashboard",  href: "/dashboard" },
                          { icon: <Package size={14} />, label: "My Orders",  href: "/dashboard/orders" },
                          { icon: <Heart size={14} />,   label: "Wishlist",   href: "/dashboard/wishlist" },
                          { icon: <Settings size={14} />,label: "Settings",   href: "/dashboard/profile" },
                        ].map((item) => (
                          <Link key={item.label} href={item.href}
                            onClick={() => setUserOpen(false)}
                            style={{ display: "flex", alignItems: "center", gap: ".625rem", padding: ".625rem .75rem", fontSize: ".875rem", color: "#a1a1aa", borderRadius: ".375rem", transition: "all .15s", textDecoration: "none" }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "#1a1a1a"; e.currentTarget.style.color = "#fff"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#a1a1aa"; }}>
                            {item.icon}{item.label}
                          </Link>
                        ))}

                        <div style={{ borderTop: "1px solid #27272a", paddingTop: ".25rem", marginTop: ".25rem" }}>
                          <button onClick={handleLogout}
                            style={{ display: "flex", alignItems: "center", gap: ".625rem", width: "100%", padding: ".625rem .75rem", fontSize: ".875rem", color: "#ef4444", background: "transparent", border: "none", borderRadius: ".375rem", cursor: "pointer" }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = "#2d0a0a")}
                            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                            <LogOut size={14} /> Logout
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div style={{ display: "flex", gap: ".5rem" }}>
                    <Link href="/login"    style={{ padding: ".5rem 1rem", background: "transparent", border: "1px solid #27272a", borderRadius: "8px", fontSize: ".875rem", color: "#a1a1aa", textDecoration: "none" }}>Login</Link>
                    <Link href="/register" style={{ padding: ".5rem 1rem", background: "#FFD700", borderRadius: "8px", fontSize: ".875rem", fontWeight: 600, color: "#0a0a0a", textDecoration: "none" }}>Sign Up</Link>
                  </div>
                )}
              </div>

              {/* Hamburger */}
              <button onClick={toggleMobileMenu} style={{ ...S.iconBtn }} className="hdr-ham">
                {isMobileMenuOpen ? <X size={17} color="#fff" /> : <Menu size={17} color="#a1a1aa" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div style={{ background: "#111", borderTop: "1px solid #27272a", padding: "1rem", animation: "fade-in-up .2s ease" }}>
            {NAV_LINKS.map((link) => (
              <Link key={link.label} href={link.href} onClick={closeMobileMenu}
                style={{ display: "block", padding: ".75rem 1rem", fontSize: ".9375rem", color: "#a1a1aa", borderRadius: "8px", textDecoration: "none" }}>
                {link.label}
              </Link>
            ))}
            <div style={{ borderTop: "1px solid #27272a", paddingTop: ".75rem", marginTop: ".5rem", display: "flex", gap: ".5rem" }}>
              {!isAuthenticated ? (
                <>
                  <Link href="/login"    onClick={closeMobileMenu} style={{ flex: 1, textAlign: "center", padding: ".625rem", background: "#1a1a1a", border: "1px solid #27272a", borderRadius: "8px", color: "#fff", fontSize: ".875rem", textDecoration: "none" }}>Login</Link>
                  <Link href="/register" onClick={closeMobileMenu} style={{ flex: 1, textAlign: "center", padding: ".625rem", background: "#FFD700", borderRadius: "8px", color: "#0a0a0a", fontWeight: 600, fontSize: ".875rem", textDecoration: "none" }}>Sign Up</Link>
                </>
              ) : (
                <Link href="/dashboard" onClick={closeMobileMenu} style={{ flex: 1, textAlign: "center", padding: ".625rem", background: "#1a1a1a", border: "1px solid #27272a", borderRadius: "8px", color: "#fff", fontSize: ".875rem", textDecoration: "none" }}>My Account</Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Search overlay */}
      {searchOpen && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.85)", backdropFilter: "blur(4px)", zIndex: 60, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: "10vh", animation: "fade-in .2s ease" }}
          onClick={(e) => e.target === e.currentTarget && setSearchOpen(false)}
        >
          <div style={{ width: "100%", maxWidth: "600px", margin: "0 1rem", animation: "scale-in .2s ease" }}>
            <form onSubmit={handleSearch} style={{ position: "relative" }}>
              <Search size={18} color="#71717a" style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for gaming mice, keyboards, headsets..."
                style={{ width: "100%", background: "#1a1a1a", border: "1px solid #3f3f46", borderRadius: "12px", padding: "1rem 3rem", fontSize: "1rem", color: "#fff", outline: "none", boxShadow: "0 20px 60px rgba(0,0,0,.9)" }}
              />
              <button type="button" onClick={() => setSearchOpen(false)}
                style={{ position: "absolute", right: "1rem", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", cursor: "pointer" }}>
                <X size={16} color="#71717a" />
              </button>
            </form>

            <div style={{ marginTop: ".75rem", display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => { setQuery(s); router.push(`/products/search?q=${encodeURIComponent(s)}`); setSearchOpen(false); }}
                  style={{ padding: ".375rem .875rem", background: "#1a1a1a", border: "1px solid #27272a", borderRadius: "9999px", fontSize: ".8125rem", color: "#a1a1aa", cursor: "pointer" }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#FFD700"; e.currentTarget.style.color = "#FFD700"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#27272a"; e.currentTarget.style.color = "#a1a1aa"; }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Click-away for dropdowns */}
      {(userOpen || activeMega) && (
        <div style={{ position: "fixed", inset: 0, zIndex: 40 }}
          onClick={() => { setUserOpen(false); setActiveMega(null); }} />
      )}

      <style>{`
        .hdr-nav { display: flex; }
        .hdr-ham { display: none; }
        @media (max-width: 768px) {
          .hdr-nav { display: none !important; }
          .hdr-ham { display: flex !important; }
        }
        @keyframes fade-in      { from{opacity:0}      to{opacity:1} }
        @keyframes fade-in-up   { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes scale-in     { from{opacity:0;transform:scale(.95)} to{opacity:1;transform:scale(1)} }
        @keyframes slide-in-right { from{transform:translateX(100%)} to{transform:translateX(0)} }
      `}</style>
    </>
  );
}

// // frontend/src/components/layout/Header.tsx
// "use client";

// import { useState } from 'react';
// import Link from 'next/link';
// import { useRouter } from 'next/navigation';
// import { Search, ShoppingCart, User, Menu, X } from 'lucide-react';
// import { useCartStore } from '@/store/cartStore';

// export default function Header() {
//   const router = useRouter();
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [searchFocused, setSearchFocused] = useState(false);
//   const { items, toggleCart } = useCartStore();

//   const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

//   const handleSearch = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (searchQuery.trim()) {
//       router.push(`/products/search?q=${encodeURIComponent(searchQuery.trim())}`);
//       setSearchQuery('');
//       setSearchFocused(false);
//       setMobileMenuOpen(false);
//     }
//   };

//   const navLinks = [
//     { href: '/', label: 'Home' },
//     { href: '/products', label: 'Products' },
//     { href: '/categories', label: 'Categories' },
//     { href: '/deals', label: 'Deals' },
//     { href: '/about', label: 'About' },
//   ];

//   return (
//     <header style={{
//       position: 'fixed',
//       top: 0,
//       left: 0,
//       right: 0,
//       backgroundColor: '#0A0A0A',
//       borderBottom: '1px solid #333333',
//       zIndex: 50,
//     }}>
//       <div style={{
//         maxWidth: '1400px',
//         margin: '0 auto',
//         padding: '0 1rem',
//       }}>
//         <div style={{
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'space-between',
//           height: '80px',
//           gap: '2rem',
//         }}>
//           {/* Logo */}
//           <Link href="/" style={{
//             fontSize: '1.75rem',
//             fontWeight: 'bold',
//             color: '#FFD700',
//             textDecoration: 'none',
//             whiteSpace: 'nowrap',
//           }}>
//             EzGadgets
//           </Link>

//           {/* Desktop Search Bar */}
//           <form 
//             onSubmit={handleSearch}
//             style={{
//               flex: 1,
//               maxWidth: '500px',
//               display: 'none',
//             }}
//             className="md:block"
//           >
//             <div style={{
//               position: 'relative',
//               width: '100%',
//             }}>
//               <input
//                 type="text"
//                 placeholder="Search for gaming accessories..."
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 onFocus={() => setSearchFocused(true)}
//                 onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
//                 style={{
//                   width: '100%',
//                   padding: '0.75rem 3rem 0.75rem 1rem',
//                   backgroundColor: '#1A1A1A',
//                   border: `2px solid ${searchFocused ? '#FFD700' : '#333333'}`,
//                   borderRadius: '25px',
//                   color: '#FFFFFF',
//                   fontSize: '0.95rem',
//                   outline: 'none',
//                   transition: 'border-color 0.2s',
//                 }}
//               />
//               <button
//                 type="submit"
//                 style={{
//                   position: 'absolute',
//                   right: '0.5rem',
//                   top: '50%',
//                   transform: 'translateY(-50%)',
//                   padding: '0.5rem',
//                   backgroundColor: '#FFD700',
//                   border: 'none',
//                   borderRadius: '50%',
//                   cursor: 'pointer',
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                 }}
//               >
//                 <Search size={18} color="#0A0A0A" />
//               </button>
//             </div>
//           </form>

//           {/* Desktop Navigation */}
//           <nav style={{ display: 'none' }} className="lg:block">
//             <ul style={{
//               display: 'flex',
//               gap: '2rem',
//               listStyle: 'none',
//               margin: 0,
//               padding: 0,
//             }}>
//               {navLinks.map((link) => (
//                 <li key={link.href}>
//                   <Link
//                     href={link.href}
//                     style={{
//                       color: '#CCCCCC',
//                       textDecoration: 'none',
//                       fontSize: '0.95rem',
//                       fontWeight: '500',
//                       transition: 'color 0.2s',
//                     }}
//                     onMouseEnter={(e) => e.currentTarget.style.color = '#FFD700'}
//                     onMouseLeave={(e) => e.currentTarget.style.color = '#CCCCCC'}
//                   >
//                     {link.label}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </nav>

//           {/* Right Side Icons */}
//           <div style={{
//             display: 'flex',
//             alignItems: 'center',
//             gap: '1rem',
//           }}>
//             {/* Mobile Search Icon */}
//             <button
//               onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
//               style={{
//                 padding: '0.5rem',
//                 backgroundColor: 'transparent',
//                 border: 'none',
//                 color: '#CCCCCC',
//                 cursor: 'pointer',
//               }}
//               className="md:hidden"
//             >
//               <Search size={24} />
//             </button>

//             {/* Account */}
//             <Link
//               href="/account"
//               style={{
//                 padding: '0.5rem',
//                 color: '#CCCCCC',
//                 transition: 'color 0.2s',
//               }}
//               onMouseEnter={(e) => e.currentTarget.style.color = '#FFD700'}
//               onMouseLeave={(e) => e.currentTarget.style.color = '#CCCCCC'}
//             >
//               <User size={24} />
//             </Link>

//             {/* Cart */}
//             <button
//               onClick={toggleCart}
//               style={{
//                 position: 'relative',
//                 padding: '0.5rem',
//                 backgroundColor: 'transparent',
//                 border: 'none',
//                 color: '#CCCCCC',
//                 cursor: 'pointer',
//                 transition: 'color 0.2s',
//               }}
//               onMouseEnter={(e) => e.currentTarget.style.color = '#FFD700'}
//               onMouseLeave={(e) => e.currentTarget.style.color = '#CCCCCC'}
//             >
//               <ShoppingCart size={24} />
//               {totalItems > 0 && (
//                 <span style={{
//                   position: 'absolute',
//                   top: '0',
//                   right: '0',
//                   backgroundColor: '#FFD700',
//                   color: '#0A0A0A',
//                   fontSize: '0.75rem',
//                   fontWeight: 'bold',
//                   padding: '0.125rem 0.375rem',
//                   borderRadius: '10px',
//                   minWidth: '18px',
//                   textAlign: 'center',
//                 }}>
//                   {totalItems > 99 ? '99+' : totalItems}
//                 </span>
//               )}
//             </button>

//             {/* Mobile Menu Toggle */}
//             <button
//               onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
//               style={{
//                 padding: '0.5rem',
//                 backgroundColor: 'transparent',
//                 border: 'none',
//                 color: '#CCCCCC',
//                 cursor: 'pointer',
//               }}
//               className="lg:hidden"
//             >
//               {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
//             </button>
//           </div>
//         </div>

//         {/* Mobile Menu */}
//         {mobileMenuOpen && (
//           <div style={{
//             paddingBottom: '1rem',
//             borderTop: '1px solid #333333',
//             marginTop: '-1px',
//           }}
//           className="lg:hidden"
//           >
//             {/* Mobile Search */}
//             <form 
//               onSubmit={handleSearch}
//               style={{
//                 padding: '1rem 0',
//               }}
//             >
//               <div style={{ position: 'relative' }}>
//                 <input
//                   type="text"
//                   placeholder="Search products..."
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   style={{
//                     width: '100%',
//                     padding: '0.75rem 3rem 0.75rem 1rem',
//                     backgroundColor: '#1A1A1A',
//                     border: '2px solid #333333',
//                     borderRadius: '25px',
//                     color: '#FFFFFF',
//                     fontSize: '0.95rem',
//                     outline: 'none',
//                   }}
//                 />
//                 <button
//                   type="submit"
//                   style={{
//                     position: 'absolute',
//                     right: '0.5rem',
//                     top: '50%',
//                     transform: 'translateY(-50%)',
//                     padding: '0.5rem',
//                     backgroundColor: '#FFD700',
//                     border: 'none',
//                     borderRadius: '50%',
//                     cursor: 'pointer',
//                     display: 'flex',
//                     alignItems: 'center',
//                     justifyContent: 'center',
//                   }}
//                 >
//                   <Search size={18} color="#0A0A0A" />
//                 </button>
//               </div>
//             </form>

//             {/* Mobile Navigation */}
//             <nav>
//               <ul style={{
//                 listStyle: 'none',
//                 margin: 0,
//                 padding: 0,
//               }}>
//                 {navLinks.map((link) => (
//                   <li key={link.href}>
//                     <Link
//                       href={link.href}
//                       onClick={() => setMobileMenuOpen(false)}
//                       style={{
//                         display: 'block',
//                         padding: '0.875rem 0',
//                         color: '#CCCCCC',
//                         textDecoration: 'none',
//                         fontSize: '1rem',
//                         borderBottom: '1px solid #1A1A1A',
//                       }}
//                     >
//                       {link.label}
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </nav>
//           </div>
//         )}
//       </div>
//     </header>
//   );
// }