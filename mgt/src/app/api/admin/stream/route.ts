import { currentAdmin } from "@/lib/admin";
import { subscribeDashboard } from "@/lib/dashboard-stream";

export async function GET(request: Request) {
  if (!await currentAdmin()) {
    return new Response(null, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  const encoder = new TextEncoder();
  let cleanup: () => void;
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      function write(frame: string) {
        controller.enqueue(encoder.encode(frame + "\n\n"));
      }
      write("retry: 2000");
      const unsubscribe = subscribeDashboard(update => write("data: " + update));
      const heartbeat = setInterval(() => write(": keep-alive"), 15_000);
      // EventSource reconnects after EOF, checking the session and admin role again.
      const expiry = setTimeout(finish, 240_000);
      cleanup = () => {
        unsubscribe();
        clearInterval(heartbeat);
        clearTimeout(expiry);
        request.signal.removeEventListener("abort", finish);
      };
      function finish() {
        cleanup();
        controller.close();
      }
      if (request.signal.aborted) finish();
      else request.signal.addEventListener("abort", finish, { once: true });
    },
    cancel() { cleanup(); },
  });
  return new Response(body, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "private, no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
