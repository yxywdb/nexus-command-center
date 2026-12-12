# Nexus contributor and coding-agent instructions

Read README.md before modifying this repository. The user requires README.md to remain the single entry point for deployment, data configuration, Notion schema and ChatGPT/Dot setup instructions.

- For any change affecting startup/deployment, Notion API setup/version, fields/types/formulas, schema mappings, assistant prompts, synchronization, theme/layout options or security, update README.md in the same change. Include migration steps and distinguish implemented, verified and planned capabilities. Keep examples consistent with tests and code.
- Separate canonical domain logic, data adapters, UI components, themes and layouts. A visual redesign must not require changing data connection or business logic.
- This repository is public. Never commit tokens, real workspace IDs/links, real project data, private chats, unpublished research or generated private snapshots. Use fictional fixtures and placeholder configuration only. Do not expose credentials in browser bundles. Keep default deployment local and read-only until explicitly designed otherwise.
- Notion is the source of truth. Match existing records by stable page ID and verified context; do not create a new project solely because a new conversation exists. Chapter progress excludes unknown future scope. Do not claim live integration or test success without verification.
