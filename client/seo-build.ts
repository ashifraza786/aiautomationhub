import { loadEnv, type Plugin } from "vite";
import fs from "node:fs";
import path from "node:path";
import { head, siteOrigin, pages, publicPaths } from "../shared/seo";;

export function seoBuild(root: string): Plugin {
  let origin = "",
    preview = false;
  return {
    name: "hub-route-metadata",
    enforce: "post",
    config(_, env) {
      const values = loadEnv(env.mode, root, "VITE_");
      origin = siteOrigin(values.VITE_SITE_URL);
      preview =
        process.env.VERCEL_ENV === "preview" ||
        values.VITE_NO_INDEX === "true" ||
        env.command === "serve";
      return {
        define: { "import.meta.env.VITE_HUB_PREVIEW": JSON.stringify(preview) },
      };
    },
    writeBundle(options) {
      const dir = options.dir!;
      const template = fs.readFileSync(path.join(dir, "index.html"), "utf8");
      const write = (file: string, data: string) => {
        const target = path.join(dir, file);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, data);
      };
      if (!template.includes("<!--hub-head-->"))
        throw Error("Missing SEO placeholder");
      for (const route of Object.keys(pages)) {
        write(
          route === "/" ? "index.html" : route.slice(1) + ".html",
          template.replace("<!--hub-head-->", () =>
            head(route, origin, preview),
          ),
        );
      }
      fs.copyFileSync(
        path.join(root, "client/src/assets/logo-aiautomationhub.webp"),
        path.join(dir, "brand.webp"),
      );
      write(
        "sitemap.xml",
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          (preview ? [] : publicPaths)
            .map((route) => "<url><loc>" + origin + route + "</loc></url>")
            .join("\n") +
          "\n</urlset>",
      );
      write(
        "robots.txt",
        preview
          ? "User-agent: *\nDisallow: /\n"
          : "User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: " +
              origin +
              "/sitemap.xml\n",
      );
    },
  };
}
