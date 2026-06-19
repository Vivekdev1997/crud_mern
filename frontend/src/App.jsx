import { Edit3, Loader2, PackagePlus, RefreshCw, Save, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createItem, deleteItem, listItems, updateItem } from "./api/items.js";

const emptyForm = {
  name: "",
  description: "",
  quantity: 0
};

export default function App() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    [items]
  );

  async function loadItems() {
    try {
      setError("");
      setLoading(true);
      const data = await listItems();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: name === "quantity" ? Number(value) : value
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setError("");
      setSaving(true);

      if (editingId) {
        const updated = await updateItem(editingId, form);
        setItems((current) => current.map((item) => (item._id === editingId ? updated : item)));
      } else {
        const created = await createItem(form);
        setItems((current) => [created, ...current]);
      }

      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(item) {
    setEditingId(item._id);
    setForm({
      name: item.name,
      description: item.description || "",
      quantity: item.quantity || 0
    });
  }

  async function handleDelete(id) {
    try {
      setError("");
      await deleteItem(id);
      setItems((current) => current.filter((item) => item._id !== id));

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="app-shell">
      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">MERN CRUD</p>
            <h1>Inventory items</h1>
          </div>
          <button className="icon-button" type="button" onClick={loadItems} aria-label="Refresh items">
            <RefreshCw size={18} />
          </button>
        </header>

        <section className="metrics" aria-label="Inventory metrics">
          <div>
            <span>{items.length}</span>
            <p>Records</p>
          </div>
          <div>
            <span>{totalQuantity}</span>
            <p>Total quantity</p>
          </div>
        </section>

        {error && <div className="alert">{error}</div>}

        <div className="content-grid">
          <form className="item-form" onSubmit={handleSubmit}>
            <div className="form-header">
              <h2>{editingId ? "Edit item" : "Create item"}</h2>
              {editingId && (
                <button className="ghost-button" type="button" onClick={resetForm} aria-label="Cancel edit">
                  <X size={17} />
                  Cancel
                </button>
              )}
            </div>

            <label>
              Name
              <input name="name" value={form.name} onChange={handleChange} placeholder="Laptop stand" required />
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Short note about this item"
                rows="4"
              />
            </label>

            <label>
              Quantity
              <input name="quantity" type="number" min="0" value={form.quantity} onChange={handleChange} />
            </label>

            <button className="primary-button" type="submit" disabled={saving}>
              {saving ? <Loader2 className="spin" size={18} /> : editingId ? <Save size={18} /> : <PackagePlus size={18} />}
              {editingId ? "Save item" : "Add item"}
            </button>
          </form>

          <section className="list-panel" aria-label="Items list">
            <div className="list-header">
              <h2>Items</h2>
              <span>{loading ? "Loading" : `${items.length} shown`}</span>
            </div>

            {loading ? (
              <div className="empty-state">
                <Loader2 className="spin" size={24} />
                Loading records
              </div>
            ) : items.length === 0 ? (
              <div className="empty-state">No items yet</div>
            ) : (
              <div className="items">
                {items.map((item) => (
                  <article className="item-card" key={item._id}>
                    <div>
                      <h3>{item.name}</h3>
                      <p>{item.description || "No description"}</p>
                    </div>
                    <div className="item-actions">
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => startEdit(item)} aria-label={`Edit ${item.name}`}>
                        <Edit3 size={17} />
                      </button>
                      <button type="button" onClick={() => handleDelete(item._id)} aria-label={`Delete ${item.name}`}>
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
