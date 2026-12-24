export function Delta({ value, text, good = "up" }: { value: number; text: string; good?: "up" | "down" }) {
  const up = value >= 0;
  const fine = up === (good === "up");
  return (
    <span className="bk-delta bk-num" data-tone={fine ? "good" : "bad"}>
      {/* a small solid triangle, pointing the way it moved (Lorenzo, 2026-12-05) */}
      <svg width="8" height="7" viewBox="0 0 8 7" aria-hidden="true" style={up ? undefined : { rotate: "180deg" }}>
        <path d="M4 0.6 7.6 6.4H0.4Z" fill="currentColor" strokeLinejoin="round" />
      </svg>
      <span className="bk-sr">{up ? "up " : "down "}</span>
      {text}
    </span>
  );
}
