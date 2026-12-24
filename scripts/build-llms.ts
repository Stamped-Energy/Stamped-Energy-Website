import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { buildLlmsTxtBody } from "../lib/seo/llms-index";

/** Writes public/llms.txt from the site's own copy. Run after any change to the copy. */
writeFileSync(join(process.cwd(), "public/llms.txt"), `${buildLlmsTxtBody().trimEnd()}\n`);
console.log("public/llms.txt written");
