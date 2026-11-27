import path from "node:path";
import { generateFromTemplate } from "./lib/generate-from-template.js";

const [feature] = process.argv.slice(2);

if (!feature) {
  console.error("Usage: npm run generate:feature -- <feature-name>");
  process.exit(1);
}

if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(feature)) {
  console.error("Feature name must be lowercase kebab-case.");
  process.exit(1);
}

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

const root = process.cwd();

generateFromTemplate({
  templateDir: path.join(root, "scripts/templates/feature"),
  outputDir: path.join(root, "src/features", feature),
  label: "Feature",
  replacements: {
    "{{feature}}": feature,
    "{{Feature}}": capitalize(feature),
  },
});

console.log(`Created ${feature} feature in src/features/${feature}/`);
