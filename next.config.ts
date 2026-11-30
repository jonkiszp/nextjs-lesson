import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Next 16 domyślnie pozwala tylko na jakość 75.
    // Każdą inną wartość propsa `quality` trzeba tu dopisać (inaczej zostanie zaokrąglona do najbliższej z listy).
    qualities: [10, 75, 100],
  },
};

export default nextConfig;
