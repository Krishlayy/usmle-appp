import { render, screen } from "@testing-library/react"
import HomePage from "../src/app/page"
import { describe, it, expect, vi } from "vitest"

// No database in unit tests: the page falls back to its static catalog.
vi.mock("../src/lib/db", () => ({
  prisma: { qBank: { findMany: () => Promise.reject(new Error("no db")) } },
}))

vi.mock("next-auth/react", () => ({
  useSession: () => ({ data: null, status: "unauthenticated" }),
}))

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}))

describe("HomePage", () => {
  it("renders the hero heading and primary CTA", async () => {
    render(await HomePage())

    expect(
      screen.getByRole("heading", { level: 1, name: /board preparation,\s*made\s*memorable/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: /explore question banks/i })
    ).toBeInTheDocument()
  })
})
