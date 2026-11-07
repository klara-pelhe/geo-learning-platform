# Project instructions

## GitHub account

Whenever working on this project, use the GitHub account `klara-pelhe` for all GitHub access and actions, including fetching, pushing, and managing issues or pull requests.

Before accessing GitHub, verify that the authentication used by the selected tool or Git transport belongs to `klara-pelhe`. For GitHub CLI, use `gh auth switch --hostname github.com --user klara-pelhe` when needed and confirm with `gh api user --jq .login`. Ensure Git fetches and pushes use that account's credentials as well.

If authentication as `klara-pelhe` is unavailable, ask the user to connect that account before continuing GitHub operations. Never fall back to another GitHub account.
