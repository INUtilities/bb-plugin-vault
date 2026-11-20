import { parse, postprocess, preprocess } from "micromark";
import { gfm } from "micromark-extension-gfm";
import { math } from "micromark-extension-math";

const singleLineDisplay = /^( {0,3})(\$\$(?!\$)[^\r\n]*\$\$)[ \t]*(\r\n|\r|\n|$)/mu;

/** Give standalone `$$…$$` lines the SDK's multiline display syntax. */
export function normalizeStandaloneDisplayMath(source: string): string {
  if (!singleLineDisplay.test(source)) return source;

  const parser = parse({ extensions: [gfm(), math()] });
  const events = postprocess(parser.document().write(preprocess()(source, undefined, true)));
  const lines = source.split(/(?<=\n)|(?<=\r)(?!\n)/u);
  const parents: string[] = [];
  for (const [phase, token] of events) {
    if (phase === "exit") {
      parents.pop();
      continue;
    }
    const topLevelMath = token.type === "mathText"
      && parents.length === 2 && parents[0] === "content" && parents[1] === "paragraph";
    parents.push(token.type);
    if (!topLevelMath || token.start.line !== token.end.line) continue;

    const index = token.start.line - 1;
    const match = singleLineDisplay.exec(lines[index]);
    if (!match || match[2] !== source.slice(token.start.offset, token.end.offset)) continue;

    const [, indent, formula, ending] = match;
    const tex = formula.slice(2, -2).trim();
    if (tex === "" || tex.startsWith("$$")) continue;

    const newline = ending || lines[index - 1]?.match(/(?:\r\n|\r|\n)$/u)?.[0] || "\n";
    const before = lines[index - 1]?.trim() ? newline : "";
    const after = lines[index + 1]?.trim() ? newline : "";
    lines[index] = `${before}${indent}$$${newline}${indent}${tex}${newline}${indent}$$${ending}${after}`;
  }
  return lines.join("");
}
