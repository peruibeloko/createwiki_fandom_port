import { DOMParser, Node } from '@b-fuze/deno-dom';
import { join, SEPARATOR, dirname, basename } from '@std/path';

const text = Deno.readTextFileSync('createwiki_pages_current.xml');
const parser = new DOMParser();
const rawDoc = parser.parseFromString(sanitize(text), 'text/html');
const doc = rawDoc.querySelector('mediawiki')!;

function sanitize(input: string) {
  return input
    .replace(/<minor\/>/g, '')
    .replace(/&lt;\/?div ?.*?&gt;/g, '')
    .replace(/&lt;references \/&gt;/g, '')
    .replace(/&lt;br ?\/?&gt;/g, '')
    .replace(/ ?(style|class)=".+" ?/g, '')
    .replace(/ ?class=(wikitable| ?"wikitable"?) ?/g, '')
    .replace(/ ?class=.+(?=\n)/g, '')
    .replace(/ ?style="[^"]+$/g, '')
    .replace(/&lt;!--.*?--&gt;/gs, '')
    .replace(/__\w+__/g, '')
    .replace(/\}{4}/gm, '}}\n}}');
}

function findChild(root: Node, name: string) {
  for (const node of root.childNodes) if (node.nodeName === name) return node;
  return null;
}

const isContent = (node: Node) => {
  const isElement = () => node.nodeType === Node.ELEMENT_NODE;
  const isPage = () => node.nodeName === 'PAGE';
  const isArticle = () => findChild(node, 'NS')?.textContent === '0';
  const hasRedirect = () => findChild(node, 'REDIRECT') === null;

  return isElement() && isPage() && isArticle() && hasRedirect();
};

const queue = [];

for (const node of doc.childNodes) {
  if (!isContent(node)) continue;
  queue.push(node);
}

for (const page of queue) {
  const name = findChild(page, 'TITLE')!.textContent;

  const revisionNode = findChild(page, 'REVISION');
  if (!revisionNode) continue;

  const textNode = findChild(revisionNode, 'TEXT');
  if (!textNode) continue;

  const content = textNode.textContent;

  const fullPath = join(
    Deno.cwd(),
    'pages',
    `${name.replace(/\/|:/, SEPARATOR)}`
  );

  const dir = dirname(fullPath);
  const filename = basename(fullPath).replace(/\W/g, '_') + '.wikitext';

  Deno.mkdirSync(dir, { recursive: true });
  Deno.writeTextFileSync(join(dir, filename), content);
}
