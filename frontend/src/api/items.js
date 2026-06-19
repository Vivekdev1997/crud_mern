const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    },
    ...options
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Request failed");
  }

  return data;
}

export function listItems() {
  return request("/items");
}

export function createItem(item) {
  return request("/items", {
    method: "POST",
    body: JSON.stringify(item)
  });
}

export function updateItem(id, item) {
  return request(`/items/${id}`, {
    method: "PUT",
    body: JSON.stringify(item)
  });
}

export function deleteItem(id) {
  return request(`/items/${id}`, {
    method: "DELETE"
  });
}
