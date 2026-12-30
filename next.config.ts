import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export", // plain files in out/, which work on every Hostinger plan
  turbopack: { root: __dirname },
};
export default config;
