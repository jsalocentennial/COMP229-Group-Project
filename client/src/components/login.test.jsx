import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Login from "./login";

const renderLogin = (onAuth = vi.fn(), from = "/character-sheet") =>
  render(
    <MemoryRouter initialEntries={[{ pathname: "/login", state: { from } }]}>
      <Routes>
        <Route path="/login" element={<Login onAuth={onAuth} />} />
        <Route path="/character-sheet" element={<div>Character Sheet Page</div>} />
        <Route path="/" element={<div>Home Page</div>} />
      </Routes>
    </MemoryRouter>
  );

describe("Login component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the email and password fields and a Login button", () => {
    renderLogin();
    expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Login" })).toBeEnabled();
  });

  it("updates the inputs as the user types", async () => {
    const user = userEvent.setup();
    renderLogin();
    await user.type(screen.getByLabelText("Email"), "hero@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    expect(screen.getByLabelText("Email")).toHaveValue("hero@example.com");
    expect(screen.getByLabelText("Password")).toHaveValue("secret123");
  });

  it("posts credentials, calls onAuth with the token and redirects on success", async () => {
    const user = userEvent.setup();
    const onAuth = vi.fn();
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ token: "abc.def.ghi" }),
    });
    renderLogin(onAuth);
    await user.type(screen.getByLabelText("Email"), "hero@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/user/login",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ email: "hero@example.com", password: "secret123" }),
      })
    );
    await waitFor(() => expect(onAuth).toHaveBeenCalledWith("abc.def.ghi"));
    expect(await screen.findByText("Character Sheet Page")).toBeInTheDocument();
  });

  it("shows the server error message and does not authenticate on failure", async () => {
    const user = userEvent.setup();
    const onAuth = vi.fn();
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      json: async () => ({ message: "Invalid credentials" }),
    });
    renderLogin(onAuth);
    await user.type(screen.getByLabelText("Email"), "hero@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong");
    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByText("Invalid credentials")).toBeInTheDocument();
    expect(onAuth).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Login" })).toBeEnabled();
  });

  it("disables the button and shows 'Please wait…' while submitting", async () => {
    const user = userEvent.setup();
    let resolveFetch;
    vi.spyOn(globalThis, "fetch").mockReturnValue(
      new Promise((res) => { resolveFetch = res; })
    );
    renderLogin();
    await user.type(screen.getByLabelText("Email"), "hero@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(screen.getByRole("button", { name: "Please wait…" })).toBeDisabled();
    resolveFetch({ ok: false, json: async () => ({ message: "x" }) });
    await screen.findByText("x");
  });
});
