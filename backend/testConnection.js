const sequelize = require("./config/db");
(async () => {
  try { await sequelize.authenticate(); console.log("PostgreSQL connected successfully"); }
  catch (e) { process.exitCode = 1; console.error("Connection failed:", e.message); }
  finally { await sequelize.close(); }
})();

