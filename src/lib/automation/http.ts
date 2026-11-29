import https from "node:https";
import http from "node:http";

/**
 * Fetches text or binary buffers from official .nic.in / .gov.in portals,
 * handling legacy certificate chains gracefully while preserving redirect following.
 */
export function fetchBuffer(
  targetUrl: string,
  options?: { timeoutMs?: number; maxBytes?: number; redirectsLeft?: number }
): Promise<{ status: number; contentType: string; finalUrl: string; buffer: Buffer }> {
  const timeoutMs = options?.timeoutMs ?? 12000;
  const maxBytes = options?.maxBytes ?? 20 * 1024 * 1024;
  const redirectsLeft = options?.redirectsLeft ?? 4;

  return new Promise((resolve, reject) => {
    let parsed: URL;
    try {
      parsed = new URL(targetUrl);
    } catch {
      reject(new Error(`Invalid URL: ${targetUrl}`));
      return;
    }

    const isHttps = parsed.protocol === "https:";
    const mod = isHttps ? https : http;

    const req = mod.request(
      parsed,
      {
        method: "GET",
        timeout: timeoutMs,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          Accept: "text/html,application/pdf,application/xhtml+xml,*/*;q=0.8",
          Referer: `${parsed.protocol}//${parsed.host}/`,
        },
        ...(isHttps ? { rejectUnauthorized: false } : {}),
      },
      (res) => {
        const status = res.statusCode || 0;
        const loc = res.headers.location;
        if (status >= 300 && status < 400 && loc && redirectsLeft > 0) {
          res.resume();
          const nextUrl = new URL(loc, parsed).toString();
          fetchBuffer(nextUrl, {
            timeoutMs,
            maxBytes,
            redirectsLeft: redirectsLeft - 1,
          })
            .then(resolve)
            .catch(reject);
          return;
        }

        const chunks: Buffer[] = [];
        let total = 0;

        res.on("data", (chunk: Buffer) => {
          total += chunk.length;
          if (total > maxBytes) {
            req.destroy(new Error(`Response exceeded ${maxBytes} bytes`));
            return;
          }
          chunks.push(chunk);
        });

        res.on("end", () => {
          resolve({
            status,
            contentType: String(res.headers["content-type"] || "application/octet-stream"),
            finalUrl: parsed.toString(),
            buffer: Buffer.concat(chunks),
          });
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error(`Timeout after ${timeoutMs}ms fetching ${targetUrl}`));
    });
    req.on("error", reject);
    req.end();
  });
}

export async function fetchHtmlText(targetUrl: string): Promise<string> {
  const { status, buffer } = await fetchBuffer(targetUrl, {
    timeoutMs: 12000,
    maxBytes: 6 * 1024 * 1024,
  });
  if (status >= 400) {
    throw new Error(`HTTP ${status} from ${targetUrl}`);
  }
  return buffer.toString("utf8");
}
