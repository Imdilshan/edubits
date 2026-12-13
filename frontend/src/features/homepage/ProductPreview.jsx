export default function ProductPreview({ image = "Resources", sizes, alt, ...props }) {
  const base = `/images/homepage/${image}`;
  return (
    <img
      src={`${base}-1600.webp`}
      srcSet={`${base}-800.webp 800w, ${base}-1600.webp 1600w`}
      sizes={sizes}
      width="1600"
      height="1013"
      alt={alt}
      {...props}
    />
  );
}
