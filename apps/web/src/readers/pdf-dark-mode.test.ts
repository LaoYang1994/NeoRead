import { expect, it } from "vitest";
import { defaultTheme } from "@neoread/core";
import { pdfObjectColors } from "./pdf-dark-mode";

it("maps solid paper and ink once per palette and keeps transparent colors", () => {
  const theme = { ...defaultTheme, mode: "dark" as const };
  const colors = pdfObjectColors(theme)!;
  expect(colors.mapColor("#ffffff")).toBe(colors.background);
  expect(colors.mapColor("#000000")).toBe(colors.foreground);
  expect(colors.mapColor("transparent")).toBe("transparent");
  expect(pdfObjectColors({ ...theme })).toBe(colors);
  expect(pdfObjectColors({ ...theme, mode: "light" })).toBeNull();
  expect(
    pdfObjectColors({ ...theme, pdfDarkContrast: "high" })!.mapColor("#000000"),
  ).toBe("#ffffff");
});

it("matches the paper reading surface and ink while preserving colored objects", () => {
  const theme = { ...defaultTheme, mode: "sepia" as const };
  const colors = pdfObjectColors(theme)!;
  expect(colors).toMatchObject({ background: "#f7f6f2", foreground: "#1f1e1d" });
  expect(colors.mapColor("#FFFFFF")).toBe(colors.background);
  expect(colors.mapColor("#000000")).toBe(colors.foreground);
  expect(colors.mapColor("#808080")).toBe("#8b8a88");
  expect(colors.mapColor("#204080")).toBe("#204080");
  expect(colors.mapColor("transparent")).toBe("transparent");
  expect(pdfObjectColors({ ...theme, pdfDarkContrast: "high" })).toBe(colors);
});
