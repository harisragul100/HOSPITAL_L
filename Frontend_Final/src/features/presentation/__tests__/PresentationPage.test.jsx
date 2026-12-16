import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";
import PresentationPage from "../PresentationPage";
import { slides } from "../slides";

const renderPage = () =>
  render(
    <MemoryRouter>
      <PresentationPage />
    </MemoryRouter>
  );

describe("PresentationPage", () => {
  it("starts on the title slide with the team members", () => {
    renderPage();
    expect(screen.getByText("HOSPITAL INFORMATION SYSTEM")).toBeInTheDocument();
    expect(screen.getByText(/Haris Ragul P V/)).toBeInTheDocument();
    expect(screen.getByText(`1 / ${slides.length}`)).toBeInTheDocument();
  });

  it("moves with the Next and Previous buttons", async () => {
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: /next slide/i }));
    expect(screen.getByRole("heading", { name: "Abstract" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /previous slide/i }));
    expect(screen.getByText("HOSPITAL INFORMATION SYSTEM")).toBeInTheDocument();
  });

  it("moves with the arrow keys and stops at the last slide", async () => {
    renderPage();
    for (let i = 0; i < slides.length + 2; i++) await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("heading", { name: "Thank you!" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /next slide/i })).toBeDisabled();
  });

  it("shows speaker notes when Notes is switched on", async () => {
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: /notes/i }));
    expect(screen.getByText(/Good morning everyone/)).toBeInTheDocument();
  });
});
