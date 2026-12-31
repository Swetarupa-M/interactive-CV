import cron from "node-cron";
import { CloudAdapter } from "botbuilder";
import { getAllConversationReferences } from "./db/userStore";
import { buildMorningCheckInCard } from "./cards/morningCheckIn";
import { CardFactory, MessageFactory } from "botbuilder";

export function localTime(date: Date, timeZone: string): string {
  return date.toLocaleTimeString("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}

export function startScheduler(adapter: CloudAdapter): void {
  // Run every minute and check if any user's check-in time matches now
  cron.schedule("* * * * *", async () => {
    const now = new Date();
    const users = getAllConversationReferences();

    for (const user of users) {
      if (user.checkInTime === localTime(now, user.timezone)) {
        try {
          await adapter.continueConversationAsync(
            process.env.MICROSOFT_APP_ID ?? "",
            user.ref,
            async (ctx) => {
              const day = now.toLocaleDateString("en-GB", { weekday: "long", timeZone: user.timezone });
              const name = (user.ref.user?.name as string) ?? "there";
              const card = buildMorningCheckInCard(name, day, user.plainWords);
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
