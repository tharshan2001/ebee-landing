import Image from "next/image";

// Photos from the shop's own Google Maps listing. The first one is shown large.
const PHOTOS = [
  ["showroom", "The showroom seen from above, with aisles of boxed household goods"],
  ["sign", "The Kismet Plus sign beside the shop entrance"],
  ["cookware", "Shelves stacked with pots, pans and basins"],
  ["hoses", "Coils of blue water hose stacked on the shop floor"],
  ["building", "The front of the shop building, seen from the road"],
];

export default function Showroom() {
  return (
    <section className="showroom" id="showroom">
      <h2>See it in Vavuniya.</h2>
      <p className="lead">Walk in, compare and ask us anything.</p>
      <div className="photos">
        {PHOTOS.map(([file, alt]) => <Image key={file} src={`/shop/${file}.webp`} alt={alt} width={640} height={480} />)}
      </div>
    </section>
  );
}
