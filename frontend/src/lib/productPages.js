import axios from "axios";

// Model aliases, company counts and the editorial catalogue span multiple pages.
export async function loadProducts(api, signal) {
  const rows = [];
  let total;
  do {
    const { data } = await axios.get(`${api}/products/page`, {
      signal, params: { offset: rows.length, limit: 250 },
    });
    if (!Array.isArray(data.items) || !Number.isInteger(data.total) ||
        (total !== undefined && data.total !== total) ||
        (!data.items.length && rows.length < data.total)) {
      throw new Error("Catalogue changed or incomplete. Please retry.");
    }
    total = data.total;
    rows.push(...data.items);
  } while (rows.length < total);
  if (rows.length !== total || new Set(rows.map(p => p.id)).size !== total) {
    throw new Error("Inconsistent product pages. Please retry.");
  }
  return rows;
}
