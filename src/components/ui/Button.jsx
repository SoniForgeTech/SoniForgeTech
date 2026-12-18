/**
 * Button.jsx — sober, single-accent button.
 * variant: "primary" | "ghost". Renders <a> when `href` is provided.
 */
export default function Button({
  children,
  variant = "primary",
  onClick,
  href,
  type = "button",
  className = "",
  disabled = false,
  ...rest
}) {
  const classes = `btn btn--${variant} ${className}`.trim();

  if (href) {
    return (
      <a className={classes} href={href} onClick={onClick} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button
      className={classes}
      type={type}
      onClick={onClick}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}
