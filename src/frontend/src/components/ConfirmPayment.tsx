import BtnPrimary from "./BtnPrimary";
import BtnSecondary from "./BtnSecondary";

interface Props {
  tariff: number;
  name: string;
  price: string;
  duration: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export default function ConfirmPayment({ tariff, name, price, duration, onConfirm, onCancel, loading }: Props) {
  return (
    <div
      className="rounded-2xl p-8 flex flex-col gap-6"
      style={{
        background: "rgba(255,255,255,0.08)",
        border: "1px solid rgba(255,255,255,0.2)",
        backdropFilter: "blur(24px)",
        boxShadow: "0 8px 40px rgba(0,0,0,0.22)",
      }}
    >
      <div>
        <h2 className="text-xl font-bold text-white mb-1">Confirm your order</h2>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>
          By clicking "Pay & Generate" you agree to the payment terms.
        </p>
      </div>

      {/* Order summary */}
      <div
        className="rounded-xl p-5 flex flex-col gap-3"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <div className="flex justify-between text-sm">
          <span style={{ color: "rgba(255,255,255,0.5)" }}>Tariff</span>
          <span className="text-white font-medium">{name}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span style={{ color: "rgba(255,255,255,0.5)" }}>Delivery time</span>
          <span className="text-white font-medium">{duration}</span>
        </div>
        <div
          className="flex justify-between pt-3 mt-1"
          style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}
        >
          <span className="text-white font-semibold">Total</span>
          <span
            className="text-2xl font-black"
            style={{
              background: "linear-gradient(180deg,#ffffff,#7ba4ff)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {price}
          </span>
        </div>
      </div>

      <p className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
        Payment processing will be available soon. For now, generation is free during beta.
      </p>

      <div className="flex gap-3">
        <BtnPrimary onClick={onConfirm} disabled={loading}>
          {loading ? "Processing…" : "Pay & Generate →"}
        </BtnPrimary>
        <BtnSecondary onClick={onCancel} disabled={loading}>
          Back
        </BtnSecondary>
      </div>
    </div>
  );
}
