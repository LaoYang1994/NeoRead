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

it("preserves the last valid palette and falls back to the resolved appearance on malformed settings", () => {
  const theme = { ...defaultTheme, mode: "sepia" as const };
  for (const stored of [null, 2, "#fff", "#ffffff80", "not-a-color"]) {
    expect(
      pdfObjectColors({
        ...theme,
        pdfBackgroundMode: "custom",
        pdfCustomBackground: stored as string,
      }),
    ).toBe(pdfObjectColors(theme));
  }
  expect(
    pdfObjectColors({ ...theme, pdfBackgroundMode: "unknown" as "green" }),
  ).toBe(pdfObjectColors(theme));
  const green = pdfObjectColors({ ...theme, pdfBackgroundMode: "green" })!;
  expect(green).toMatchObject({
    background: "#e4efe0",
    foreground: "#243528",
    darkPaper: false,
  });
  expect(green.mapColor("#ABCDEF")).toBe("#ABCDEF");
});

it("chooses readable ink for light, dark and threshold colors regardless of shell appearance", () => {
  function luminance(color: string) {
    return [0.2126, 0.7152, 0.0722].reduce((sum, weight, index) => {
      const c = parseInt(color.slice(index * 2 + 1, index * 2 + 3), 16) / 255;
      return (
        sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
      );
    }, 0);
  }
  for (const color of [
    "#000000",
    "#FFFFFF",
    "#757575",
    "#767676",
    "#777777",
    "#2265A0",
    "#A0BA87",
    "#ff00ff",
  ]) {
    const theme = {
      ...defaultTheme,
      pdfBackgroundMode: "custom" as const,
      pdfCustomBackground: color,
    };
    const palette = pdfObjectColors(theme)!;
    const a = luminance(palette.background),
      b = luminance(palette.foreground);
    expect(
      (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
    ).toBeGreaterThanOrEqual(4.5);
    expect(palette.mapColor("#ffffff")).toBe(color.toLowerCase());
    expect(palette.mapColor("#000000")).toBe(palette.foreground);
    expect(palette.mapColor("#4455bb")).toBe("#4455bb");
    expect(
      pdfObjectColors({
        ...theme,
        mode: "dark",
        pdfCustomBackground: color.toLowerCase(),
      })?.key,
    ).toBe(palette.key);
  }
  const black = pdfObjectColors({
    ...defaultTheme,
    pdfBackgroundMode: "custom",
    pdfCustomBackground: "#000000",
  });
  expect(black?.key).not.toBe(
    pdfObjectColors({ ...defaultTheme, mode: "dark", pdfDarkContrast: "high" })
      ?.key,
  );
});
