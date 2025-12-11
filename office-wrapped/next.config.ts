import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Set the root directory to prevent picking up parent workspace files
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
