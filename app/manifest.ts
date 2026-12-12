import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "نور | حلقات نور القرآن",
    short_name: "نور القرآن",
    description: "منصة إدارة حلقات تحفيظ القرآن الكريم",
    start_url: "/",
    display: "standalone",
    background_color: "#e8f3fc",
    theme_color: "#1e3a8a",
    icons: [
      {
        src: "/logo.jpeg",
        sizes: "192x192",
        type: "image/jpeg",
      },
      {
        src: "/logo.jpeg",
        sizes: "512x512",
        type: "image/jpeg",
      },
    ],
  };
}