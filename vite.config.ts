import { minify } from "rollup-plugin-esbuild-minify";
import strip from "@rollup/plugin-strip";
import { defineConfig } from "vite";
import webExtension, { readJsonFile } from "vite-plugin-web-extension";
import dotenv from "dotenv";
import replace from "@rollup/plugin-replace";
import markdown from "@wcj/markdown-to-html";

dotenv.config();

function generateManifest() {
  const manifest = readJsonFile("manifest.json");
  const pkg = readJsonFile("package.json");
  return {
    ...manifest,
    version: pkg.version,
  };
}

// A watched build writes real files to dist instead of the dev server HTML,
// which points at localhost:5173 and can't be reached from a container.
export default defineConfig(({ command }) => {
  const watching = command === "build" && process.env.WATCH === "1";
  return {
    build: {
      outDir: process.env.TARGET === "firefox" ? "dist-firefox" : "dist",
      minify: command === "build" && !watching ? "terser" : false,
      watch:
        command === "build" && !watching
          ? undefined
          : {
              include: ["src/**", "manifest.json", "package.json"],
            },
    },
    plugins: [
      replace({
        preventAssignment: true,
        values: {
          "process.env.VERSION_NUMBER":
            process.env.VERSION_NUMBER || process.env.npm_package_version || "",
          "process.env.UPDATE_NOTES": String(
            markdown(process.env.UPDATE_NOTES || ""),
          ),
        },
      }),
      webExtension({
        browser: process.env.TARGET || "chrome",
        manifest: generateManifest,
        additionalInputs: ["src/update.html"],
        disableAutoLaunch: process.env.NO_LAUNCH === "1",
        watchFilePaths: ["src/**", "manifest.json", "package.json"],
        webExtConfig: {
          target:
            process.env.TARGET === "firefox"
              ? ["firefox-desktop"]
              : ["chromium"],
          startUrl: process.env.START_URL?.split(",") || [
            "https://dev.azure.com/organization/project/_workitems/recentlyupdated/",
          ],
        },
      }),
      ...(command === "build" && !watching ? [strip(), minify()] : []),
    ],
  };
});
