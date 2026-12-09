/** @type {import("next").NextConfig} */
const config = { reactCompiler: true };

if (process.env.PAGES_BASE_PATH !== undefined) {
  config.output = "export";
  config.basePath = process.env.PAGES_BASE_PATH;
  config.trailingSlash = true;
}

export default config;
