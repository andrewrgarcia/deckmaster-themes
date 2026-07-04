import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

type ThemeAsset = {
  id: string;
  path: string;
  role: string;
  mime: string;
  description: string;
};

type ThemeManifest = {
  schema_version: string;
  id: string;
  name: string;
  description: string;
  author: string;
  license: string;
  preview?: string;
  tokens: Record<string, string>;
  assets: ThemeAsset[];
  prompts: { apply: string; system?: string; negative?: string };
};

const allowedAssetMimes = new Set([
  "image/svg+xml",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

const allowedAssetRoles = new Set([
  "background",
  "ornament",
  "texture",
  "frame",
  "divider",
  "icon",
  "sticker",
  "pattern",
]);

const forbiddenExtensions = new Set([
  ".js",
  ".mjs",
  ".cjs",
  ".ts",
  ".tsx",
  ".jsx",
  ".sh",
  ".bash",
  ".zsh",
  ".py",
  ".rb",
  ".php",
  ".exe",
  ".dll",
]);

function fail(message: string): never {
  throw new Error(message);
}

function assertKebabCase(value: string, label: string) {
  if (!/^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$/.test(value)) {
    fail(`${label} must be lowercase kebab-case: ${value}`);
  }
}

function assertRelativeSafePath(themeDir: string, value: string, label: string) {
  if (!value || value.includes("..") || value.startsWith("/") || value.startsWith("~")) {
    fail(`${label} must be a safe relative path: ${value}`);
  }

  const resolved = resolve(themeDir, value);
  const base = resolve(themeDir);
  if (!resolved.startsWith(base)) {
    fail(`${label} escapes the theme folder: ${value}`);
  }

  if (!existsSync(resolved)) {
    fail(`${label} does not exist: ${value}`);
  }
}

function walkFiles(dir: string): string[] {
  const output: string[] = [];
  for (const item of readdirSync(dir)) {
    const path = join(dir, item);
    const stats = statSync(path);
    if (stats.isDirectory()) {
      output.push(...walkFiles(path));
    } else if (stats.isFile()) {
      output.push(path);
    }
  }
  return output;
}

function validateNoExecutableFiles(themeDir: string) {
  for (const file of walkFiles(themeDir)) {
    const lower = file.toLowerCase();
    for (const ext of forbiddenExtensions) {
      if (lower.endsWith(ext)) {
        fail(`Theme contains executable/code file: ${relative(themeDir, file)}`);
      }
    }
  }
}

function readManifest(themeDir: string): ThemeManifest {
  const manifestPath = join(themeDir, "deckmaster-theme.json");
  if (!existsSync(manifestPath)) {
    fail(`Missing deckmaster-theme.json in ${themeDir}`);
  }

  try {
    return JSON.parse(readFileSync(manifestPath, "utf8")) as ThemeManifest;
  } catch (error) {
    fail(`Invalid JSON in ${manifestPath}: ${(error as Error).message}`);
  }
}

function validateTheme(themeDir: string) {
  const manifest = readManifest(themeDir);

  if (manifest.schema_version !== "0.1") {
    fail(`${manifest.id ?? themeDir}: schema_version must be 0.1`);
  }

  assertKebabCase(manifest.id, "theme id");

  for (const field of ["name", "description", "author", "license"] as const) {
    if (typeof manifest[field] !== "string" || manifest[field].trim().length === 0) {
      fail(`${manifest.id}: ${field} is required`);
    }
  }

  for (const token of ["background", "foreground", "accent", "muted"]) {
    if (!manifest.tokens || typeof manifest.tokens[token] !== "string") {
      fail(`${manifest.id}: tokens.${token} is required`);
    }
  }

  if (!Array.isArray(manifest.assets) || manifest.assets.length < 2) {
    fail(`${manifest.id}: assets must contain at least two assets`);
  }

  const assetIds = new Set<string>();
  for (const asset of manifest.assets) {
    assertKebabCase(asset.id, `${manifest.id} asset id`);
    if (assetIds.has(asset.id)) {
      fail(`${manifest.id}: duplicate asset id ${asset.id}`);
    }
    assetIds.add(asset.id);

    if (!allowedAssetRoles.has(asset.role)) {
      fail(`${manifest.id}: unsupported role for ${asset.id}: ${asset.role}`);
    }

    if (!allowedAssetMimes.has(asset.mime)) {
      fail(`${manifest.id}: unsupported mime for ${asset.id}: ${asset.mime}`);
    }

    if (!asset.description || asset.description.length < 8) {
      fail(`${manifest.id}: asset ${asset.id} needs a useful description`);
    }

    assertRelativeSafePath(themeDir, asset.path, `${manifest.id} asset ${asset.id}`);
  }

  if (!manifest.prompts || typeof manifest.prompts.apply !== "string") {
    fail(`${manifest.id}: prompts.apply is required`);
  }
  assertRelativeSafePath(themeDir, manifest.prompts.apply, `${manifest.id} prompts.apply`);

  if (manifest.prompts.system) {
    assertRelativeSafePath(themeDir, manifest.prompts.system, `${manifest.id} prompts.system`);
  }

  if (manifest.prompts.negative) {
    assertRelativeSafePath(themeDir, manifest.prompts.negative, `${manifest.id} prompts.negative`);
  }

  if (manifest.preview) {
    assertRelativeSafePath(themeDir, manifest.preview, `${manifest.id} preview`);
  }

  const promptText = readFileSync(join(themeDir, manifest.prompts.apply), "utf8");
  for (const asset of manifest.assets) {
    if (!promptText.includes(asset.id)) {
      fail(`${manifest.id}: apply prompt should mention asset id ${asset.id}`);
    }
  }

  validateNoExecutableFiles(themeDir);
}

function discoverThemeDirs(args: string[]): string[] {
  if (args.length > 0) {
    return args.map((arg) => resolve(process.cwd(), arg));
  }

  const themesRoot = resolve(process.cwd(), "themes");
  return readdirSync(themesRoot)
    .map((name) => join(themesRoot, name))
    .filter((path) => statSync(path).isDirectory() && existsSync(join(path, "deckmaster-theme.json")));
}

const themeDirs = discoverThemeDirs(process.argv.slice(2));
let failed = false;

for (const themeDir of themeDirs) {
  try {
    validateTheme(themeDir);
    console.log(`PASS ${relative(process.cwd(), themeDir)}`);
  } catch (error) {
    failed = true;
    console.error(`FAIL ${relative(process.cwd(), themeDir)}: ${(error as Error).message}`);
  }
}

if (failed) {
  process.exitCode = 1;
}
