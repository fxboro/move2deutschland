// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import LeadQuestionnaire from "../src/components/LeadQuestionnaire";
import { STORAGE_KEY } from "../src/utils/assessment";

const renderQuiz = (props: React.ComponentProps<typeof LeadQuestionnaire> = {}) =>
  render(
    <MemoryRouter>
      <LeadQuestionnaire {...props} />
    </MemoryRouter>,
  );

const choose = (label: RegExp | string) => fireEvent.click(screen.getByLabelText(label));
const next = () => fireEvent.click(screen.getByRole("button", { name: /next|see my result/i }));

beforeEach(() => {
  localStorage.clear();
  // jsdom lacks requestAnimationFrame timing guarantees for our focus helper
  window.requestAnimationFrame = ((cb: FrameRequestCallback) => (cb(0), 0)) as typeof window.requestAnimationFrame;
});
afterEach(cleanup);

describe("LeadQuestionnaire", () => {
  it("starts with the applicant's goal, using accessible radio groups", () => {
    renderQuiz();
    expect(screen.getByRole("heading", { name: /what would you like to do in germany/i })).toBeTruthy();
    const radios = screen.getAllByRole("radio");
    expect(radios.length).toBe(3);
    expect(screen.getAllByText(/question 1 of 1/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("1");
  });

  it("shows actionable validation instead of silently disabling Next", () => {
    renderQuiz();
    next();
    expect(screen.getByRole("alert").textContent).toMatch(/fix the highlighted question/i);
    expect(screen.getByText(/choose what you would like to do/i)).toBeTruthy();
  });

  it("branches to study questions and moves focus to the new heading", () => {
    renderQuiz();
    choose(/study at a german university/i);
    next();
    const heading = screen.getByRole("heading", { name: /your academic background/i });
    expect(document.activeElement).toBe(heading);
    expect(screen.getAllByText(/question 2 of 4/i).length).toBeGreaterThan(0);
  });

  it("branches to work questions, with plain-language explanations beside fields", () => {
    renderQuiz();
    choose(/work as a skilled professional/i);
    next();
    expect(screen.getByRole("heading", { name: /your qualification/i })).toBeTruthy();
    expect(screen.getByText(/qualification recognition:/i)).toBeTruthy();
  });

  it("explains CGPA and requires a grading scale that validates the value", () => {
    renderQuiz();
    choose(/study at a german university/i);
    next();
    choose(/bachelor's degree/i);
    expect(screen.getByText(/cumulative grade point average/i)).toBeTruthy();
    choose(/4\.0 scale/i);
    fireEvent.change(screen.getByLabelText(/your cgpa or average/i), { target: { value: "4.8" } });
    fireEvent.change(screen.getByLabelText(/programme or course name/i), { target: { value: "B.Sc CS" } });
    next();
    expect(screen.getByText(/between 0 and 4 for the 4\.0 scale/i)).toBeTruthy();
  });

  it("preserves answers when going back", () => {
    renderQuiz();
    choose(/study at a german university/i);
    next();
    choose(/bachelor's degree/i);
    choose(/5\.0 scale/i);
    fireEvent.change(screen.getByLabelText(/your cgpa or average/i), { target: { value: "3.9" } });
    fireEvent.change(screen.getByLabelText(/programme or course name/i), { target: { value: "B.Sc CS" } });
    next();
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect((screen.getByLabelText(/your cgpa or average/i) as HTMLInputElement).value).toBe("3.9");
    expect((screen.getByLabelText(/5\.0 scale/i) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect((screen.getByLabelText(/study at a german university/i) as HTMLInputElement).checked).toBe(true);
  });

  it("does not store anything on a first visit", () => {
    renderQuiz();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    choose(/study at a german university/i); // a goal alone is not meaningful progress
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("saves meaningful progress without personal data, and can clear it", () => {
    renderQuiz();
    choose(/study at a german university/i);
    next();
    choose(/master's degree/i);
    const raw = localStorage.getItem(STORAGE_KEY)!;
    expect(raw).toBeTruthy();
    expect(raw).not.toMatch(/email/i);
    fireEvent.click(screen.getByRole("button", { name: /clear my answers/i }));
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(screen.getByRole("heading", { name: /what would you like to do in germany/i })).toBeTruthy();
  });

  it("delivers a result without any account, and without promising an outcome", () => {
    renderQuiz();
    choose(/work as a skilled professional/i);
    next();
    choose(/university degree/i);
    choose(/^recognised/i);
    next();
    choose(/2 to 5 years/i);
    choose(/a1-a2/i);
    next();
    choose(/i can show the required amount/i);
    next();
    expect(screen.getByRole("heading", { name: /opportunity card/i })).toBeTruthy();
    expect(screen.getAllByText(/not a decision/i).length).toBeGreaterThan(0);
    const cta = screen.getByRole("link", { name: /opportunity card points check/i });
    expect(cta.getAttribute("href")).toBe("/opportunity-card");
    expect(screen.getByRole("link", { name: /request a quote/i }).getAttribute("href")).toBe("/contact?topic=quote");
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("honours a pathway preset", () => {
    renderQuiz({ presetGoal: "study" });
    expect(screen.getByRole("heading", { name: /your academic background/i })).toBeTruthy();
  });
});

