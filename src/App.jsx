import { useState } from "react";

function App() {
  const [items, setItems] = useState([]);
  const [value, setValue] = useState("");

  const addItem = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setItems((prev) => [...prev, trimmed]);
    setValue("");
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter") addItem();
  };

  return (
    <div style={{ padding: 16, fontFamily: "system-ui, Arial" }}>
      <h1>My Project — acasa crypto token</h1>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Type something"
          style={{ flex: 1, padding: "8px 10px" }}
        />
        <button onClick={addItem} style={{ padding: "8px 12px" }}>
          Add
        </button>
      </div>

      <ul>
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;
