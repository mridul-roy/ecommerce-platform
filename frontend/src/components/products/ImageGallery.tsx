// frontend/src/components/products/ImageGallery.tsx
"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { BACKEND_URL } from "@/services/api";



interface Image {
  id: number;
  image: string;
  alt_text?: string;
  is_primary?: boolean;
}

interface Props {
  images: Image[];
  productName: string;
}

export function ImageGallery({ images, productName }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

//   const BASE = "http://localhost:8000";
    const getImageUrl = (url: string) => {
  if (!url) return "";

  if (url.startsWith("http")) {
    return url;
  }

  return `${BACKEND_URL}${url}`;
};

  // Use placeholder if no images
  const imgList = images.length > 0
    ? images
    : [{ id: 0, image: "", alt_text: productName, is_primary: true }];

  const active = imgList[activeIndex];

  const prev = () => setActiveIndex((i) => (i === 0 ? imgList.length - 1 : i - 1));
  const next = () => setActiveIndex((i) => (i === imgList.length - 1 ? 0 : i + 1));


// console.log(active.image);
// console.log(`${BACKEND_URL}${active.image}`);

    console.log("IMAGES:", images);
    console.log("ACTIVE:", active);

  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>

        {/* Main image */}
        <div
          style={{
            position: "relative",
            aspectRatio: "1/1",
            background: "#0F0F0F",
            borderRadius: "16px",
            overflow: "hidden",
            border: "1px solid #1F1F1F",
            cursor: "zoom-in",
          }}
          onClick={() => setZoomed(true)}
        >
          {active.image ? (
            <img
              src={getImageUrl(active.image)}
              alt={active.alt_text || productName}
              style={{
                width: "100%", height: "100%",
                objectFit: "contain",
                transition: "transform 0.3s ease",
              }}
            />
          ) : (
            <div style={{
              width: "100%", height: "100%",
              display: "flex", alignItems: "center",
              justifyContent: "center",
              fontSize: "5rem",
              color: "#2A2A2A",
            }}>
              🎮
            </div>
          )}

          {/* Zoom hint */}
          <div style={{
            position: "absolute", bottom: "12px", right: "12px",
            background: "rgba(0,0,0,0.6)",
            border: "1px solid #27272A",
            borderRadius: "6px",
            padding: "6px",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <ZoomIn size={14} color="#A1A1AA" />
          </div>

          {/* Arrows (only if multiple images) */}
          {imgList.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); prev(); }}
                style={{
                  position: "absolute", left: "10px", top: "50%",
                  transform: "translateY(-50%)",
                  width: "32px", height: "32px",
                  background: "rgba(0,0,0,0.7)",
                  border: "1px solid #27272A",
                  borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <ChevronLeft size={15} color="#FFFFFF" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); next(); }}
                style={{
                  position: "absolute", right: "10px", top: "50%",
                  transform: "translateY(-50%)",
                  width: "32px", height: "32px",
                  background: "rgba(0,0,0,0.7)",
                  border: "1px solid #27272A",
                  borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <ChevronRight size={15} color="#FFFFFF" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnails */}
        {imgList.length > 1 && (
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {imgList.map((img, i) => (
              <button
                key={img.id || i}
                onClick={() => setActiveIndex(i)}
                style={{
                  width: "68px", height: "68px",
                  borderRadius: "8px",
                  overflow: "hidden",
                  border: `2px solid ${i === activeIndex ? "#FFD700" : "#1F1F1F"}`,
                  background: "#0F0F0F",
                  cursor: "pointer",
                  padding: 0,
                  transition: "border-color 0.15s ease",
                  flexShrink: 0,
                }}
              >
                {img.image ? (
                  <img
                    src={getImageUrl(active.image)}
                    alt={img.alt_text || `Image ${i + 1}`}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <div style={{
                    width: "100%", height: "100%",
                    display: "flex", alignItems: "center",
                    justifyContent: "center", fontSize: "1.5rem",
                  }}>
                    🎮
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox / zoom modal */}
      {zoomed && active.image && (
        <div
          onClick={() => setZoomed(false)}
          style={{
            position: "fixed", inset: 0,
            background: "rgba(0,0,0,0.92)",
            zIndex: 100,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "zoom-out",
            animation: "fade-in 0.2s ease",
          }}
        >
          <img
            src={getImageUrl(active.image)}
            alt={active.alt_text || productName}
            style={{
              maxWidth: "90vw", maxHeight: "90vh",
              objectFit: "contain",
              borderRadius: "8px",
            }}
          />
          <button
            onClick={() => setZoomed(false)}
            style={{
              position: "absolute", top: "20px", right: "20px",
              background: "#1A1A1A",
              border: "1px solid #27272A",
              borderRadius: "8px",
              padding: "8px 14px",
              color: "#FFFFFF",
              cursor: "pointer",
              fontSize: "0.875rem",
            }}
          >
            Close ✕
          </button>
        </div>
      )}

      <style>{`@keyframes fade-in { from{opacity:0} to{opacity:1} }`}</style>
    </>
  );
}