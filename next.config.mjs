const nextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.EXCHANGE_BASE_PATH || "",
  images: { unoptimized: true },
  devIndicators: false,
  experimental: { cpus: 2 },
};
export default nextConfig;
