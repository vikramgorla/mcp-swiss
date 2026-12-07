# Forks and derivatives

The maintenance pass reviews these and ports useful work with credit (see `.claude/agents/maintainer.md`, step 6). Start each review from the last commit listed here.

| Fork | Last commit reviewed | Outcome |
|---|---|---|
| [netadvanced/mcp-swiss-ng](https://github.com/netadvanced/mcp-swiss-ng) (Pierre Christen) | `main` `b9d6fc7`, `develop` `576dbd1`, `fix/voting-national` `c1ead1d`, `feature/voting-live` `1cd9b3e` (2026-09-26) | Most of it ported in 0.9.0 (HTTP transport, building register, discovery mode, shared HTTP client, validation, data fixes). Ported in 0.10.0: pinned and checksummed `mcp-publisher`, MCP SDK kept out of Dependabot auto-merge (#245), dead files removed (#246). Not ported: `23826e9` marks `swiss_call_tool` as not read-only; this repo marks it read-only because every tool it runs is read-only (guarded by a test). Fork-only rebranding, publishing and CODEOWNERS commits don't apply. Unmerged branches (earlier passes only read `main`): `fix/voting-national` (national BFS vote results) ported in 0.13.0 after Vik approved it in [#261](https://github.com/vikramgorla/mcp-swiss/issues/261), with `en` as the default title language instead of `de`. `feature/voting-live` (live VoteInfo results on voting Sundays) ported in 0.13.0 as `get_live_vote_results`, sharing the vote-day loader that also gives municipality results. |
| [mcp-orionis/mcp-swiss](https://github.com/mcp-orionis/mcp-swiss) | upstream as of 2026-03-15 | No commits of its own. |
| [iflow-mcp/vikramgorla-mcp-swiss](https://github.com/iflow-mcp/vikramgorla-mcp-swiss) | upstream as of 2026-03-15 | Mirror, no commits of its own. |
| [ElishaKay/mcp-swiss](https://github.com/ElishaKay/mcp-swiss) | upstream as of 2026-03-15 | No commits of its own. |

Reviewed 2026-12-07: every branch of netadvanced/mcp-swiss-ng is still at the commits above, and the other forks have not been pushed since. Review every branch of a fork (`git ls-remote`), not only the default branch.
