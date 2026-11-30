// @vitest-environment jsdom
import { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { defaultTheme, type ReaderTheme } from "@neoread/core";
import { AppearancePicker } from "./AppearancePicker";

it("exposes PDF paper in the reader and saves only complete custom colors", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  let saved: ReaderTheme = {
    ...defaultTheme,
    appearance: "light",
    mode: "light",
  };
  function Reader({ pdf }: { pdf: boolean }) {
    const [theme, setTheme] = useState(saved);
    return (
      <AppearancePicker
        theme={theme}
        showPDFBackground={pdf}
        setTheme={(patch) => {
          saved = { ...theme, ...patch };
          setTheme(saved);
        }}
      />
    );
  }
  const choose = (label: string) =>
    act(async () => {
      const tab = [
        ...host.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
      ].find((t) => t.textContent === label)!;
      tab.click();
    });
  const input = () =>
    host.querySelector<HTMLInputElement>('[aria-label="PDF 底色十六进制值"]')!;
  const enter = (node: HTMLInputElement, text: string) =>
    act(async () => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )!.set!.call(node, text);
      node.dispatchEvent(new Event("input", { bubbles: true }));
      node.dispatchEvent(new Event("change", { bubbles: true }));
    });
  try {
    await act(async () => root.render(<Reader pdf={false} />));
    expect(host.textContent).not.toContain("PDF 底色");
    await act(async () => root.render(<Reader pdf />));
    await choose("护眼绿");
    expect(saved.pdfBackgroundMode).toBe("green");
    await choose("自定义");
    expect(input().value).toBe("#e4efe0");
    await enter(input(), "#12");
    expect(input().value).toBe("#12");
    expect(saved.pdfCustomBackground).toBe("#e4efe0");
    await enter(input(), "ABCDEF");
    expect(saved.pdfCustomBackground).toBe("#abcdef");
    await enter(
      host.querySelector<HTMLInputElement>('[type="color"]')!,
      "#172337",
    );
    expect(input().value).toBe("#172337");
    await choose("跟随外观");
    expect(input()).toBeNull();
    await choose("自定义");
    expect(input().value).toBe("#172337");
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
