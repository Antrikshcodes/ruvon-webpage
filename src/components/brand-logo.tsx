import Image from "next/image";
import Link from "next/link";

export function BrandLogo() {
  return (
    <Link className="brand" href="/" aria-label="RUVON STUDIO home">
      <Image
        className="brand-logo-image"
        src="/ruvon-studio-logo-dark.png"
        alt=""
        width={48}
        height={48}
      />
      <span className="brand-name">
        RUVON<span>STUDIO</span>
      </span>
    </Link>
  );
}
