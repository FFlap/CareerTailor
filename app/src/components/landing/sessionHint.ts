/**
 * Clerk keeps `__client_uat` (and suffixed copies) above 0 while this browser
 * holds a session, and sets it to 0 on sign-out. It can outlive an expired
 * session, so it only says "wait for Clerk", never "signed in".
 */
export function hasSessionHint(cookies: Iterable<readonly [string, string | undefined]>) {
  for (const [name, value] of cookies) {
    if (/^__client_uat(_|$)/.test(name) && Number(value) > 0) return true;
  }
  return false;
}

export function parseCookieHeader(header: string) {
  return header.split(";").map((pair) => {
    const split = pair.indexOf("=");
    return split === -1
      ? ([pair.trim(), undefined] as const)
      : ([pair.slice(0, split).trim(), pair.slice(split + 1).trim()] as const);
  });
}
