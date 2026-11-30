import { dashboardFigures } from "./dashboard";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Provider, useDispatch, useSelector } from "react-redux";
import resources from "./resources.json";
import {
  store,
  api,
  setUser,
  imageURL,
  message,
  refreshAll,
  refresh,
} from "./store";
import "./style.css";

function Brand() {
  return (
    <div className="brand">
      <span aria-hidden="true">✳</span> UDevs Farm
    </div>
  );
}
function Auth() {
  const [signup, setSignup] = useState(location.pathname === "/signup"),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  function mode(value) {
    history.pushState({}, "", value ? "/signup" : "/");
    setSignup(value);
    setError("");
    setNotice("");
  }
  useEffect(() => {
    const sync = () => setSignup(location.pathname === "/signup");
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setError("");
    setBusy(true);
    try {
      if (signup) {
        if (data.password !== data.confirm) throw Error("Passwords must match");
        delete data.confirm;
        await api.post("/users/register", data);
        mode(false);
        setNotice("Account created. Sign in to continue.");
      } else {
        const response = await api.post("/users/login", data);
        history.replaceState({}, "", "/");
        setUser(response.data.user);
      }
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth">
      <section>
        <Brand />
        <h1>{signup ? "Create an account" : "Sign in"}</h1>
        <form onSubmit={submit} key={String(signup)}>
          {signup && (
            <label>
              Full name
              <input name="fullName" required />
            </label>
          )}
          <label>
            Username
            <input name="username" autoComplete="username" required />
          </label>
          {signup && (
            <label>
              Email
              <input name="email" type="email" required />
            </label>
          )}
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={signup ? 6 : 1}
              required
            />
          </label>
          {signup && (
            <label>
              Confirm password
              <input name="confirm" type="password" required />
            </label>
          )}
          {(error || notice) && <p role="status">{error || notice}</p>}
          <button disabled={busy}>
            {signup ? "Create account" : "Sign in"}
          </button>
        </form>
        <button className="link" onClick={() => mode(!signup)}>
          {signup ? "Back to sign in" : "Create a manager account"}
        </button>
      </section>
    </main>
  );
}
const groups = {
  "Farm operations": [
    "crops",
    "orders",
    "buyers",
    "tasks",
    "expenses",
    "inventory",
  ],
  "People & equipment": ["workers", "attendance", "equipment", "maintenance"],
  Administration: ["activity", "users"],
};
const display = (row) =>
  row?.name ||
  row?.fullName ||
  row?.title ||
  row?.item ||
  row?.username ||
  row?.description ||
  row?.id;
function Editor({ resource, row, records, onSave, onClose, busy, error }) {
  const { single, fields } = resources[resource];
  return (
    <dialog open aria-label={"Edit " + single}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(new FormData(e.target));
        }}
      >
        <h2>
          {row ? "Edit" : "Add"} {single}
        </h2>
        <div className="fields">
          {fields.map((f) => {
            const value =
              f.type === "password" ? "" : (row?.[f.id] ?? f.initial ?? "");
            const required =
              f.required && !(row && ["password", "file"].includes(f.type));
            const props = {
              name: f.id,
              "aria-label": f.label,
              defaultValue: value,
              required,
            };
            return (
              <label key={f.id}>
                {f.label}
                {f.type === "select" || f.type === "relation" ? (
                  <select {...props}>
                    <option value="">Select…</option>
                    {f.type === "select"
                      ? f.options.map((o) => <option key={o}>{o}</option>)
                      : (records[f.source] || []).map((r) => (
                          <option key={r.id} value={r.id}>
                            {display(r)}
                          </option>
                        ))}
                  </select>
                ) : f.type === "file" ? (
                  <input
                    type="file"
                    name="photo"
                    accept="image/png,image/jpeg"
                    required={required}
                  />
                ) : (
                  <input
                    {...props}
                    type={f.type}
                    min={f.type === "number" ? 0 : undefined}
                    max={f.id === "healthScore" ? 100 : undefined}
                    step={f.type === "number" ? "any" : undefined}
                    minLength={f.type === "password" ? 6 : undefined}
                  />
                )}
              </label>
            );
          })}
        </div>
        {error && <p role="alert">{error}</p>}
        <footer>
          <button
            type="button"
            className="secondary"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
          <button disabled={busy}>Save {single}</button>
        </footer>
      </form>
    </dialog>
  );
}
function Workspace({ user }) {
  const dispatch = useDispatch(),
    records = useSelector((s) => s.records);
  const [page, go] = useState("dashboard"),
    [search, filter] = useState(""),
    [edit, setEdit] = useState(null),
    [remove, setRemove] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const admin = user.role === "admin";
  useEffect(() => {
    dispatch(refreshAll(user))
      .catch((e) => setError(message(e)))
      .finally(() => setLoading(false));
  }, [user, dispatch]);
  function nav(k) {
    go(k);
    filter("");
    setEdit(null);
    setRemove(null);
    setError("");
  }
  async function save(form) {
    setBusy(true);
    setError("");
    try {
      const values = {};
      for (const [key, value] of form) {
        if (value instanceof File) {
          if (value.size > 1048576) throw Error("Choose a photo up to 1 MB");
          if (value.size) values[key] = value;
        } else if (value !== "") values[key] = value;
        else if (edit.row && key !== "password") values[key] = null;
      }
      let body = values;
      if (page === "buyers") {
        body = new FormData();
        Object.entries(values).forEach(([k, v]) => {
          if (v != null) body.append(k, v);
          else if (k === "saleAmount") body.append(k, "");
        });
      }
      if (edit.row) await api.put("/" + page + "/" + edit.row.id, body);
      else await api.post("/" + page, body);
      setEdit(null);
      await dispatch(refreshAll(user));
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function confirm() {
    setBusy(true);
    try {
      await api.delete("/" + page + "/" + remove.id);
      setRemove(null);
      await dispatch(refreshAll(user));
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  const config = resources[page];
  const columns =
    page === "crops"
      ? ["name", "field", "cuttingDate", "status", "harvestQty"]
      : config?.fields.filter((f) => f.id !== "password").map((f) => f.id) ||
        [];
  function cell(row, key) {
    const f = config.fields.find((x) => x.id === key),
      v = row[key];
    if (f.type === "file" && v)
      return <img className="photo" src={imageURL(v)} alt="Buyer" />;
    if (f.source)
      return display((records[f.source] || []).find((r) => r.id === v)) || "—";
    if (key === "status")
      return (
        <span
          className={
            "pill " +
            (v === "Critical" ? "red" : v === "Needs Attention" ? "amber" : "")
          }
        >
          {v}
        </span>
      );
    return v ?? "—";
  }
  const rows = (records[page] || []).filter((r) =>
    Object.values(r).some((v) =>
      String(v).toLowerCase().includes(search.toLowerCase()),
    ),
  );
  const date = new Date();
  const today = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0,10);
  const figures = dashboardFigures(records, today);
  const money = value => value == null ? "Sale amount missing" : value.toLocaleString("en-PK", {minimumFractionDigits:2, maximumFractionDigits:2});
  const cropList = records.crops || [],
    inventory = records.inventory || [],
    tasks = records.tasks || [];
  return (
    <div className="shell">
      <aside>
        <Brand />
        <nav>
          <button
            className={page === "dashboard" ? "active" : ""}
            onClick={() => nav("dashboard")}
          >
            Overview
          </button>
          {Object.entries(groups).map(([label, keys]) => (
            <section key={label}>
              <small>{label}</small>
              {keys
                .filter((k) => k !== "users" || admin)
                .map((k) => (
                  <button
                    className={page === k ? "active" : ""}
                    key={k}
                    onClick={() => nav(k)}
                  >
                    {resources[k].title}
                  </button>
                ))}
            </section>
          ))}
        </nav>
        <button
          className="logout"
          onClick={async () => {
            try {
              await api.post("/users/logout");
            } finally {
              setUser(null);
            }
          }}
        >
          Sign out
        </button>
      </aside>
      <main className="content">
        <header>
          <span>Farm workspace</span>
          <span>
            {user.fullName} <b>{user.role}</b>
          </span>
        </header>
        <div className="heading">
          <h1>{config?.title || "Farm overview"}</h1>
          {config && page !== "activity" && (
            <button
              onClick={() => {
                setError("");
                setEdit({ row: null });
              }}
            >
              + Add {config.single}
            </button>
          )}
        </div>
        {error && !edit && (
          <p role="alert">
            {error}{" "}
            <button
              className="link"
              onClick={() => {
                setError("");
                dispatch(refreshAll(user)).catch((e) => setError(message(e)));
              }}
            >
              Reload
            </button>
          </p>
        )}
        {page === "dashboard" ? (
          <>
            <div className="cards">
              {[
                ["Crops", cropList.length, "crops"],
                ["Crops due for harvest", figures.dueCrops, "crops"],
                ["Workers present today", figures.present, "attendance"],
                ["Equipment due for service", figures.serviceDue, "equipment"],
                [
                  "Open tasks",
                  tasks.filter((r) => r.status !== "Done").length,
                  "tasks",
                ],
                [
                  "Low stock",
                  inventory.filter((r) => Number(r.qty) <= Number(r.minQty))
                    .length,
                  "inventory",
                ],
              ].map(([label, n, k]) => (
                <button key={label} onClick={() => nav(k)}>
                  <span>{label}</span>
                  <strong>{loading ? "…" : n}</strong>
                </button>
              ))}
            </div>
            <h2>Profit by crop</h2>
            <div className="panel scroll"><table><thead><tr><th>Crop</th><th>Field</th><th>Sales (PKR)</th><th>Crop expenses (PKR)</th><th>Profit (PKR)</th></tr></thead>
              <tbody>{figures.profits.map(({crop,revenue,expenses,profit})=><tr key={crop.id}><td>{crop.name}</td><td>{crop.field}</td><td>{money(revenue)}</td><td>{money(expenses)}</td><td>{money(profit)}</td></tr>)}</tbody></table></div>
            <h2>Crop health</h2>
            <div className="panel">
              {cropList.map((r) => (
                <div className="health" key={r.id}>
                  <strong>{r.name}</strong>
                  <span>{r.field}</span>
                  <span>{r.status}</span>
                  <meter min="0" max="100" value={r.healthScore} />
                </div>
              ))}
              {!cropList.length && (
                <p>{loading ? "Loading…" : "No crops recorded."}</p>
              )}
            </div>
          </>
        ) : (
          <section className="panel">
            <div className="toolbar">
              <strong>
                {rows.length} {rows.length === 1 ? "record" : "records"}
              </strong>
              <input
                aria-label="Search records"
                placeholder="Search records"
                value={search}
                onChange={(e) => filter(e.target.value)}
              />
            </div>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    {columns.map((k) => (
                      <th key={k}>
                        {config.fields.find((f) => f.id === k).label}
                      </th>
                    ))}
                    {admin && page !== "activity" && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      {columns.map((k) => (
                        <td key={k}>{cell(r, k)}</td>
                      ))}
                      {admin && page !== "activity" && (
                        <td>
                          <button
                            className="link"
                            onClick={() => {
                              setError("");
                              setEdit({ row: r });
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="link danger"
                            onClick={() => {
                              setError("");
                              setRemove(r);
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!rows.length && (
              <p>{loading ? "Loading…" : "No matching records."}</p>
            )}
          </section>
        )}
      </main>
      {(edit || remove) && <div className="veil" />}
      {edit && (
        <Editor
          resource={page}
          row={edit.row}
          records={records}
          error={error}
          busy={busy}
          onSave={save}
          onClose={() => {
            setEdit(null);
            setError("");
          }}
        />
      )}
      {remove && (
        <dialog open aria-label="Confirm deletion">
          <h2>Delete this {config.single}?</h2>
          <p>{display(remove)}</p>
          {error && <p role="alert">{error}</p>}
          <footer>
            <button
              className="secondary"
              disabled={busy}
              onClick={() => setRemove(null)}
            >
              Cancel
            </button>
            <button disabled={busy} onClick={confirm}>
              Confirm delete
            </button>
          </footer>
        </dialog>
      )}
    </div>
  );
}
function App() {
  const user = useSelector((s) => s.user);
  return user ? <Workspace user={user} /> : <Auth />;
}
createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <App />
  </Provider>,
);

