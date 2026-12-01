import assert from "node:assert/strict";
import {existsSync, readFileSync, readdirSync} from "node:fs";
import {dirname, relative, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = path=>readFileSync(resolve(root,path),"utf8");
const markdown = readdirSync(root,{recursive:true,withFileTypes:true})
  .filter(file=>file.isFile() && file.name.endsWith(".md") && !relative(root,file.parentPath || file.path).split(/[\\/]/).some(part=>part.startsWith(".")));
const invalid = [];
for (const file of markdown) {
  const path = resolve(file.parentPath || file.path,file.name);
  const source = read(path).replace(/^```[^\n]*\n[\s\S]*?^```[^\n]*$/gm,"");
  for (const [,target] of source.matchAll(/\[[^\]\n]+\]\(([^\s)]+)\)/g)) {
    if (/^(?:[a-z][a-z\d+.-]*:|#|\/\/)/i.test(target)) continue;
    const local = decodeURIComponent(target.split("#")[0].split("?")[0]);
    if (!existsSync(resolve(dirname(path),local))) invalid.push(relative(root,path)+" → "+target);
  }
}
assert.deepEqual(invalid,[],"Links internos inválidos");
const model = read("modulos/elaboracao-de-pecas/revisao-por-pedido.md");
for (const field of ["Pedido","Fato","Prova","Fundamento","Pendência","Competência","Decisão do advogado"]) assert.ok(model.includes("| "+field),field);
const fixture = JSON.parse(read("testes/fluxos/revisao-alimentos.json"));
assert.equal(fixture.synthetic,true);
assert.equal(new Set(fixture.periods.map(period=>period.id)).size,fixture.periods.length);
const identifiers = /\b(?:\d{3}\.\d{3}\.\d{3}-\d{2}|\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4})\b|[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
assert.ok(!identifiers.test(JSON.stringify(fixture)),"Identificador detectável no cenário sintético");
console.log("Links internos, campos do modelo e cenário sintético conferidos.");
