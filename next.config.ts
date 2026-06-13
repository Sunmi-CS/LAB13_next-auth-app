import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    domains: [
      "lh3.googleusercontent.com",     // Para las imágenes de Google
      "avatars.githubusercontent.com"  // Para las imágenes de GitHub
    ],
  }
};

export default nextConfig;