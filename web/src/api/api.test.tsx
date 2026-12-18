import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { errorEnvelope, invitationInput, ownerInvitation } from "../test/fixtures";
import { ApiError, NetworkError, api, isAbortError } from "./client";
import { createQueryClient, useCreateInvitation, useInvitations } from "./query";

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("typed API adapter", () => {
  it("unwraps successful responses into generated data types", async () => {
    const invitation = ownerInvitation();
    server.use(
      http.get("/api/owner/invitations", () => HttpResponse.json({ invitations: [invitation] })),
    );
    const result = await api.listInvitations();
    expect(result.invitations).toEqual([invitation]);
  });

  it("throws ApiError with status and generated error payload", async () => {
    const envelope = errorEnvelope("validation_failed", "Request validation failed", [
      { path: "/name", code: "required" },
    ]);
    server.use(
      http.post("/api/owner/invitations", () => HttpResponse.json(envelope, { status: 422 })),
    );
    let caught: unknown;
    try {
      await api.createInvitation(invitationInput());
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(ApiError);
    const apiError = caught as ApiError;
    expect(apiError.status).toBe(422);
    expect(apiError.payload).toEqual(envelope);
    expect(apiError.message).toBe("Request validation failed");
  });

  it("keeps network and abort failures distinguishable", async () => {
    server.use(http.get("/api/owner/invitations", () => HttpResponse.error()));
    await expect(api.listInvitations()).rejects.toBeInstanceOf(NetworkError);

    server.use(
      http.get("/api/owner/invitations", async () => {
        await new Promise((resolve) => setTimeout(resolve, 100));
        return HttpResponse.json({ invitations: [] });
      }),
    );
    const controller = new AbortController();
    const request = api.listInvitations({ signal: controller.signal });
    controller.abort();
    let caught: unknown;
    try {
      await request;
    } catch (error) {
      caught = error;
    }
    expect(isAbortError(caught)).toBe(true);
    expect(caught).not.toBeInstanceOf(ApiError);
    expect(caught).not.toBeInstanceOf(NetworkError);
  });
});

function ListProbe() {
  const query = useInvitations();
  if (query.isPending) {
    return <p>loading-list</p>;
  }
  if (query.isError) {
    return (
      <p>
        error:
        {query.error instanceof ApiError ? query.error.status : query.error.name}
      </p>
    );
  }
  return <p>list:{query.data.invitations.length}</p>;
}

function renderWithClient(client: ReturnType<typeof createQueryClient>, ui: ReactNode) {
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("GET retry policy", () => {
  it("retries once for a network error", async () => {
    let requests = 0;
    server.use(
      http.get("/api/owner/invitations", () => {
        requests += 1;
        if (requests === 1) {
          return HttpResponse.error();
        }
        return HttpResponse.json({ invitations: [] });
      }),
    );
    const client = createQueryClient({ retryDelay: 0 });
    renderWithClient(client, <ListProbe />);
    expect(await screen.findByText("list:0")).toBeDefined();
    expect(requests).toBe(2);
  });

  it("retries once for a 5xx response", async () => {
    let requests = 0;
    server.use(
      http.get("/api/owner/invitations", () => {
        requests += 1;
        if (requests === 1) {
          return HttpResponse.json(errorEnvelope("internal_error", "Internal server error"), {
            status: 500,
          });
        }
        return HttpResponse.json({ invitations: [] });
      }),
    );
    const client = createQueryClient({ retryDelay: 0 });
    renderWithClient(client, <ListProbe />);
    expect(await screen.findByText("list:0")).toBeDefined();
    expect(requests).toBe(2);
  });

  it("does not retry a 4xx response", async () => {
    let requests = 0;
    server.use(
      http.get("/api/owner/invitations", () => {
        requests += 1;
        return HttpResponse.json(errorEnvelope("not_found", "Not found"), { status: 404 });
      }),
    );
    const client = createQueryClient({ retryDelay: 0 });
    renderWithClient(client, <ListProbe />);
    expect(await screen.findByText("error:404")).toBeDefined();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(requests).toBe(1);
  });

  it("does not retry an aborted request", async () => {
    let requests = 0;
    let release = () => {};
    server.use(
      http.get("/api/owner/invitations", async () => {
        requests += 1;
        await new Promise<void>((resolve) => {
          release = resolve;
        });
        return HttpResponse.json({ invitations: [] });
      }),
    );
    const controller = new AbortController();
    function AbortProbe() {
      const query = useQuery({
        queryKey: ["abort-probe"],
        queryFn: () => api.listInvitations({ signal: controller.signal }),
      });
      if (query.isError) {
        return <p>{isAbortError(query.error) ? "error:abort" : "error:other"}</p>;
      }
      return <p>pending-abort</p>;
    }
    const client = createQueryClient({ retryDelay: 0 });
    renderWithClient(client, <AbortProbe />);
    await waitFor(() => expect(requests).toBe(1));
    controller.abort();
    release();
    expect(await screen.findByText("error:abort")).toBeDefined();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(requests).toBe(1);
  });

  it("never retries a mutation", async () => {
    let requests = 0;
    server.use(
      http.post("/api/owner/invitations", () => {
        requests += 1;
        return HttpResponse.json(errorEnvelope("internal_error", "Internal server error"), {
          status: 500,
        });
      }),
    );
    function MutationProbe() {
      const mutation = useCreateInvitation();
      return (
        <div>
          <button type="button" onClick={() => mutation.mutate(invitationInput())}>
            mutate
          </button>
          {mutation.isError ? <p>mutation-error</p> : null}
        </div>
      );
    }
    const client = createQueryClient({ retryDelay: 0 });
    renderWithClient(client, <MutationProbe />);
    await userEvent.setup().click(screen.getByRole("button", { name: "mutate" }));
    expect(await screen.findByText("mutation-error")).toBeDefined();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(requests).toBe(1);
  });
});
