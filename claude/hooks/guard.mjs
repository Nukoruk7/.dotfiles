// PreToolUse フック。main への push を拒否し、環境ファイルへのアクセスは確認を求める
// main への push を許可するリポジトリは ALLOW に作業ツリーのルートを追加
// 変数展開や再帰検索までは追跡しない。CLAUDE.md の禁止規定を補う位置づけ
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ALLOW = [];
const PROTECTED = new Set(['main']);
const SAMPLE = /^\.env\.(.+\.)?(example|sample|template|dist)$/i;
const VALUE_OPTS = new Set(['-o', '--push-option', '--repo', '--receive-pack', '--exec']);

const norm = (p) => resolve(p).replace(/\\/g, '/').replace(/\/$/, '').toLowerCase();
const toWin = (p) => p.replace(/^\/([a-zA-Z])(?=\/|$)/, '$1:');
const git = (cwd, ...args) => {
  try {
    return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch { return ''; }
};

// ヒアドキュメントとヒア文字列はデータなので除外
const stripHeredocs = (s) => s
  .replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\s|\)|$)/g, '$3')
  .replace(/@(['"])\r?\n[\s\S]*?\r?\n\1@/g, '""');

// 引用符を考慮して、コマンド単位のトークン列に分割
function segments(src) {
  const out = []; let seg = [], cur = null, q = null;
  const endTok = () => { if (cur !== null) seg.push(cur); cur = null; };
  const endSeg = () => { endTok(); if (seg.length) out.push(seg); seg = []; };
  for (const c of src) {
    if (q) { if (c === q) q = null; else cur += c; }
    else if (c === '"' || c === "'") { q = c; cur ??= ''; }
    else if (/[;&|\n(){}]/.test(c)) endSeg();
    else if (/\s/.test(c)) endTok();
    else cur = (cur ?? '') + c;
  }
  endSeg();
  return out;
}

function pushesToMain(src, cwd, depth = 0) {
  for (const t of segments(stripHeredocs(src))) {
    if (/^(cd|pushd|set-location|sl)$/i.test(t[0]) && t[1]) {
      cwd = resolve(cwd, toWin(t.filter((x) => !/^-/.test(x))[1] ?? '.'));
      continue;
    }
    if (depth < 3 && /(^|[\\/])(bash|sh|pwsh|powershell|cmd)(\.exe)?$/i.test(t[0])) {
      const i = t.findIndex((x) => /^(-\w*c|-command|\/c)$/i.test(x));
      if (i > 0 && pushesToMain(t.slice(i + 1).join(' '), cwd, depth + 1)) return true;
      continue;
    }
    const g = t.findIndex((x) => /(^|[\\/])git(\.exe)?$/i.test(x));
    if (g < 0) continue;
    let i = g + 1, dir = cwd;
    for (; i < t.length && t[i].startsWith('-'); i++) {
      if (t[i] === '-C') dir = resolve(dir, toWin(t[++i] ?? '.'));
      else if (t[i] === '-c') i++;
    }
    if (t[i] !== 'push') continue;

    const root = git(dir, 'rev-parse', '--show-toplevel');
    if (root && ALLOW.some((a) => norm(a) === norm(root))) continue;

    const pos = []; let every = false;
    for (i++; i < t.length; i++) {
      if (VALUE_OPTS.has(t[i])) i++;
      else if (/^--(all|branches|mirror)$/.test(t[i])) every = true;
      else if (!t[i].startsWith('-') && !/^\d?>/.test(t[i])) pos.push(t[i]);
    }
    const head = git(dir, 'symbolic-ref', '--short', 'HEAD');
    const refs = pos.slice(1);
    const targets = refs.length
      ? refs.map((r) => {
          const [src, dst] = r.replace(/^\+/, '').split(':');
          const name = dst || src;
          return name === 'HEAD' || name === '@' ? head : name;
        })
      : [head, git(dir, 'rev-parse', '--abbrev-ref', '@{push}').replace(/^[^/]+\//, '')];
    if (every || targets.some((n) => PROTECTED.has(n.replace(/^refs\/heads\//, '')))) return true;
  }
  return false;
}

const isEnvFile = (p) => {
  const name = String(p).split(/[\\/]/).pop();
  return /^\.env(\.[\w.-]+)?$/i.test(name) && !SAMPLE.test(name);
};

// --env-file はアプリへの受け渡しなので対象外
function touchesEnv(src, depth = 0) {
  return segments(stripHeredocs(src)).some((t) => t.some((x, i) =>
    (isEnvFile(x.replace(/^\d?[<>]+/, '')) && t[i - 1] !== '--env-file') ||
    (depth < 3 && /^(-\w*c|-command|\/c)$/i.test(t[i - 1] ?? '') && /(^|[\\/])(bash|sh|pwsh|powershell|cmd)(\.exe)?$/i.test(t[0]) &&
      touchesEnv(t.slice(i).join(' '), depth + 1))));
}

const decide = (permissionDecision, permissionDecisionReason) =>
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision, permissionDecisionReason },
  }));

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8'));
  const { command = '', file_path, path, glob } = input.tool_input ?? {};
  if (/push/.test(command) && pushesToMain(command, input.cwd ?? process.cwd())) {
    decide('deny', 'main への push は禁止。作業ブランチへ push し、main への反映はユーザーに委ねる。回避手段を試さない');
  } else if ([file_path, path, glob].some((p) => p && isEnvFile(p)) || (/\.env/i.test(command) && touchesEnv(command))) {
    decide('ask', '環境ファイルへのアクセス。ユーザーの許可が必要。別の手段で読まない');
  }
} catch (e) {
  if (/push|\.env/.test(input.tool_input?.command ?? '')) decide('ask', `コマンドを判定できないため確認が必要: ${e.message}`);
}
