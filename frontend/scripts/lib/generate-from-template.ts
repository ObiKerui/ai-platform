import fs from "node:fs";
import path from "node:path";

interface GenerateFromTemplateOptions {
  templateDir: string;
  outputDir: string;
  replacements: Record<string, string>;
  label: string;
}

export function generateFromTemplate({
  templateDir,
  outputDir,
  replacements,
  label,
}: GenerateFromTemplateOptions) {
  if (fs.existsSync(outputDir)) {
    throw new Error(`${label} already exists: ${outputDir}`);
  }

  if (!fs.existsSync(templateDir)) {
    throw new Error(`Template directory not found: ${templateDir}`);
  }

  fs.mkdirSync(outputDir, { recursive: true });

  function processDirectory(sourceDir: string, targetDir: string) {
    for (const filename of fs.readdirSync(sourceDir)) {
      const sourcePath = path.join(sourceDir, filename);

      const outputName = Object.entries(replacements).reduce(
        (name, [placeholder, value]) => name.replaceAll(placeholder, value),
        filename,
      );

      const outputPath = path.join(targetDir, outputName);
      const stats = fs.statSync(sourcePath);

      if (stats.isDirectory()) {
        fs.mkdirSync(outputPath, { recursive: true });
        processDirectory(sourcePath, outputPath);
        continue;
      }

      let content = fs.readFileSync(sourcePath, "utf8");

      for (const [placeholder, value] of Object.entries(replacements)) {
        content = content.replaceAll(placeholder, value);
      }

      fs.writeFileSync(outputPath, content);
    }
  }

  processDirectory(templateDir, outputDir);
}
