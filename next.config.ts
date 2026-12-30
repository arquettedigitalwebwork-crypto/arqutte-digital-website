import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export", // plain HTML in out/, ready for Hostinger's public_html
  images: { unoptimized: true },
  turbopack: { root: __dirname },
};
export default config;
