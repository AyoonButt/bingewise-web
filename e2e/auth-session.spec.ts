import { test, expect } from "@playwright/test";

test("logout expires both auth cookies and the onboarding cookie", async ({
  request,
}) => {
  const response = await request.post("/api/auth/logout", {
    headers: {
      Cookie: "accessToken=access; bw_needs_setup=1",
    },
  });

  expect(response.ok()).toBe(true);
  const setCookies = (await response.headersArray())
    .filter((header) => header.name.toLowerCase() === "set-cookie")
    .map((header) => header.value);

  for (const cookieName of ["accessToken", "refreshToken", "bw_needs_setup"]) {
    const cookie = setCookies.find((value) => value.startsWith(`${cookieName}=`));
    expect(cookie).toBeDefined();
    expect(cookie).toMatch(/Max-Age=0/i);
  }
});
