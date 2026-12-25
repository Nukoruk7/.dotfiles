# .dotfiles

AI エージェントのグローバル設定

## 構成

| パス | 配置先（`%USERPROFILE%` 基準） |
| --- | --- |
| `claude/CLAUDE.md` | `.claude/CLAUDE.md` |
| `claude/hooks/guard.mjs` | `.claude/hooks/guard.mjs`（未作成時のみ） |
| `claude/settings.json` | `.claude/settings.json`（未作成時のみ） |
| `codex/AGENTS.md` | `.codex/AGENTS.md` |
| `git/ignore` | `.config/git/ignore` |
| `DESIGN.md` | 配置なし。各プロジェクトへコピーして使用 |

## 配置

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1 -DryRun
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

- 差分のある既存ファイルは `.bak-日時` に退避して上書き
- 前提: Windows、Node.js（`C:/Program Files/nodejs`）
- `guard.mjs` の `ALLOW`: main への push を許可するリポジトリを配置後に追記

## 収録対象外

- 認証情報、履歴、キャッシュ
- ツールが自動生成する設定（Orca のフックとスキル、各製品の同梱スキル）
