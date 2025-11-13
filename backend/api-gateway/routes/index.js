// backend/api-gateway/routes/index.js
const express = require("express");
const proxy = require("express-http-proxy");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// Public routes (no auth required)
router.use(
  "/auth",
  proxy("http://localhost:3002", {
    proxyReqPathResolver: (req) => req.originalUrl.replace("/api/auth", ""),
  })
);

// Helper function for protected proxy
const protectedProxy = (targetPort) =>
  proxy(`http://localhost:${targetPort}`, {
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      // Forward JWT token
      if (srcReq.headers.authorization) {
        proxyReqOpts.headers["Authorization"] = srcReq.headers.authorization;
      }
      return proxyReqOpts;
    },
    proxyReqPathResolver: (req) => {
      // Remove /api prefix for internal services
      return req.originalUrl.replace("/api", "");
    },
  });

// Protected routes - Patient Service (port 3003)
router.use("/patients", authMiddleware, protectedProxy(3003));
router.post("/simrs/pull", authMiddleware, protectedProxy(3003));

// Protected routes - Document Service (port 3004)
router.use("/documents", authMiddleware, protectedProxy(3004));

// Protected routes - Coding Service (port 3006)
router.use("/coding-cases", authMiddleware, protectedProxy(3006));
router.use("/recommendations", authMiddleware, protectedProxy(3006));

// Protected routes - Report Service (port 3007)
router.use("/reports", authMiddleware, protectedProxy(3007));

module.exports = router;
