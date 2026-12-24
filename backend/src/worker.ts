import { handleAsNodeRequest } from "cloudflare:node";
import app from "./app";
import { maintainLoanRecords } from "./lib/loan-lifecycle";
import { cloudflareRateLimit } from "./middleware/rate-limit";

const serverPort = 3000;
app.listen(serverPort);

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

    return handleAsNodeRequest(serverPort, request, env, ctx);
  },
  async scheduled(controller: ScheduledController) {
    try {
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