import logo from "../assets/eshwari-motors-logo.png";

export default function BrandLogo({
  title = "Eshwari",
  highlight = "Motors",
  subtitle = "",
  size = 42,
  showText = true,
}) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
      <img
        src={logo}
        alt={`${title} ${highlight}`.trim()}
        width={size}
        height={size}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: "50%",
          objectFit: "cover",
          flexShrink: 0,
        }}
      />
      {showText && (
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
          <span style={{ fontWeight: 700, fontSize: "1.15rem" }}>
            {title}
            {highlight && <span style={{ color: "inherit" }}> {highlight}</span>}
          </span>
          {subtitle && (
            <span style={{ fontSize: "0.75rem", opacity: 0.75, fontWeight: 500 }}>
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}