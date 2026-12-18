import Image from "next/image";

// Photos from the shop's own Google Maps listing.
const PHOTOS = [
  ["showroom", "The showroom seen from above, with aisles of boxed household goods"],
  ["sign", "The Kismet Plus sign beside the shop entrance"],
  ["building", "The front of the shop building, seen from the road"],
  ["cookware", "Shelves stacked with pots, pans and basins"],
  ["hoses", "Coils of blue water hose stacked on the shop floor"],
];

export default function Showroom() {
  return (
    <section className="block showroom" id="showroom">
      <div className="head">
        <p className="eyebrow">The showroom</p>
        <h2>See it in Vavuniya.</h2>
      </div>
      <div className="shots">
        {PHOTOS.map(([file, alt]) => (
          <figure className="shot" key={file}>
            <Image src={`/shop/${file}.webp`} alt={alt} width={640} height={480} sizes="(max-width: 860px) 100vw, 33vw" />
          </figure>
        ))}
      </div>
    </section>
  );
}
