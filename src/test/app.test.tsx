import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DesktopShell } from "@/App";
import { JOURNAL_POSTS } from "@/data/journal";
import { GitHubWidget } from "@/widgets/GitHubWidget";

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <DesktopShell />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("routes", () => {
  it("renders the desktop at /", async () => {
    renderAt("/");
    expect(await screen.findByRole("heading", { name: "Vivek Sharma, Software Engineer" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open resume.pdf" })).toBeInTheDocument();
  });

  it("shows the Journal widget with links to entries", async () => {
    renderAt("/");
    const widget = within(await screen.findByRole("article", { name: "Journal: latest entries" }));
    expect(widget.getAllByRole("link")[0]).toHaveAttribute("href", `/journal/${JOURNAL_POSTS[0].slug}`);
    expect(widget.getByRole("link", { name: /Open Journal/ })).toHaveAttribute("href", "/journal");
  });

  it.each([
    ["/projects", "App Store"],
    ["/experience", "Calendar"],
    ["/open-source", "Terminal — zsh"],
    ["/journal", "Journal"],
  ])("renders %s as the %s window", async (path, title) => {
    renderAt(path);
    expect(await screen.findByRole("heading", { level: 1, name: title })).toBeInTheDocument();
  });

  it("opens a journal entry from its link", async () => {
    const [post] = JOURNAL_POSTS;
    renderAt(`/journal/${post.slug}`);
    expect(await screen.findByRole("heading", { level: 2, name: new RegExp(escapeRegExp(post.title)) })).toBeInTheDocument();
    // On phones, the window's back button returns to the entry list rather than the home screen.
    expect(screen.getByRole("button", { name: "Journal" })).toBeInTheDocument();
  });

  it("ends a journal entry with ways to get in touch", async () => {
    const [post] = JOURNAL_POSTS;
    renderAt(`/journal/${post.slug}`);
    expect(await screen.findByRole("heading", { level: 3, name: "Thanks for reading" })).toBeInTheDocument();
    const linkedIn = screen.getByRole("link", { name: post.discuss ? "Comment on LinkedIn" : "Message me on LinkedIn" });
    expect(linkedIn).toHaveAttribute("href", post.discuss ?? "https://linkedin.com/in/kex03");
    expect(screen.getByRole("link", { name: "Email me" }).getAttribute("href")).toMatch(/^mailto:viveksharma03@yahoo\.com\?subject=/);
  });

  it("shows a not-found message for an unknown journal entry", async () => {
    renderAt("/journal/nope");
    expect(await screen.findByText("Couldn't find that entry")).toBeInTheDocument();
  });

  it("shows a Finder 404 for unknown paths", async () => {
    renderAt("/nope");
    expect(await screen.findByText("Finder can't find that page.")).toBeInTheDocument();
  });
});

describe("dock", () => {
  it("links each app to its route", () => {
    renderAt("/");
    const dock = within(screen.getByRole("navigation", { name: "Dock" }));
    expect(dock.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(dock.getByRole("link", { name: "Projects" })).toHaveAttribute("href", "/projects");
    expect(dock.getByRole("link", { name: "Experience" })).toHaveAttribute("href", "/experience");
    expect(dock.getByRole("link", { name: "Open Source" })).toHaveAttribute("href", "/open-source");
    expect(dock.getByRole("link", { name: "Journal" })).toHaveAttribute("href", "/journal");
    expect(dock.getByRole("link", { name: "Mail" })).toHaveAttribute("href", "mailto:viveksharma03@yahoo.com");
  });
});

describe("GitHubWidget", () => {
  it("keeps the saved snapshot when the GitHub API fails", async () => {
    render(<GitHubWidget />);
    expect(screen.getByText("taskflow")).toBeInTheDocument();
    expect(screen.getByText("28")).toBeInTheDocument();
    expect(await screen.findByTitle("Saved snapshot")).toBeInTheDocument();
  });
});
