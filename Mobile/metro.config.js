const http = require("node:http");
const https = require("node:https");
const { getDefaultConfig } = require("expo/metro-config");

const apiOrigin = (
  process.env.EXPO_PUBLIC_API_URL || "https://portugues-back.vercel.app"
)
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

const config = getDefaultConfig(__dirname);

config.server = {
  ...config.server,
  enhanceMiddleware: (metroMiddleware) => (req, res, next) => {
    const requestPath = (req.url || "").split("?")[0];
    if (
      !/^\/api(?:\/|$)/.test(requestPath) &&
      !/^\/assets\/[^/]+(?:\/|$)/.test(requestPath)
    ) {
      return metroMiddleware(req, res, next);
    }

    const target = new URL(req.url, apiOrigin);
    const transport = target.protocol === "https:" ? https : http;
    const headers = { ...req.headers, host: target.host };
    delete headers.origin;
    delete headers.referer;

    const upstream = transport.request(
      target,
      { method: req.method, headers },
      (response) => {
        res.writeHead(response.statusCode || 502, response.headers);
        response.pipe(res);
      },
    );

    upstream.on("error", (error) => {
      console.error("Não foi possível encaminhar a requisição à API:", error);
      if (!res.headersSent) {
        res.statusCode = 502;
        res.end("Não foi possível conectar à API.");
      } else {
        res.destroy(error);
      }
    });

    req.pipe(upstream);
  },
};

module.exports = config;
