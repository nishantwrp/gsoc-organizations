import React, { StrictMode } from "react"
import fs from "fs"
import path from "path"
import { render, cleanup } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { AdSlot } from "../src/components/ad-slot"

describe("AdSlot & AdSense integration", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    window.adsbygoogle = []
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    delete window.adsbygoogle
  })

  it("pushes once even under React StrictMode double-effect invocation", () => {
    const pushSpy = vi.fn()
    window.adsbygoogle = { push: pushSpy } as unknown as unknown[]

    const { container } = render(
      <StrictMode>
        <AdSlot
          adClient="ca-pub-9769516184087442"
          adSlot="5525920548"
          className="index-ad-slot"
        />
      </StrictMode>
    )

    const ins = container.querySelector("ins.adsbygoogle")
    expect(ins).not.toBeNull()
    expect(ins?.getAttribute("data-ad-client")).toBe("ca-pub-9769516184087442")
    expect(ins?.getAttribute("data-ad-slot")).toBe("5525920548")

    vi.advanceTimersByTime(350)
    expect(pushSpy).toHaveBeenCalledTimes(1)
  })

  it("skips pushing when AdSense already marked the slot as processed", () => {
    const pushSpy = vi.fn()
    window.adsbygoogle = { push: pushSpy } as unknown as unknown[]

    const { container } = render(
      <AdSlot adClient="ca-pub-9769516184087442" adSlot="9135360049" />
    )

    const ins = container.querySelector("ins.adsbygoogle")
    ins?.setAttribute("data-adsbygoogle-status", "done")

    vi.advanceTimersByTime(350)
    expect(pushSpy).not.toHaveBeenCalled()
  })

  it("does not hide empty ins.adsbygoogle slots via CSS before AdSense measures them", () => {
    const indexCss = fs.readFileSync(
      path.join(process.cwd(), "src/pages/index.css"),
      "utf8"
    )
    const orgCss = fs.readFileSync(
      path.join(process.cwd(), "src/templates/organization.css"),
      "utf8"
    )

    expect(indexCss).not.toContain("adsbygoogle:empty")
    expect(orgCss).not.toContain("adsbygoogle:empty")
    expect(indexCss).toContain('adsbygoogle[data-ad-status="unfilled"]')
    expect(orgCss).toContain('adsbygoogle[data-ad-status="unfilled"]')
  })
})
