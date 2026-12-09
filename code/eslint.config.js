import security from "eslint-plugin-security";
import globals from "globals";
export default [
  { files: ["src/**/*.js"], languageOptions: { ecmaVersion: 2023, sourceType: "module", globals: globals.browser },
    plugins: { security }, rules: { ...security.configs.recommended.rules, "no-eval": "error", "no-implied-eval": "error", "no-new-func": "error", "no-unsanitized/method": "off" } },
];
