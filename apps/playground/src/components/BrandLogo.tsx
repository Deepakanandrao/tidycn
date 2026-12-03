import logoDark from "../../../../brand/tidycn-logo-v3-dark.svg";
import logoLight from "../../../../brand/tidycn-logo-v3-light.svg";

interface BrandLogoProps {
  /** "auto" switches with light/dark mode; "dark" forces the dark-background logo (e.g. footer). */
  variant?: "auto" | "light" | "dark";
  className?: string;
}

export function BrandLogo({ variant = "auto", className = "h-8 w-auto" }: BrandLogoProps) {
  if (variant === "dark") {
    return <img src={logoDark} alt="Tidycn" className={`block ${className}`} />;
  }

  if (variant === "light") {
    return <img src={logoLight} alt="Tidycn" className={`block ${className}`} />;
  }

  return (
    <>
      <img src={logoLight} alt="Tidycn" className={`block dark:hidden ${className}`} />
      <img src={logoDark} alt="Tidycn" className={`hidden dark:block ${className}`} />
    </>
  );
}
