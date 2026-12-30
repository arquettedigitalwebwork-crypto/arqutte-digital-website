// Client projects with large images. The section stays off the page while this list is empty.
// To switch it on: put 2 or 3 real photos in public/img/work/ (about 1600px wide, webp)
// and add an entry for each, with facts the client has approved.
//
// { client: "Client name", detail: "Service, place", href: "https://…",
//   image: "/img/work/file.webp", width: 1600, height: 1067, alt: "What the photo shows" }
export type Project = {
  client: string;
  detail: string;
  href: string;
  image: string;
  width: number;
  height: number;
  alt: string;
};

export const projects: Project[] = [];
