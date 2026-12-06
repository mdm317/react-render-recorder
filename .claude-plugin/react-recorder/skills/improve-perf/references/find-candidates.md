# Find candidates for one scenario

Read the baseline recordings of the scenario you were given and the source behind them, and return candidate fixes that cut a step's commits or re-rendered components, ordered by expected gain. Don't edit code or open the browser — each candidate is applied and measured later by a separate subagent.

Read the Recordings and Recorder artifacts sections of `../../../references/measurement.md`, relative to this file, before reading any recording.

## Find candidates

Go through each step's `.txt` recording commit by commit. Skip first mounts; for every re-rendered component, read the reason printed under it and trace it to the line that causes it:

- `The parent component rendered.` — it renders only because its parent did. Check whether its props actually differ.
- `Props changed: (…)` — find where the parent creates those props. A function or object created inline changes identity every render without changing value.
- `Context changed` or `Hook changed` showing `references changed` — follow `Called at:` to the provider or hook that hands out a new reference each time.
- A value that changes `A → B` in one commit and back in the next, or a commit that only copies a value into other state — the commit itself may be removable.
- A `State: <empty> → <value>` change in a commit right after the component mounted or its input changed — open the hook's source. When an effect sets it to a value that was already computable during render (from props, context, refs already attached, or globals like `document`), the commit only waits for that effect: initialize the state with the value instead, keeping the effect for the cases where it really isn't known yet (server render or hydration, a ref attached later). An effect being there for SSR or hydration is a reason to keep it for those cases, not to keep the extra commit everywhere.

Follow a cause into whatever code it lives in — shared utilities, other packages in the repo, primitives used by many components. Being shared is not a reason to drop a candidate; note in its entry which other components the change also affects.

Account for every commit of every step. A commit you leave without a candidate must get its own line under "No candidate" naming the hook or state that triggers it and why that change cannot happen earlier or be merged into a neighbouring commit. "It's mount / positioning / animation" is not a reason on its own — say what value the commit is waiting for and why it couldn't be known one commit earlier.

Count how many components each cause re-renders. Order candidates by that count, with causes that remove a whole commit first.

A candidate is the whole change that moves its number on its own — `memo` on a child together with the `useCallback`/`useMemo` that keeps its props stable is one candidate, not two.

If a commit may be a recorder artifact, keep its candidate but mark it `suspected artifact`; it is checked before it is measured.

## Return

One entry per candidate, in order. Each entry must stand on its own — the subagent that applies it sees only that entry, not your reasoning:

- **target**: the scenario and step, and the commit and component it targets
- **cause**: the state or context value it subscribes to, the prop whose identity changes, or the commit that only copies a value somewhere else — with the recording lines that show it
- **expected**: the number it should move, e.g. `open` rendered 14 → 6
- **change**: the files and lines to edit, and what to change in them
- `suspected artifact`, if it applies

After the candidates, a "No candidate" list with one line per remaining commit, as described above.
