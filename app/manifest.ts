import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Apa",
    short_name: "Apa",
    description: "Learn everyday Filipino Sign Language and Deaf etiquette to include a Deaf classmate.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbfcff",
    theme_color: "#14238a",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
