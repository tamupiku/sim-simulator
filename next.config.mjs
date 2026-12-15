/** @type {import('next').NextConfig} */
const config = {
  ...(process.env.SIM_STATIC_EXPORT === "1" ? { output: "export" } : {}),
  poweredByHeader: false,
};

export default config;
