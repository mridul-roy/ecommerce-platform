// frontend/src/app/checkout/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Check, ChevronRight, MapPin,
  CreditCard, ShoppingBag, ArrowLeft,
} from "lucide-react";
import api from "@/services/api";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";

type Step = "shipping" | "payment" | "review";

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { subtotal, clearCart } = useCartStore();

  const [step, setStep] = useState<Step>("shipping");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Shipping form state
  const [shipping, setShipping] = useState({
    full_name: "",
    phone: "",
    address_line1: "",
    address_line2: "",
    city: "Dhaka",
    state: "",
    postal_code: "",
    country: "Bangladesh",
  });

  const [useExistingAddress, setUseExistingAddress] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [notes, setNotes] = useState("");

  // Redirect if not logged in
  useEffect(() => {
    if (!isAuthenticated) {
      toast.error("Please login to checkout");
      router.push("/login?redirect=/checkout");
    }
  }, [isAuthenticated, router]);

  // Fetch cart
  const { data: cartData } = useQuery({
    queryKey: ["checkout-cart"],
    queryFn: async () => {
      const res = await api.get("/cart/");
      return res.data.data;
    },
  });

  // Fetch addresses
  const { data: addressesData } = useQuery({
    queryKey: ["addresses"],
    queryFn: async () => {
      const res = await api.get("/auth/addresses/");
      return res.data.data || [];
    },
    enabled: isAuthenticated,
  });

  const cartItems = cartData?.items || [];
  const cartSubtotal = cartData?.subtotal || subtotal || 0;
  const shippingCost = cartSubtotal >= 2000 ? 0 : 60;
  const total = cartSubtotal + shippingCost;

  // Pre-fill from default address
  useEffect(() => {
    if (addressesData?.length > 0) {
      setUseExistingAddress(true);
      const defaultAddr = addressesData.find((a: any) => a.is_default) || addressesData[0];
      if (defaultAddr) {
        setSelectedAddressId(defaultAddr.id);
      }
    }
  }, [addressesData]);

  const handlePlaceOrder = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const orderPayload: any = {
        payment_method: paymentMethod,
        customer_notes: notes,
      };

      if (useExistingAddress && selectedAddressId) {
        orderPayload.shipping_address_id = selectedAddressId;
      } else {
        if (!shipping.full_name || !shipping.address_line1 || !shipping.city) {
          toast.error("Please fill in all required shipping fields");
          setIsSubmitting(false);
          return;
        }
        orderPayload.shipping_full_name    = shipping.full_name;
        orderPayload.shipping_phone        = shipping.phone;
        orderPayload.shipping_address_line1 = shipping.address_line1;
        orderPayload.shipping_address_line2 = shipping.address_line2;
        orderPayload.shipping_city         = shipping.city;
        orderPayload.shipping_state        = shipping.state;
        orderPayload.shipping_postal_code  = shipping.postal_code;
        orderPayload.shipping_country      = shipping.country;
      }

      const orderRes = await api.post("/orders/create/", orderPayload);
      const order = orderRes.data.data;

      // For COD — go directly to success
      if (paymentMethod === "cod") {
        await api.post("/payments/initiate/", {
          order_number: order.order_number,
          gateway_name: "cod",
        });
        clearCart();
        router.push(`/checkout/success?order=${order.order_number}`);
        return;
      }

      // For SSLCommerz
      if (paymentMethod === "sslcommerz") {
        const payRes = await api.post("/payments/initiate/", {
          order_number: order.order_number,
          gateway_name: "sslcommerz",
        });
        const redirectUrl = payRes.data.data?.redirect_url;
        if (redirectUrl) {
          clearCart();
          window.location.href = redirectUrl;
        }
        return;
      }

      // For bKash / Nagad — show success for now
      clearCart();
      router.push(`/checkout/success?order=${order.order_number}`);

    } catch (err: any) {
      const msg = err?.response?.data?.message || "Order placement failed. Please try again.";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps: { key: Step; label: string; icon: React.ReactNode }[] = [
    { key: "shipping", label: "Shipping",  icon: <MapPin size={15} /> },
    { key: "payment",  label: "Payment",   icon: <CreditCard size={15} /> },
    { key: "review",   label: "Review",    icon: <ShoppingBag size={15} /> },
  ];

  const stepIndex = steps.findIndex((s) => s.key === step);

  if (!isAuthenticated) return null;

  return (
    <div style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <div className="container" style={{ padding: "2rem 1rem" }}>

        {/* Back button */}
        <button
          onClick={() => step === "shipping" ? router.push("/cart") : setStep(steps[stepIndex - 1].key)}
          style={{
            display: "flex", alignItems: "center", gap: "0.375rem",
            background: "transparent", border: "none",
            fontSize: "0.875rem", color: "#71717A",
            cursor: "pointer", marginBottom: "1.5rem",
          }}
        >
          <ArrowLeft size={15} />
          {step === "shipping" ? "Back to Cart" : "Previous Step"}
        </button>

        {/* Step indicator */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0", marginBottom: "2rem" }}>
          {steps.map((s, i) => (
            <div key={s.key} style={{ display: "flex", alignItems: "center" }}>
              <div style={{
                display: "flex", alignItems: "center", gap: "0.5rem",
                padding: "0.5rem 1rem",
              }}>
                <div style={{
                  width: "28px", height: "28px",
                  borderRadius: "50%",
                  background: i < stepIndex ? "#22C55E" : i === stepIndex ? "#FFD700" : "#1A1A1A",
                  border: `2px solid ${i < stepIndex ? "#22C55E" : i === stepIndex ? "#FFD700" : "#27272A"}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: i <= stepIndex ? "#0A0A0A" : "#52525B",
                  flexShrink: 0,
                }}>
                  {i < stepIndex ? <Check size={13} /> : s.icon}
                </div>
                <span style={{
                  fontSize: "0.875rem",
                  fontWeight: i === stepIndex ? 700 : 400,
                  color: i === stepIndex ? "#FFFFFF" : i < stepIndex ? "#22C55E" : "#52525B",
                }}>
                  {s.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div style={{
                  width: "40px", height: "2px",
                  background: i < stepIndex ? "#22C55E" : "#27272A",
                }} />
              )}
            </div>
          ))}
        </div>

        {/* Main grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 360px",
          gap: "1.5rem",
          alignItems: "flex-start",
        }}
          className="co-grid"
        >
          {/* Left — Form */}
          <div style={{
            background: "#111111",
            border: "1px solid #1F1F1F",
            borderRadius: "12px",
            padding: "1.5rem",
          }}>

            {/* ── STEP 1: Shipping ─────────────────────── */}
            {step === "shipping" && (
              <div>
                <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "1.5rem" }}>
                  Shipping Address
                </h2>

                {/* Use existing address */}
                {addressesData && addressesData.length > 0 && (
                  <div style={{ marginBottom: "1.25rem" }}>
                    <div style={{ display: "flex", gap: "0.75rem", marginBottom: "0.75rem" }}>
                      <button
                        onClick={() => setUseExistingAddress(true)}
                        style={{
                          flex: 1, padding: "0.625rem",
                          background: useExistingAddress ? "rgba(255,215,0,0.1)" : "#1A1A1A",
                          border: `1px solid ${useExistingAddress ? "rgba(255,215,0,0.3)" : "#27272A"}`,
                          borderRadius: "8px", color: useExistingAddress ? "#FFD700" : "#A1A1AA",
                          fontSize: "0.875rem", fontWeight: 600, cursor: "pointer",
                        }}
                      >
                        Saved Address
                      </button>
                      <button
                        onClick={() => setUseExistingAddress(false)}
                        style={{
                          flex: 1, padding: "0.625rem",
                          background: !useExistingAddress ? "rgba(255,215,0,0.1)" : "#1A1A1A",
                          border: `1px solid ${!useExistingAddress ? "rgba(255,215,0,0.3)" : "#27272A"}`,
                          borderRadius: "8px", color: !useExistingAddress ? "#FFD700" : "#A1A1AA",
                          fontSize: "0.875rem", fontWeight: 600, cursor: "pointer",
                        }}
                      >
                        New Address
                      </button>
                    </div>

                    {useExistingAddress && (
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                        {addressesData.map((addr: any) => (
                          <button
                            key={addr.id}
                            onClick={() => setSelectedAddressId(addr.id)}
                            style={{
                              textAlign: "left",
                              padding: "0.875rem 1rem",
                              background: selectedAddressId === addr.id ? "rgba(255,215,0,0.06)" : "#1A1A1A",
                              border: `2px solid ${selectedAddressId === addr.id ? "#FFD700" : "#27272A"}`,
                              borderRadius: "8px",
                              cursor: "pointer",
                            }}
                          >
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
                              <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "#FFFFFF" }}>
                                {addr.full_name}
                              </span>
                              {addr.is_default && (
                                <span style={{ fontSize: "0.7rem", background: "#052E16", color: "#22C55E", padding: "2px 6px", borderRadius: "4px" }}>
                                  Default
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: "0.8125rem", color: "#71717A" }}>
                              {addr.address_line1}, {addr.city}, {addr.country}
                            </p>
                            <p style={{ fontSize: "0.8125rem", color: "#71717A" }}>
                              {addr.phone_number}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* New address form */}
                {!useExistingAddress && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <FormRow>
                      <FormField label="Full Name *" value={shipping.full_name} onChange={(v) => setShipping({ ...shipping, full_name: v })} placeholder="Your full name" />
                      <FormField label="Phone Number" value={shipping.phone} onChange={(v) => setShipping({ ...shipping, phone: v })} placeholder="+880..." />
                    </FormRow>
                    <FormField label="Address Line 1 *" value={shipping.address_line1} onChange={(v) => setShipping({ ...shipping, address_line1: v })} placeholder="House/Road/Area" />
                    <FormField label="Address Line 2" value={shipping.address_line2} onChange={(v) => setShipping({ ...shipping, address_line2: v })} placeholder="Apartment, suite, etc. (optional)" />
                    <FormRow>
                      <FormField label="City *" value={shipping.city} onChange={(v) => setShipping({ ...shipping, city: v })} placeholder="Dhaka" />
                      <FormField label="State / Division" value={shipping.state} onChange={(v) => setShipping({ ...shipping, state: v })} placeholder="Dhaka Division" />
                    </FormRow>
                    <FormRow>
                      <FormField label="Postal Code" value={shipping.postal_code} onChange={(v) => setShipping({ ...shipping, postal_code: v })} placeholder="1200" />
                      <FormField label="Country" value={shipping.country} onChange={(v) => setShipping({ ...shipping, country: v })} placeholder="Bangladesh" />
                    </FormRow>
                  </div>
                )}

                <button
                  onClick={() => setStep("payment")}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                    width: "100%", marginTop: "1.5rem",
                    padding: "0.875rem",
                    background: "#FFD700", color: "#0A0A0A",
                    border: "none", borderRadius: "8px",
                    fontWeight: 700, fontSize: "0.9375rem",
                    cursor: "pointer",
                  }}
                >
                  Continue to Payment <ChevronRight size={16} />
                </button>
              </div>
            )}

            {/* ── STEP 2: Payment ──────────────────────── */}
            {step === "payment" && (
              <div>
                <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "1.5rem" }}>
                  Payment Method
                </h2>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {[
                    { id: "cod",         label: "Cash on Delivery",   desc: "Pay when your order arrives",          emoji: "💵" },
                    { id: "bkash",       label: "bKash",              desc: "Mobile banking — instant & secure",    emoji: "📱" },
                    { id: "nagad",       label: "Nagad",              desc: "Fast mobile payment",                  emoji: "📲" },
                    { id: "sslcommerz",  label: "Card / Other",       desc: "Visa, Mastercard, Rocket via SSLCommerz", emoji: "💳" },
                  ].map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      style={{
                        display: "flex", alignItems: "center", gap: "1rem",
                        padding: "1rem 1.25rem",
                        background: paymentMethod === method.id ? "rgba(255,215,0,0.06)" : "#1A1A1A",
                        border: `2px solid ${paymentMethod === method.id ? "#FFD700" : "#27272A"}`,
                        borderRadius: "10px",
                        cursor: "pointer", textAlign: "left",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <span style={{ fontSize: "1.75rem" }}>{method.emoji}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "0.9375rem", fontWeight: 600, color: paymentMethod === method.id ? "#FFD700" : "#FFFFFF" }}>
                          {method.label}
                        </div>
                        <div style={{ fontSize: "0.8125rem", color: "#71717A" }}>
                          {method.desc}
                        </div>
                      </div>
                      <div style={{
                        width: "20px", height: "20px",
                        borderRadius: "50%",
                        border: `2px solid ${paymentMethod === method.id ? "#FFD700" : "#3F3F46"}`,
                        background: paymentMethod === method.id ? "#FFD700" : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0,
                      }}>
                        {paymentMethod === method.id && (
                          <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#0A0A0A" }} />
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Order notes */}
                <div style={{ marginTop: "1.25rem" }}>
                  <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#FFFFFF", display: "block", marginBottom: "0.5rem" }}>
                    Order Notes (optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any special instructions? e.g. Please call before delivery"
                    rows={3}
                    style={{
                      width: "100%",
                      background: "#1A1A1A",
                      border: "1px solid #27272A",
                      borderRadius: "8px",
                      padding: "0.75rem 1rem",
                      fontSize: "0.875rem",
                      color: "#FFFFFF",
                      resize: "vertical",
                      outline: "none",
                    }}
                  />
                </div>

                <button
                  onClick={() => setStep("review")}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                    width: "100%", marginTop: "1.5rem",
                    padding: "0.875rem",
                    background: "#FFD700", color: "#0A0A0A",
                    border: "none", borderRadius: "8px",
                    fontWeight: 700, fontSize: "0.9375rem", cursor: "pointer",
                  }}
                >
                  Review Order <ChevronRight size={16} />
                </button>
              </div>
            )}

            {/* ── STEP 3: Review ───────────────────────── */}
            {step === "review" && (
              <div>
                <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "1.5rem" }}>
                  Review & Place Order
                </h2>

                {/* Shipping summary */}
                <div style={{ padding: "1rem", background: "#1A1A1A", borderRadius: "8px", marginBottom: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                    <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#FFFFFF" }}>Shipping Address</span>
                    <button onClick={() => setStep("shipping")} style={{ fontSize: "0.75rem", color: "#FFD700", background: "transparent", border: "none", cursor: "pointer" }}>Edit</button>
                  </div>
                  {useExistingAddress && selectedAddressId ? (
                    (() => {
                      const addr = addressesData?.find((a: any) => a.id === selectedAddressId);
                      return addr ? (
                        <p style={{ fontSize: "0.8125rem", color: "#A1A1AA" }}>
                          {addr.full_name} · {addr.address_line1}, {addr.city}
                        </p>
                      ) : null;
                    })()
                  ) : (
                    <p style={{ fontSize: "0.8125rem", color: "#A1A1AA" }}>
                      {shipping.full_name} · {shipping.address_line1}, {shipping.city}
                    </p>
                  )}
                </div>

                {/* Payment summary */}
                <div style={{ padding: "1rem", background: "#1A1A1A", borderRadius: "8px", marginBottom: "1.5rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#FFFFFF" }}>Payment Method</span>
                    <button onClick={() => setStep("payment")} style={{ fontSize: "0.75rem", color: "#FFD700", background: "transparent", border: "none", cursor: "pointer" }}>Edit</button>
                  </div>
                  <p style={{ fontSize: "0.8125rem", color: "#A1A1AA", marginTop: "0.25rem" }}>
                    {{ cod: "Cash on Delivery 💵", bkash: "bKash 📱", nagad: "Nagad 📲", sslcommerz: "Card / SSLCommerz 💳" }[paymentMethod]}
                  </p>
                </div>

                {/* Cart items summary */}
                <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem", marginBottom: "1.5rem" }}>
                  {cartItems.map((item: any) => (
                    <div key={item.id} style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
                      <div style={{
                        width: "44px", height: "44px",
                        background: "#1A1A1A", borderRadius: "6px",
                        overflow: "hidden", flexShrink: 0,
                      }}>
                        {item.product?.primary_image ? (
                          <img src={`http://localhost:8000${item.product.primary_image.image}`} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>🎮</div>}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: "0.875rem", color: "#FFFFFF", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {item.product?.name}
                        </p>
                        <p style={{ fontSize: "0.75rem", color: "#71717A" }}>Qty: {item.quantity}</p>
                      </div>
                      <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "#FFD700", flexShrink: 0 }}>
                        ৳{Number(item.total_price).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Place order button */}
                <button
                  onClick={handlePlaceOrder}
                  disabled={isSubmitting}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                    width: "100%",
                    padding: "1rem",
                    background: isSubmitting ? "#B8960C" : "#FFD700",
                    color: "#0A0A0A",
                    border: "none", borderRadius: "8px",
                    fontWeight: 800, fontSize: "1rem",
                    cursor: isSubmitting ? "wait" : "pointer",
                  }}
                >
                  {isSubmitting ? "Placing Order..." : `Place Order · ৳${Number(total).toLocaleString()}`}
                </button>
                <p style={{ fontSize: "0.75rem", color: "#52525B", textAlign: "center", marginTop: "0.75rem" }}>
                  By placing your order you agree to our Terms of Service
                </p>
              </div>
            )}
          </div>

          {/* Right — Order summary */}
          <div style={{
            background: "#111111",
            border: "1px solid #1F1F1F",
            borderRadius: "12px",
            padding: "1.25rem",
            position: "sticky",
            top: "80px",
          }}>
            <h3 style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "1rem" }}>
              Order Summary
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1rem" }}>
              {cartItems.slice(0, 3).map((item: any) => (
                <div key={item.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8125rem" }}>
                  <span style={{ color: "#A1A1AA", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "60%" }}>
                    {item.product?.name} × {item.quantity}
                  </span>
                  <span style={{ color: "#FFFFFF", flexShrink: 0 }}>৳{Number(item.total_price).toLocaleString()}</span>
                </div>
              ))}
              {cartItems.length > 3 && (
                <p style={{ fontSize: "0.75rem", color: "#52525B" }}>
                  +{cartItems.length - 3} more item(s)
                </p>
              )}
            </div>

            <div style={{ borderTop: "1px solid #27272A", paddingTop: "0.875rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
                <span style={{ color: "#A1A1AA" }}>Subtotal</span>
                <span style={{ color: "#FFFFFF" }}>৳{Number(cartSubtotal).toLocaleString()}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
                <span style={{ color: "#A1A1AA" }}>Shipping</span>
                <span style={{ color: shippingCost === 0 ? "#22C55E" : "#FFFFFF" }}>
                  {shippingCost === 0 ? "FREE" : `৳${shippingCost}`}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "0.5rem", borderTop: "1px solid #1F1F1F" }}>
                <span style={{ fontWeight: 700, color: "#FFFFFF" }}>Total</span>
                <span style={{ fontWeight: 900, fontSize: "1.125rem", color: "#FFD700" }}>
                  ৳{Number(total).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .co-grid { grid-template-columns: 1fr 360px; }
        @media (max-width: 768px) { .co-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}

function FormRow({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
      {children}
    </div>
  );
}

function FormField({ label, value, onChange, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  return (
    <div>
      <label style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.375rem" }}>
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input"
      />
    </div>
  );
}