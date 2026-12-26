import { WebSocket, WebSocketServer } from "ws";

const liveEventTypes = new Set([
  "checkin-updated",
  "guest-updated",
  "rsvp-updated",
]);

function configuredOrigins() {
  return (process.env.FRONTEND_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function createLiveUpdateHub() {
  const clientsByProject = new Map();
  const webSocketServer = new WebSocketServer({
    noServer: true,
    maxPayload: 4096,
  });
  webSocketServer.on("error", (error) => {
    console.error("Live update server error:", error);
  });
  let server;
  let upgradeHandler;

  function publish(projectId, type) {
    if (!liveEventTypes.has(type)) {
      throw new Error(`Unsupported live update event: ${type}`);
    }

    const clients = clientsByProject.get(projectId);
    if (!clients) return;
    const message = JSON.stringify({ type });
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message, (error) => {
          if (error) {
            console.error("Live update delivery failed:", error.message);
            client.terminate();
          }
        });
      }
    }
  }

  function attach(httpServer, authorizeProject) {
    if (server) {
      throw new Error("Live updates are already attached to a server");
    }
    server = httpServer;
    const allowedOrigins = new Set(configuredOrigins());

    upgradeHandler = function onUpgrade(request, socket, head) {
      const match = /^\/api\/v1\/projects\/([^/]+)\/live$/.exec(
        new URL(request.url, "http://localhost").pathname,
      );
      if (!match) {
        socket.write("HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n");
        socket.destroy();
        return;
      }
      if (
        !request.headers.origin ||
        !allowedOrigins.has(request.headers.origin)
      ) {
        socket.write("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
        socket.destroy();
        return;
      }

      webSocketServer.handleUpgrade(request, socket, head, (client) => {
        webSocketServer.emit("connection", client, request, match[1]);
      });
    };

    webSocketServer.on("connection", (client, _request, projectId) => {
      let authenticated = false;
      let authenticating = false;
      const authenticationTimeout = setTimeout(() => {
        client.close(4401, "Authentication required");
      }, 5000);

      client.on("message", async (rawMessage) => {
        if (authenticated || authenticating) {
          client.close(4400, "Unexpected message");
          return;
        }

        let message;
        try {
          message = JSON.parse(rawMessage.toString());
        } catch {
          client.close(4400, "Invalid authentication message");
          return;
        }
        if (
          message?.type !== "authenticate" ||
          typeof message.token !== "string" ||
          message.token.length > 4096
        ) {
          client.close(4401, "Authentication required");
          return;
        }

        authenticating = true;
        try {
          if (!(await authorizeProject(projectId, message.token))) {
            client.close(4403, "Project access denied");
            return;
          }
        } catch (error) {
          console.error("Live update authorization failed:", error);
          client.close(1011, "Authorization failed");
          return;
        }

        if (client.readyState !== WebSocket.OPEN) return;
        authenticated = true;
        clearTimeout(authenticationTimeout);
        const clients = clientsByProject.get(projectId) ?? new Set();
        clients.add(client);
        clientsByProject.set(projectId, clients);
        client.send(JSON.stringify({ type: "authenticated" }));
      });

      client.on("close", () => {
        clearTimeout(authenticationTimeout);
        const clients = clientsByProject.get(projectId);
        clients?.delete(client);
        if (clients?.size === 0) clientsByProject.delete(projectId);
      });
      client.on("error", (error) => {
        console.error("Live update connection error:", error.message);
      });
    });

    server.on("upgrade", upgradeHandler);
  }

  function close(callback) {
    if (!server) {
      callback?.();
      return;
    }
    server.off("upgrade", upgradeHandler);
    for (const client of webSocketServer.clients) {
      client.close(1001, "Server shutting down");
    }
    webSocketServer.close(callback);
    server = undefined;
    upgradeHandler = undefined;
  }

  return { attach, publish, close };
}
