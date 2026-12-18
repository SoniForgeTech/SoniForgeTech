import BrandMark from "./icons/brandMarks";

/**
 * PlatformMark.jsx — renders a company channel's mark. Channels supply a
 * `brand` key (e.g. "fiverr") resolved to the real logo by BrandMark.
 */
export default function PlatformMark({ platform, size = 24 }) {
  return <BrandMark name={platform.brand} size={size} />;
}
