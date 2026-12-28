import { consolePrefixer } from "console-prefixer";

export const logger = consolePrefixer({
  defaultPrefix: {
    text: "better-azure-boards",
    style:
      "background: cyan; color: black;font-weight:bold; padding:2px; border-radius:2px;",
  },
});
