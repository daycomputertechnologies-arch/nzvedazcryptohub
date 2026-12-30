import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET, POST } from "./route";

describe("/api/auth/signout", () => {
  it.each(["GET", "POST"] as const)("redirects home on %s", async (method) => {
    const request = new NextRequest("http://localhost/api/auth/signout", { method });
    const response = await (method === "GET" ? GET(request) : POST(request));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost/");
  });
});
