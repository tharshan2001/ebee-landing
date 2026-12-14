import Image from "next/image";

// Two real screens of the product, side by side.
export default function Phones({ shots }: { shots: [src: string, alt: string][] }) {
  return (
    <div className="phones">
      {shots.map(([src, alt]) => <span className="phone" key={src}><Image src={src} alt={alt} width={600} height={1300} /></span>)}
    </div>
  );
}
