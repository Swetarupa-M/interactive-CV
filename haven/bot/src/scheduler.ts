import cron from "node-cron";
import { CloudAdapter } from "botbuilder";
import { getAllConversationReferences } from "./db/userStore";
import { buildMorningCheckInCard } from "./cards/morningCheckIn";
import { CardFactory, MessageFactory } from "botbuilder";

export function startScheduler(adapter: CloudAdapter): void {
  // Run every minute and check if any user's check-in time matches now
  cron.schedule("* * * * *", async () => {
    const now = new Date();
    const currentHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    const users = getAllConversationReferences();

    for (const user of users) {
      if (user.checkInTime === currentHHMM) {
        try {
          await adapter.continueConversationAsync(
            process.env.MICROSOFT_APP_ID ?? "",
            user.ref,
            async (ctx) => {
              const day = now.toLocaleDateString("en-GB", { weekday: "long" });
              const name = (user.ref.user?.name as string) ?? "there";
              const card = buildMorningCheckInCard(name, day);
              await ctx.sendActivity(
                MessageFactory.attachment(CardFactory.adaptiveCard(card))
              );
            }
          );
        } catch (err) {
          console.error(`Proactive message failed for ${user.userId}:`, err);
        }
      }
    }
  });

  console.log("Haven scheduler started — checking check-in times every minute");
}
