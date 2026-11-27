import fs from "node:fs";
import path from "node:path";
import { games } from "../src/data/games.js";
export function inspectGames(root = process.cwd(), registeredGames = games) {
  return Object.fromEntries(
    registeredGames.map((game) => {
      const missing = [],
        resources = [];
      const entry = path.resolve(root, "public", `.${game.gameUrl}`);
      if (
        !game.gameUrl.startsWith("/games/") ||
        !entry.startsWith(path.resolve(root, "public/games") + path.sep)
      )
        return [
          game.id,
          { available: false, missing: ["无效的本地入口"], resources },
        ];
      if (!fs.existsSync(entry)) missing.push(game.gameUrl);
      else {
        const html = fs.readFileSync(entry, "utf8");
        if (game.engine === "unity-webgl") {
          for (const folder of ["Build", "TemplateData"])
            if (!fs.existsSync(path.join(path.dirname(entry), folder)))
              missing.push(folder + "/");
          const buildDir =
            html.match(/var\s+buildUrl\s*=\s*["']([^"']+)/)?.[1] || "Build";
          const names = [
            ...html.matchAll(/buildUrl\s*\+\s*["']([^"']+)["']/g),
          ].map((x) => buildDir + x[1]);
          for (const extension of [
            "loader.js",
            ".data",
            ".framework.js",
            ".wasm",
          ])
            if (!names.some((name) => name.includes(extension)))
              missing.push(`未识别的 ${extension} 构建引用`);
          resources.push(...names);
        }
        resources.push(
          ...[...html.matchAll(/(?:src|href)=["']([^"'#]+)["']/g)]
            .map((x) => x[1])
            .filter((x) => !/^(https?:|data:|\/)/.test(x)),
        );
        for (const file of resources)
          if (!fs.existsSync(path.resolve(path.dirname(entry), file)))
            missing.push(file);
      }
      return [
        game.id,
        {
          available: missing.length === 0,
          missing,
          resources: [...new Set(resources)].map((file) =>
            path.posix.join(path.posix.dirname(game.gameUrl), file),
          ),
        },
      ];
    }),
  );
}
export default function gameManifestPlugin() {
  let root;
  return {
    name: "local-game-manifest",
    configResolved(config) {
      root = config.root;
    },
    configureServer(server) {
      server.middlewares.use("/game-manifest.json", (_req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Cache-Control", "no-store");
        res.end(JSON.stringify(inspectGames(root)));
      });
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "game-manifest.json",
        source: JSON.stringify(inspectGames(root), null, 2),
      });
    },
  };
}
