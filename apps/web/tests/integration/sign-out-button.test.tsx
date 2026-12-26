import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SignOutButton } from "../../src/components/auth/SignOutButton";

const pushMock = vi.fn();
const refreshMock = vi.fn();
const signOutMock = vi.fn().mockResolvedValue({ error: null });

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, refresh: refreshMock }),
}));

vi.mock("../../src/lib/supabase/client", () => ({
  createSupabaseBrowserClient: () => ({
    auth: { signOut: signOutMock },
  }),
}));

describe("SignOutButton", () => {
  it("renders a Portuguese Sair button and signs out cleanly", async () => {
    render(<SignOutButton />);
    const button = screen.getByRole("button", { name: "Sair" });
    expect(button).toBeInTheDocument();

    fireEvent.click(button);
    await vi.waitFor(() => {
      expect(signOutMock).toHaveBeenCalledTimes(1);
    });
  });
});
