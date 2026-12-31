// Uploaded files are served by the API, including files in private cloud storage.
// Older records may contain the localhost address used during development.
export function resolvePortfolioImage(src: string): { src: string; direct: boolean } {
  const api = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api").replace(/\/$/, "");
  const apiOrigin = new URL(api).origin;
  try {
    const url = new URL(src, apiOrigin);
    const isUpload = /^\/(api\/uploads\/files|uploads)\//.test(url.pathname);
    if (!isUpload) return { src, direct: false };
    return {
      src: apiOrigin + url.pathname + url.search,
      direct: true,
    };
  } catch {
    return { src, direct: false };
  }
}
