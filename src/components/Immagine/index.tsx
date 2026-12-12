import { type ResponsiveImageType, SRCImage } from "react-datocms";
import type { ImmagineRecord } from "@/graphql/generated";

export function Immagine({ props }: { props: ImmagineRecord }) {
  const { immagine } = props;

  // Verifica che l'immagine e responsiveImage esistano
  if (!immagine?.responsiveImage) {
    return null; // Non renderizzare nulla se l'immagine non è disponibile
  }

  return (
    <div className="w-100 my-5 text-center">
      <SRCImage
        referrerPolicy="strict-origin-when-cross-origin"
        data={immagine.responsiveImage as ResponsiveImageType}
        sizes="100vw"
      />
    </div>
  );
}
