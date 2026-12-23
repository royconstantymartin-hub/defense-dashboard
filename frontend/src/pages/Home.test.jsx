import { act } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import Home from "./Home";

jest.mock("axios", () => ({ get: jest.fn() }));
jest.mock("@/App", () => ({ API: "/api" }), { virtual: true });
jest.mock("@/lib/companyLogos", () => ({}), { virtual: true });
jest.mock("react-router-dom", () => ({ Link: "a" }), { virtual: true });
jest.mock("@/components/ui/card", () => ({
  Card: "section", CardContent: "div", CardHeader: "header", CardTitle: "h2"
}), { virtual: true });

test("feed outages stay distinct from empty results and retry independently", async () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.createElement("div");
  const root = createRoot(container);
  axios.get.mockRejectedValueOnce(new Error("timeout")).mockRejectedValueOnce(new Error("503"));
  await act(async () => root.render(<Home />));
  expect(container.querySelectorAll('[role="alert"]')).toHaveLength(2);
  expect(container.textContent).not.toContain("No recent news");
  expect(container.textContent).not.toContain("No market-moving");
  axios.get.mockResolvedValueOnce({ data: [] });
  await act(async () => container.querySelectorAll("button")[1].click());
  expect(container.textContent).toContain("No recent news");
  expect(container.querySelectorAll('[role="alert"]')).toHaveLength(1);
  axios.get.mockResolvedValueOnce({ data: [{ ticker: "A", name: "Company" }] })
    .mockResolvedValue({ data: [] });
  await act(async () => container.querySelector("button").click());
  expect(container.textContent).toContain("No market-moving");
  expect(container.querySelector('[role="alert"]')).toBeNull();
  act(() => root.unmount());
});
