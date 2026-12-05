# Growth OS for Claude Code

This plugin connects Claude Code to Growth OS by Exponic. It adds the Growth OS connector and a short skill for working the task loop: start a step, list its tasks, answer each one in the form it asks for, submit, and read the result.

## Install

```
/plugin marketplace add sweeetah/growthos-claude-plugin
/plugin install growthos@growthos
```

Or add only the connector:

```
claude mcp add --transport http --client-id UpAGBXf4TI1owKhD --callback-port 33418 growthos https://agent.exponic.ai/mcp
```

## Sign in

Run `/mcp` in Claude Code, pick `growthos`, and sign in with your Exponic account. You see only the tools you have allowed in your Exponic settings.

## Cost and payment

The work runs on your own Claude plan. Payment for Growth OS itself is handled on exponic.ai. Approvals for anything that sends, spends or publishes are given on exponic.ai.

## Privacy

https://exponic.ai/legal/privacy

## Licence

MIT, see LICENSE.
