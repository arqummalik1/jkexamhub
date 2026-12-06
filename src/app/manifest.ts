import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "JKExamHub — J&K Jobs, Syllabuses & Mock Tests",
    short_name: "JKExamHub",
    description:
      "Official J&K exam notifications, post-wise syllabuses, downloadable PDFs & CBT mock tests for JKSSB, JKBOPEE, JKPSC/JKAS, High Court & Universities.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f8fb",
    theme_color: "#0057ff",
    orientation: "portrait",
    icons: [
      {
        src: "/icon",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
