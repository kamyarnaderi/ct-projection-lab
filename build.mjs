// Bundle the classroom handout without a package manager or a network connection.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const read = (name) =>
  readFileSync(new URL(name, import.meta.url), "utf8").replaceAll("\r\n", "\n");
const hash = (text) =>
  "'sha256-" + createHash("sha256").update(text).digest("base64") + "'";
let html = read("index.html");
function replace(marker, value) {
  if (html.split(marker).length !== 2)
    throw new Error("Missing or repeated marker " + marker);
  html = html.replace(marker, () => value);
}
const css = read("lab.css");
const scripts = ["model.js", "lab.js"].map((file) => {
  replace('<script defer src="' + file + '"></script>', "");
  return read(file);
});
replace(
  '<link rel="stylesheet" href="lab.css" />',
  "<style>" + css + "</style>",
);
replace("style-src 'self'", "style-src " + hash(css));
replace("script-src 'self'", "script-src " + scripts.map(hash).join(" "));
replace(
  "</body>",
  scripts.map((js) => "<script>" + js + "</script>").join("\n") + "</body>",
);
process.stdout.write(html + "\n<!--\n" + read("LICENSE") + "-->\n");
