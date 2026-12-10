import { createContext, memo, useContext, useState } from "react";

const CountContext = createContext(0);

// memo + no props: the only way these re-render is through context
const ContextConsumer = memo(function ContextConsumer() {
  const count = useContext(CountContext);
  return <span className="twin">consumer · {count}</span>;
});

const NonConsumer = memo(function NonConsumer() {
  return <span className="twin">non-consumer</span>;
});

export function ContextChangeButton() {
  const [count, setCount] = useState(0);
  return (
    <button
      type="button"
      className="btn"
      data-testid="context-change-button"
      onClick={() => setCount((c) => c + 1)}
    >
      <CountContext.Provider value={count}>
        <ContextConsumer />
        <NonConsumer />
      </CountContext.Provider>
      <span className="btn__meta">{count}</span>
    </button>
  );
}

type Settings = { count: number; theme: string; increment: () => void };

const SettingsContext = createContext<Settings>({
  count: 0,
  theme: "light",
  increment: () => {},
});

const SettingsConsumer = memo(function SettingsConsumer() {
  const { count, theme } = useContext(SettingsContext);
  return (
    <span className="twin">
      consumer · {theme} · {count}
    </span>
  );
});

// a new value object every render: count changes, theme stays equal, increment is a new function
export function ObjectContextChangeButton() {
  const [count, setCount] = useState(0);
  const increment = () => setCount((c) => c + 1);
  return (
    <button
      type="button"
      className="btn"
      data-testid="object-context-change-button"
      onClick={increment}
    >
      <SettingsContext.Provider value={{ count, theme: "light", increment }}>
        <SettingsConsumer />
      </SettingsContext.Provider>
      <span className="btn__meta">{count}</span>
    </button>
  );
}
