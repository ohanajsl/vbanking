import { handleAsNodeRequest } from "cloudflare:node";
import { cloudflareRateLimit } from "./middleware/rate-limit";

const serverPort = 3000;
let appReady: Promise<void> | undefined;

function startApp() {
  appReady ??= import("./app").then(({ default: app }) => {
    app.listen(serverPort);
  });
  return appReady;
}

export { RateLimiter } from "./durable-objects/rate-limit";

type WorkerRequest = Parameters<
  NonNullable<ExportedHandler<Cloudflare.Env>["fetch"]>
>[0];

export default {
  async fetch(request: WorkerRequest, env: Cloudflare.Env, ctx: ExecutionContext) {
    const rateLimitResponse = await cloudflareRateLimit(request, env);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    if (env.HYPERDRIVE) {
      process.env.DB = env.HYPERDRIVE.connectionString;
    }

    await startApp();
    return handleAsNodeRequest(serverPort, request, env, ctx);
  },
  async scheduled(controller: ScheduledController, env: Cloudflare.Env) {
    process.env.DB = env.HYPERDRIVE.connectionString;
    try {
      const { maintainLoanRecords } = await import("./lib/loan-lifecycle");
      const updatedCount = await maintainLoanRecords(
        undefined,
        new Date(controller.scheduledTime),
      );
      console.info(`Loan maintenance updated ${updatedCount} records.`);
    } catch (error) {
      console.error("Loan maintenance failed", error);
      throw error;
    }
  },
};