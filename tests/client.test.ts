import { beforeEach, describe, expect, it, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { SupabasePostClient } from "../src/client.js";
import { ConfigError } from "../src/output.js";

vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn().mockReturnValue({}),
}));

describe("SupabasePostClient.fromEnv", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-key";
  });

  it("throws ConfigError when SUPABASE_URL is missing", () => {
    delete process.env.SUPABASE_URL;
    expect(() => SupabasePostClient.fromEnv()).toThrow(ConfigError);
  });

  it("throws ConfigError when SUPABASE_SERVICE_ROLE_KEY is missing", () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    expect(() => SupabasePostClient.fromEnv()).toThrow(ConfigError);
  });

  it("creates a client when env vars are present", () => {
    const instance = SupabasePostClient.fromEnv();
    expect(instance).toBeInstanceOf(SupabasePostClient);
    expect(createClient).toHaveBeenCalledWith("https://example.supabase.co", "test-service-key");
  });
});