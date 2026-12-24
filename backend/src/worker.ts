import { httpServerHandler } from "cloudflare:node";
import app from "./app";
import { maintainLoanRecords } from "./lib/loan-lifecycle";
import { cloudflareRateLimit } from "./middleware/rate-limit";

app.listen(3000);

export { RateLimiter } from "./durable-objects/rate-limit";

const nodeHandler = httpServerHandler({ port: 3000 });
const nodeFetch = nodeHandler.fetch;
type WorkerRequest = Parameters<NonNullable<typeof nodeHandler.fetch>>[0];
if (!nodeFetch) {
  throw new Error("Cloudflare Node.js HTTP handler does not expose fetch");
}

export default {
  async fetch(request: WorkerRequest, env: Cloudflare.Env, ctx: ExecutionContext) {
    const rateLimitResponse = await cloudflareRateLimit(request, env);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    return nodeFetch(request, env, ctx);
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