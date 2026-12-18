import { describe, expect, it } from "vitest";
import { initialInvitationFormState, invitationFormReducer, toCreateInvitationInput } from "./form";

describe("invitation form reducer", () => {
  it("clears conditional fields when their format is disabled", () => {
    let state = initialInvitationFormState;
    state = invitationFormReducer(state, { type: "setDefaultOfflineLocation", value: "Офис" });
    state = invitationFormReducer(state, { type: "setOnline", checked: true });
    state = invitationFormReducer(state, { type: "setOwnerPhone", value: "+79991234567" });

    state = invitationFormReducer(state, { type: "setOffline", checked: false });
    expect(state.defaultOfflineLocation).toBe("");
    expect(state.ownerPhone).toBe("+79991234567");

    state = invitationFormReducer(state, { type: "setOnline", checked: false });
    expect(state.ownerPhone).toBe("");

    state = invitationFormReducer(state, { type: "setOffline", checked: true });
    expect(state.defaultOfflineLocation).toBe("");
  });

  it("adds, edits, and removes duration rows", () => {
    let state = invitationFormReducer(initialInvitationFormState, { type: "addDuration" });
    state = invitationFormReducer(state, { type: "setDuration", index: 1, value: "60" });
    state = invitationFormReducer(state, { type: "addDuration" });
    state = invitationFormReducer(state, { type: "setDuration", index: 2, value: "90" });
    state = invitationFormReducer(state, { type: "removeDuration", index: 0 });
    expect(state.durations).toEqual(["60", "90"]);
  });

  it("builds canonical input and omits blank optionals", () => {
    const state = {
      ...initialInvitationFormState,
      name: "Встреча",
      description: "  ",
      durations: [" 60 ", "", "-5", "22.5"],
      offline: true,
      online: true,
      defaultOfflineLocation: "  ",
      ownerPhone: " ",
    };
    expect(toCreateInvitationInput(state)).toEqual({
      name: "Встреча",
      durationsMinutes: [60, 0, -5, 0],
      formats: ["offline", "online"],
    });
  });

  it("keeps only the selected formats and their values", () => {
    const state = {
      ...initialInvitationFormState,
      offline: false,
      online: true,
      defaultOfflineLocation: "Офис",
      ownerPhone: "+79991234567",
    };
    expect(toCreateInvitationInput(state)).toEqual({
      name: "",
      durationsMinutes: [30],
      formats: ["online"],
      ownerPhone: "+79991234567",
    });
  });
});
