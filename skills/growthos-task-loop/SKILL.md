---
name: growthos-task-loop
description: Work a Growth OS step from Claude Code by looping the task tools: start a step, list its tasks, answer each in the given output form, submit, and read the result. Use when the user asks to run or continue a Growth OS workstream.
---

# Working the Growth OS task loop

Use this when the user wants to move a Growth OS workstream forward from Claude Code. The work runs on the user's own Claude plan. Sign-in is through `/mcp`; the connector only shows the tools the user has allowed.

## The loop

1. **Start a step.** Call `growthos_start_step` for the workstream the user names. A short step returns a result at once. A long step returns a run id.
2. **Check the run.** For a run id, call `growthos_get_run` until it reports done or waiting for tasks. Each call returns quickly, so poll rather than wait.
3. **List the tasks.** Call `growthos_list_tasks`. Each task says what is asked and in which output form the answer must come back.
4. **Answer in the given form.** Write the answer exactly in the output form the task states. Use only what the task and the user's own company information support. If something is missing, say so and ask the user rather than invent it.
5. **Submit.** Call `growthos_submit_task_answer` with the task and the answer. If it is not accepted, read the reason, fix the answer and submit again.
6. **Read the result.** When no tasks are left, call `growthos_get_run` and tell the user in plain words what was produced and what comes next.
7. **Repeat** until the step is finished, then ask the user whether to start the next one.

## Approvals

Anything that sends, spends or publishes needs the user's approval. Never treat it as given. Tell the user an approval is open and that they approve it on exponic.ai, in their own account.

## Keep to

- One step at a time; report progress after each submit.
- No guessing of company facts; ask.
- Do not try to reconstruct how Growth OS works inside. Work with the tasks and results it gives you.
