import { join } from "@std/path";
import { Converter } from "./converter.ts";

const path = join(Deno.cwd(), 'pages', 'Cuckoo_Clock.wikitext');
const contents = Deno.readTextFileSync(path);

const converter = new Converter();
console.log(converter.main(contents).join('\n'));
