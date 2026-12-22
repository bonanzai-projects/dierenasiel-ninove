import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import next from "@next/eslint-plugin-next";
import hooks from "eslint-plugin-react-hooks";
import ts from "typescript-eslint";

const eslintConfig = defineConfig([
  {
    files: ["**/*.{ts,tsx,mts}"],
    extends: [js.configs.recommended, ts.configs.recommended,
      hooks.configs.flat.recommended, next.configs["core-web-vitals"]],
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
