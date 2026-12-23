// A small shell highlighter for the cheatsheet's code blocks.
//
// Splits a command line into [text, className] runs:
//   tok-cmd      the command (first word, and the first word after | ; && || or sudo)
//   tok-key      if  then  for  do  done  case  esac …
//   tok-flag     -l  --help
//   tok-string   'quoted'  "quoted"
//   tok-var      $PATH  $1  $# (outside single quotes)
//   tok-op       |  >  >>  <  ;  &&  ||
//   tok-comment  # to the end of the line
// One array of runs per line.

const OPS = ['&&', '||', '>>', '2>&1', '2>', '|', '>', '<', ';'];
const RESET = new Set(['|', ';', '&&', '||']);
const PREFIX = new Set(['sudo', 'time', 'watch']);
// Keywords, and whether a command follows (`then echo …`) or not (`for i …`).
const KEYWORDS = new Map([
  ...['if', 'then', 'elif', 'else', 'while', 'do', '{', '}'].map((k) => [k, true]),
  ...['fi', 'done', 'esac', 'for', 'case'].map((k) => [k, false]),
]);
const CASE_PATTERN = /^[^\s()"'$`]+\)(?=\s|$)/; // `quick)` or `apple|cherry)`
const VAR = /^\$(\{[^}]*\}|\w+|[#@?])/;

export function tokenizeShell(code) {
  return code.split('\n').map(tokenizeLine);
}

function tokenizeLine(line) {
  const runs = [];
  const push = (text, cls = '') => {
    const last = runs[runs.length - 1];
    if (last && last[1] === cls) last[0] += text;
    else runs.push([text, cls]);
  };
  let i = 0;
  let expectCmd = true;
  let wantsIn = false; // after `for` or `case`: the next `in` is a keyword

  const indent = /^\s*/.exec(line)[0];
  const pattern = CASE_PATTERN.exec(line.slice(indent.length));
  if (pattern) {
    push(indent + pattern[0]);
    i = indent.length + pattern[0].length;
  }

  while (i < line.length) {
    const c = line[i];

    if (c === ' ' || c === '\t') {
      push(c);
      i++;
      continue;
    }
    // Comment: # at the start of a word.
    if (c === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
      push(line.slice(i), 'tok-comment');
      break;
    }
    const op = OPS.find((o) => line.startsWith(o, i));
    if (op) {
      push(op, 'tok-op');
      i += op.length;
      if (RESET.has(op)) expectCmd = true;
      continue;
    }

    // A word: runs of quotes, $vars and plain characters until whitespace or an operator.
    const start = i;
    const parts = [];
    while (i < line.length && !/\s/.test(line[i]) && !OPS.some((o) => line.startsWith(o, i) && !(o === '2>' || o === '2>&1'))) {
      const ch = line[i];
      if (ch === "'" || ch === '"') {
        let j = i + 1;
        while (j < line.length && line[j] !== ch) j += line[j] === '\\' && ch === '"' ? 2 : 1;
        j = Math.min(j + 1, line.length);
        if (ch === '"') splitVars(line.slice(i, j), 'tok-string', parts);
        else parts.push([line.slice(i, j), 'tok-string']);
        i = j;
      } else if (ch === '$' && VAR.test(line.slice(i))) {
        const m = VAR.exec(line.slice(i));
        parts.push([m[0], 'tok-var']);
        i += m[0].length;
      } else if (line.startsWith('$((', i) && line.includes('))', i)) {
        const end = line.indexOf('))', i) + 2;
        parts.push([line.slice(i, end), '']);
        i = end;
      } else if (ch === '\\' && i + 1 < line.length) {
        parts.push([line.slice(i, i + 2), '']);
        i += 2;
      } else {
        parts.push([ch, '']);
        i++;
      }
    }
    const word = line.slice(start, i);
    const plain = parts.every(([, cls]) => cls === '');

    if (plain && ((expectCmd && KEYWORDS.has(word)) || (wantsIn && word === 'in'))) {
      push(word, 'tok-key');
      wantsIn = word === 'for' || word === 'case';
      expectCmd = KEYWORDS.get(word) ?? false;
    } else if (expectCmd && plain && !word.includes('=')) {
      push(word, 'tok-cmd');
      expectCmd = PREFIX.has(word);
    } else if (plain && /^--?[\w-]/.test(word)) {
      push(word, 'tok-flag');
    } else {
      for (const [t, cls] of parts) push(t, cls);
      // `x=$(cmd -a b)`: b is an argument. `X=1 cmd`: cmd is still a command.
      if (/\$\([^)]*$/.test(word) || !word.includes('=')) expectCmd = false;
    }
  }
  return runs;
}

/** Double-quoted text: string colour, with $vars picked out. */
function splitVars(text, cls, parts) {
  const re = /(?<!\\)\$(\{[^}]*\}|\w+|[#@?])/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) parts.push([text.slice(last, m.index), cls]);
    parts.push([m[0], 'tok-var']);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push([text.slice(last), cls]);
}
