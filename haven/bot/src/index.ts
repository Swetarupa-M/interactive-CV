import "dotenv/config";
import express from "express";
import { CloudAdapter, ConfigurationServiceClientCredentialFactory, createBotFrameworkAuthenticationFromConfiguration } from "botbuilder";
import { HavenBot } from "./bot";
import { startScheduler } from "./scheduler";
import { createRemoteJWKSet } from "jose";
import { createSettingsRouter } from "./settingsApi";

const app = express();

const credentialsFactory = new ConfigurationServiceClientCredentialFactory({
  MicrosoftAppId: process.env.MICROSOFT_APP_ID ?? "",
  MicrosoftAppPassword: process.env.MICROSOFT_APP_PASSWORD ?? "",
  MicrosoftAppType: "MultiTenant",
});

const auth = createBotFrameworkAuthenticationFromConfiguration(null, credentialsFactory);
const adapter = new CloudAdapter(auth);

adapter.onTurnError = async (ctx, error) => {
  console.error("Bot turn error:", error);
  await ctx.sendActivity("Something went wrong on my end, not yours. Try again in a moment 🌿");
};

const bot = new HavenBot();

app.post("/api/messages", express.json(), async (req, res) => {
  await adapter.process(req, res, (ctx) => bot.run(ctx));
});

const { MICROSOFT_APP_ID: appId, MICROSOFT_TENANT_ID: tenantId, TAB_ORIGIN: tabOrigin } = process.env;
if (appId && tenantId && tabOrigin) {
  const getKey = createRemoteJWKSet(
    new URL(`https://login.microsoftonline.com/${tenantId}/discovery/v2.0/keys`)
  );
  app.use("/api/settings", createSettingsRouter({ appId, tenantId, tabOrigin, getKey }));
} else {
  console.warn("Settings screen is not connected: set MICROSOFT_TENANT_ID and TAB_ORIGIN");
}

app.get("/health", (_req, res) => res.json({ status: "ok", app: "haven-bot" }));

const PORT = parseInt(process.env.PORT ?? "3978", 10);
app.listen(PORT, () => {
  console.log(`Haven bot listening on port ${PORT}`);
  startScheduler(adapter);
});
