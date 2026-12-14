import { execFileSync } from "node:child_process";

// Only the short revision and public release text belong in the client bundle.
export function appRelease(env = process.env) {
  let sha = env.VERCEL_GIT_COMMIT_SHA;
  let message = env.VERCEL_GIT_COMMIT_MESSAGE;
  if (!sha || !message) {
    try {
      const log = execFileSync("git", ["log", "-1", "--format=%H%n%B"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      });
      const [head, ...body] = log.split("\n");
      sha ||= head;
      if (sha === head) message ||= body.join("\n");
    } catch {
      // An exported source tree may not have a Git checkout.
    }
  }
  const lines = (message || "").trim().split(/\r?\n/);
  const subject = lines[0].trim().slice(0, 140);
  const english = lines.find((line) => line.startsWith("Release-en: "))?.slice(12).trim();
  return {
    builtAt: new Date().toISOString(),
    version: sha && /^[a-f0-9]{7,64}$/i.test(sha) ? sha.slice(0, 7) : null,
    ja: subject,
    en: english?.slice(0, 140) || subject,
  };
}
