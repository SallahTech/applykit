import { describe, expect, it } from "vitest";
import { assertPublicUrl, isPrivateAddress } from "@/lib/safe-fetch";

describe("isPrivateAddress", () => {
  it.each([
    "127.0.0.1",
    "10.1.2.3",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.1.10",
    "169.254.169.254",
    "100.64.0.1",
    "0.0.0.0",
    "::1",
    "fd00::1",
    "fe80::1",
    "::ffff:127.0.0.1",
    "not-an-ip",
  ])("blocks %s", (ip) => {
    expect(isPrivateAddress(ip)).toBe(true);
  });

  it.each(["8.8.8.8", "172.32.0.1", "1.1.1.1", "2606:4700:4700::1111"])("allows %s", (ip) => {
    expect(isPrivateAddress(ip)).toBe(false);
  });
});

describe("assertPublicUrl", () => {
  it.each([
    ["ftp://example.com/file", "Only http and https links are supported"],
    ["http://127.0.0.1/admin", "That link points to a private address"],
    ["http://[::1]/", "That link points to a private address"],
    ["http://169.254.169.254/latest/meta-data", "That link points to a private address"],
    ["https://example.com:8443/", "That link uses an unsupported port"],
    ["https://user:pass@example.com/", "Links with credentials aren't supported"],
    ["not a url", "Invalid URL format"],
  ])("rejects %s", async (url, message) => {
    await expect(assertPublicUrl(url)).rejects.toThrow(message);
  });

  it("accepts a public IP literal without a DNS lookup", async () => {
    await expect(assertPublicUrl("https://1.1.1.1/")).resolves.toBeInstanceOf(URL);
  });
});
