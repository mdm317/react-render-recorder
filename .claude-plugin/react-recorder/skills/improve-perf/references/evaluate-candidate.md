# Evaluate one candidate

Apply the candidate you were given to the original code, measure it against the baseline, save it as a stash if it helps, and leave the working tree as you found it.

Read `../../../references/measurement.md`, relative to this file, before recording.

## Measure

1. Run `git status`. If a file the candidate edits already has uncommitted changes, stop and return `discarded` with that reason.
2. If the candidate is marked `suspected artifact`, check that commit as Recorder artifacts describes. If it is an artifact, return `discarded` without editing anything.
3. Apply only this candidate. If it doesn't move its expected number, you may widen the change within the same cause — add the `useCallback` that keeps a memoized child's props stable, for example — but don't fix a different cause.
   If the candidate breaks a test or behavior, apply whatever change restores it — that is part of this candidate, not a different cause. It must not move any step's numbers on its own. Don't judge whether it is too large; the user decides. In your return, list each restoring change separately (files, what it does, why it's needed), and add `+restore` to the stash message. Discard only if you can't restore the behavior.
4. Run the whole replay script, every scenario, until every step's counts repeat run to run. If the target number didn't move, widen the change as step 3 allows and measure again.
5. Run the tests covering what you touched.
6. Check the screen still behaves as before.
7. If the target step improved, no step in any scenario regressed, and nothing broke, stash only your files:
   `git stash push -u -m "improve-perf: <scenario> <candidate>" -- <files you changed>`
   Otherwise discard your edits: `git checkout -- <files>`, and delete any files you created. If a step regressed, name it and its numbers in the reason.
8. Run `git status` and confirm none of your files remain changed.

The target step improved when its commit count or rendered count dropped, and a step regressed when either rose. Render time doesn't count either way; it varies run to run.

A fix that moves renders from its target step into a later one has not improved the target step.

Never commit, push, or apply a stash.

## Return

- the candidate as applied, and anything you changed beyond the entry you were given
- `stashed` or `discarded` (with the reason; if the target number didn't move, what keeps it from moving)
- the stash message
- the full per-step table for every scenario, before → after
- the files you changed and the tests you ran
