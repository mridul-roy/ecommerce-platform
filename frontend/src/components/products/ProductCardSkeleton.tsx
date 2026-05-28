// frontend/src/components/products/ProductCardSkeleton.tsx
export default function ProductCardSkeleton() {
  return (
    <div style={{
      backgroundColor: '#1A1A1A',
      border: '1px solid #333333',
      borderRadius: '12px',
      overflow: 'hidden',
      animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
    }}>
      {/* Image Skeleton */}
      <div style={{
        width: '100%',
        aspectRatio: '1',
        backgroundColor: '#2A2A2A',
      }} />

      {/* Content Skeleton */}
      <div style={{ padding: '1rem' }}>
        {/* Brand */}
        <div style={{
          width: '40%',
          height: '14px',
          backgroundColor: '#2A2A2A',
          borderRadius: '4px',
          marginBottom: '0.5rem',
        }} />

        {/* Product Name */}
        <div style={{
          width: '80%',
          height: '16px',
          backgroundColor: '#2A2A2A',
          borderRadius: '4px',
          marginBottom: '0.75rem',
        }} />

        {/* Rating */}
        <div style={{
          width: '60%',
          height: '14px',
          backgroundColor: '#2A2A2A',
          borderRadius: '4px',
          marginBottom: '0.75rem',
        }} />

        {/* Price */}
        <div style={{
          width: '50%',
          height: '20px',
          backgroundColor: '#2A2A2A',
          borderRadius: '4px',
          marginBottom: '0.75rem',
        }} />

        {/* Button */}
        <div style={{
          width: '100%',
          height: '40px',
          backgroundColor: '#2A2A2A',
          borderRadius: '8px',
        }} />
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </div>
  );
}

// // frontend/src/components/products/ProductCardSkeleton.tsx
// "use client";

// export function ProductCardSkeleton() {
//   return (
//     <div
//       style={{
//         background: "#111111",
//         border: "1px solid #1F1F1F",
//         borderRadius: "12px",
//         overflow: "hidden",
//       }}
//     >
//       {/* Image */}
//       <div
//         style={{
//           aspectRatio: "1/1",
//           background:
//             "linear-gradient(90deg,#1a1a1a 0%,rgba(255,255,255,.04) 50%,#1a1a1a 100%)",
//           backgroundSize: "200% 100%",
//           animation: "skshimmer 1.5s infinite",
//         }}
//       />

//       {/* Info */}
//       <div
//         style={{
//           padding: "0.875rem",
//           display: "flex",
//           flexDirection: "column",
//           gap: "0.5rem",
//         }}
//       >
//         {[["40%", "10px"], ["85%", "14px"], ["65%", "14px"], ["50%", "20px"]].map(
//           ([w, h], i) => (
//             <div
//               key={i}
//               style={{
//                 height: h,
//                 width: w,
//                 borderRadius: "4px",
//                 background:
//                   "linear-gradient(90deg,#1a1a1a 0%,rgba(255,255,255,.04) 50%,#1a1a1a 100%)",
//                 backgroundSize: "200% 100%",
//                 animation: "skshimmer 1.5s infinite",
//               }}
//             />
//           )
//         )}
//       </div>

//       <style>{`
//         @keyframes skshimmer {
//           from { background-position: -200% 0 }
//           to   { background-position:  200% 0 }
//         }
//       `}</style>
//     </div>
//   );
// }