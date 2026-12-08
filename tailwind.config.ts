import type { Config } from "tailwindcss";
import preset from "./src/styles/tailwind.preset";

const config: Config = {
  presets: [preset as Config],
  content: ["./src/**/*.{ts,tsx}"],
  plugins: [],
};
export default config;
