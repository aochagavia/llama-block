/**
 * Test Data. Add URLs here to simulate blocking of particular URLs
 */
let blockedUrls = new Set([
    "https://example.com",
    "https://8e9f.github.io/amber_eye/"
]);

export async function isLlamaBlocked(url: string) {
    return blockedUrls.has(url);
}
