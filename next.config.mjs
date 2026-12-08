/** @type {import("next").NextConfig} */
const config =
  process.env.PAGES_BASE_PATH !== undefined
    ? {
        output: "export",
        basePath: process.env.PAGES_BASE_PATH,
        trailingSlash: true,
      }
    : {};

export default config;
