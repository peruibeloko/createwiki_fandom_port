# this isn't done yet

1. download the fandom wiki dump from [the statistics page](https://create.fandom.com/wiki/Special:Statistics)
1. place the XML file inside this folder
1. `deno run --allow-read --allow-write page_extractor.ts`
1. you should now have a `pages/` folder full of `.wikitext` files
1. `deno run --allow-read main.ts`
1. your console should now be displaying the complete list of tokens for the `Cuckoo_Clock.wikitext` file

**Next up: parsing the AST**