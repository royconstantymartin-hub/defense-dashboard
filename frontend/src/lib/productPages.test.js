import axios from "axios";
import { loadProducts } from "./productPages";
jest.mock("axios", () => ({ get: jest.fn() }));

test("loads the full catalogue across the old 500 product boundary", async () => {
  const rows = Array.from({ length: 501 }, (_, id) => ({ id }));
  axios.get.mockImplementation(async (_, { params: { offset, limit } }) => ({
    data: { total: rows.length, items: rows.slice(offset, offset + limit) }
  }));
  expect(await loadProducts("/api")).toEqual(rows);
  expect(axios.get).toHaveBeenCalledTimes(3);
});

test("rejects incomplete or overlapping pages", async () => {
  axios.get.mockResolvedValueOnce({ data: { total: 1, items: [] } });
  await expect(loadProducts("/api")).rejects.toThrow();
  axios.get.mockResolvedValue({ data: { total: 2, items: [{ id: 1 }] } });
  await expect(loadProducts("/api")).rejects.toThrow();
});
