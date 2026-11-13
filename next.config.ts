import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    localPatterns: [
      // Payload adds ?prefix=media to its file URLs, which next/image refuses unless allowed here
      { pathname: "/payload-api/media/file/**" },
      // Setting any pattern replaces the default, which was: any local image, with no query string
      { pathname: "/**", search: "" },
    ],
  },
};

export default withPayload(nextConfig);
