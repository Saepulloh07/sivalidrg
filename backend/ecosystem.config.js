module.exports = {
  apps: [
    {
      name: "api-gateway",
      script: "api-gateway/server.js",
      watch: false,
    },
    {
      name: "auth-service",
      script: "services/auth-service/server.js",
      watch: false,
    },
    {
      name: "patient-service",
      script: "services/patient-service/server.js",
      watch: false,
    },
    {
      name: "document-service",
      script: "services/document-service/server.js",
      watch: false,
    },
    {
      name: "coding-service",
      script: "services/coding-service/server.js",
      watch: false,
    },
    {
      name: "report-service",
      script: "services/report-service/server.js",
      watch: false,
    },
  ],
};
