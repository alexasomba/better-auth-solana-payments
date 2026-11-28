import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = realpathSync(fileURLToPath(new URL("../", import.meta.url)));
const [demo, target, tarballFlag, tarballPath, ...extra] = process.argv.slice(2);
const usage = "Usage: pnpm starter:export <demo> <destination> [--tarball <path>]";

if (
  !/^[a-z][a-z0-9-]*$/.test(demo ?? "") ||
  !target ||
  (tarballFlag !== undefined && (tarballFlag !== "--tarball" || !tarballPath)) ||
  extra.length > 0
) {
  throw new Error(usage);
}

const example = `examples/${demo}`;
const source = join(root, example);
const destination = resolve(target);
const physicalDestination = join(realpathSync(dirname(destination)), basename(destination));
const relativeDestination = relative(root, physicalDestination);
if (
  relativeDestination === "" ||
  (!relativeDestination.startsWith(`..${sep}`) &&
    relativeDestination !== ".." &&
    !isAbsolute(relativeDestination))
) {
  throw new Error("Export the starter to a new directory outside this workspace.");
}

function jsonFile(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function writeJson(path, value) {
  writeFileSync(path, JSON.stringify(value, null, 2) + "\n");
}

function pnpmConfig(key) {
  return JSON.parse(
    execFileSync("pnpm", ["config", "get", key, "--json"], { cwd: root, encoding: "utf8" }),
  );
}

const files = execFileSync("git", ["ls-files", "-z", "--", example], {
  cwd: root,
  encoding: "utf8",
})
  .split("\0")
  .filter(Boolean)
  .map((file) => relative(source, join(root, file)))
  .filter((file) => {
    const name = basename(file);
    return !/^\.(?:env|dev\.vars)(?:\.|$)/.test(name) || name.endsWith(".example");
  });
if (!files.includes("package.json")) throw new Error(`Unknown demo: ${demo}`);
for (const file of files) {
  const path = join(source, file);
  if (!lstatSync(path).isFile() || realpathSync(path) !== path) {
    throw new Error(`Expected a regular demo file: ${file}`);
  }
}

const plugin = jsonFile(join(root, "package.json"));
const app = jsonFile(join(source, "package.json"));
if (!app.dependencies?.[plugin.name]) throw new Error(`The demo must depend on ${plugin.name}.`);

const catalogs = pnpmConfig("catalogs");
function resolveCatalog(name, spec) {
  if (!spec.startsWith("catalog:")) return spec;
  const catalog = spec.slice("catalog:".length) || "default";
  const resolved = catalogs[catalog]?.[name];
  if (!resolved) throw new Error(`No ${catalog} catalog entry for ${name}.`);
  return resolved;
}

let pluginSpec = plugin.version;
let bundledTarball;
if (tarballPath) {
  const archive = resolve(tarballPath);
  const packed = JSON.parse(
    execFileSync("tar", ["-xOf", archive, "package/package.json"], {
      encoding: "utf8",
    }),
  );
  if (packed.name !== plugin.name || packed.version !== plugin.version) {
    throw new Error(`Expected a tarball for ${plugin.name}@${plugin.version}.`);
  }
  bundledTarball = `vendor/${plugin.name}-${plugin.version}.tgz`;
  pluginSpec = `file:./${bundledTarball}`;
}

for (const field of [
  "dependencies",
  "devDependencies",
  "optionalDependencies",
  "peerDependencies",
]) {
  for (const [name, spec] of Object.entries(app[field] ?? {})) {
    const resolved = name === plugin.name ? pluginSpec : resolveCatalog(name, spec);
    if (name !== plugin.name && /^(workspace:|catalog:|link:|file:)/.test(resolved)) {
      throw new Error(`The starter requires a registry dependency for ${name}: ${resolved}`);
    }
    app[field][name] = resolved;
  }
}

for (const [name, command] of Object.entries(app.scripts)) {
  if (!command.startsWith("vp -C ../.. ")) continue;
  if (demo === "nextjs") {
    // The standalone Next app checks types through Next's own compiler.
    delete app.scripts[name];
  } else {
    app.scripts[name] = command
      .replace("vp -C ../.. ", "vp ")
      .replace(` examples/${demo}/`, " ")
      .replace(` examples/${demo}`, " .");
  }
}

const config = {};
for (const name of [
  "allowBuilds",
  "minimumReleaseAge",
  "minimumReleaseAgeExclude",
  "overrides",
  "peerDependencyRules",
]) {
  const value = pnpmConfig(name);
  if (value !== null) config[name] = value;
}
for (const [selector, spec] of Object.entries(config.overrides ?? {})) {
  const name = selector.match(/^(@[^/]+\/[^@]+|[^@]+)/)?.[0];
  config.overrides[selector] = resolveCatalog(name, spec);
}
if (!bundledTarball && config.minimumReleaseAge) {
  config.minimumReleaseAgeExclude = [
    ...new Set([...(config.minimumReleaseAgeExclude ?? []), `${plugin.name}@${plugin.version}`]),
  ];
}

mkdirSync(destination);
try {
  for (const file of files) {
    const output = join(destination, file);
    mkdirSync(dirname(output), { recursive: true });
    if (/^README(?:\..+)?\.md$/.test(file)) {
      writeFileSync(
        output,
        readFileSync(join(source, file), "utf8").replace(
          /<!-- workspace-only:start -->[\s\S]*?<!-- workspace-only:end -->\n*/g,
          "",
        ),
      );
    } else {
      copyFileSync(join(source, file), output);
    }
  }
  writeJson(join(destination, "package.json"), app);
  writeJson(join(destination, "pnpm-workspace.yaml"), config);
  copyFileSync(join(root, ".node-version"), join(destination, ".node-version"));
  if (existsSync(join(root, "LICENSE")))
    copyFileSync(join(root, "LICENSE"), join(destination, "LICENSE"));
  if (bundledTarball) {
    mkdirSync(join(destination, "vendor"));
    copyFileSync(resolve(tarballPath), join(destination, bundledTarball));
  }
} catch (error) {
  rmSync(destination, { recursive: true, force: true });
  throw error;
}
console.log(`Exported ${demo} with ${plugin.name}@${plugin.version} to ${destination}`);
