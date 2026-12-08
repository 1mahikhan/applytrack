import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // resumes can be up to 2 MB, plus some room for the form data around the file
      bodySizeLimit: "3mb",
    },
  },
};

export default nextConfig;
