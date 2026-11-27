import path from "node:path";
import { generateFromTemplate } from "./lib/generate-from-template.js";

const [singular, plural] = process.argv.slice(2);

if (!singular || !plural) {
  console.error("Usage: npm run generate:entity -- <singular> <plural>");
  process.exit(1);
}

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

const root = process.cwd();

generateFromTemplate({
  templateDir: path.join(root, "scripts/templates/entity"),
  outputDir: path.join(root, "src/entities", plural),
  label: "Entity",
  replacements: {
    "{{singular}}": singular,
    "{{Singular}}": capitalize(singular),
    "{{plural}}": plural,
    "{{Plural}}": capitalize(plural),
  },
});

console.log(`Created ${capitalize(plural)} entity in src/entities/${plural}/`);
