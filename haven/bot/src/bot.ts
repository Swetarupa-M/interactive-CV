import {
  TeamsActivityHandler,
  TurnContext,
  MessageFactory,
  CardFactory,
} from "botbuilder";
import {
  upsertUser,
  saveConversationReference,
  getUser,
  getOpenSession,
  startSession,
  closeSession,
  saveDoomPileItems,
  getNextPileItem,
  skipPileItem,
  completePileItem,
} from "./db/userStore";
import { buildMorningCheckInCard } from "./cards/morningCheckIn";
import { buildSessionStartCard } from "./cards/sessionStart";
import { buildSessionEndCard } from "./cards/sessionEnd";
import { buildStuckHelperCard, stuckReframes } from "./cards/stuckHelper";
import { buildDoomPileInputCard, buildPileItemCard } from "./cards/doomPile";
import { buildDebriefCard, debriefReplies } from "./cards/debrief";
import { quoteBlock, moodFromContext } from "./quotes";
import { sanitise } from "./middleware/languageFilter";
import { personaliseDebriefResponse, generateQuestName } from "./evolve/claudeClient";

export class HavenBot extends TeamsActivityHandler {
  constructor() {
    super();

    this.onMessage(async (ctx, next) => {
      await this.handleMessage(ctx);
      await next();
    });

    this.onMembersAdded(async (ctx, next) => {
      for (const member of ctx.activity.membersAdded ?? []) {
        if (member.id !== ctx.activity.recipient.id) {
          await this.onboardUser(ctx);
        }
      }
      await next();
    });
  }

  private async handleMessage(ctx: TurnContext): Promise<void> {
    const userId = ctx.activity.from.id;
    const displayName = ctx.activity.from.name ?? "friend";
    const text = (ctx.activity.text ?? "").trim().toLowerCase();

    upsertUser(userId, displayName);
    saveConversationReference(userId, TurnContext.getConversationReference(ctx.activity));

    // Teams delivers Action.Submit clicks as messages with a value, not as card invokes.
    const cardData = ctx.activity.value as Record<string, unknown> | undefined;
    if (typeof cardData?.action === "string") {
      await this.dispatchCardAction(ctx, userId, cardData.action, cardData);
      return;
    }

    if (text.startsWith("/start") || text === "start") {
      await this.handleStart(ctx, userId);
    } else if (text.startsWith("/done") || text === "done") {
      await this.handleDone(ctx, userId);
    } else if (text.startsWith("/stuck") || text === "stuck") {
      await ctx.sendActivity(MessageFactory.attachment(CardFactory.adaptiveCard(buildStuckHelperCard())));
    } else if (text.startsWith("/talk") || text === "talk") {
      await ctx.sendActivity(MessageFactory.attachment(CardFactory.adaptiveCard(buildDebriefCard())));
    } else if (text.startsWith("/pile") || text === "pile") {
      await ctx.sendActivity(MessageFactory.attachment(CardFactory.adaptiveCard(buildDoomPileInputCard())));
    } else if (text.startsWith("/feedback")) {
      await ctx.sendActivity(sanitise("Thanks for wanting to help Haven grow. What's one thing I could do better? (just type it)"));
    } else {
      await this.handleFreeText(ctx, userId, text);
    }
  }

  private async handleStart(ctx: TurnContext, userId: string): Promise<void> {
    const user = getUser(userId);
    const openSession = getOpenSession(userId);
    const currentTask = openSession?.task_label ?? null;
    const card = buildSessionStartCard(currentTask, user?.default_session_minutes ?? 25);
    await ctx.sendActivity(MessageFactory.attachment(CardFactory.adaptiveCard(card)));
  }

  private async handleDone(ctx: TurnContext, userId: string): Promise<void> {
    const session = getOpenSession(userId);
    if (!session) {
      await ctx.sendActivity(sanitise("No open session found — but that's okay. Type /start whenever you're ready."));
      return;
    }
    const card = buildSessionEndCard(session.task_label, session.reward_planned);
    await ctx.sendActivity(MessageFactory.attachment(CardFactory.adaptiveCard(card)));
  }

  private async handleFreeText(ctx: TurnContext, userId: string, text: string): Promise<void> {
    const greetings = ["hi", "hello", "hey", "hiya"];
    if (greetings.some((g) => text.startsWith(g))) {
      const day = new Date().toLocaleDateString("en-GB", { weekday: "long" });
      const card = buildMorningCheckInCard(ctx.activity.from.name ?? "there", day);
      await ctx.sendActivity(MessageFactory.attachment(CardFactory.adaptiveCard(card)));
    } else {
      await ctx.sendActivity(
        sanitise(
          "I'm here 🌿 Type /start to begin a session, /done to close one, /stuck if you need help, /talk if a plan slipped, or /pile to work through a backlog."
        )
      );
    }
  }

  async onAdaptiveCardInvoke(ctx: TurnContext): Promise<{ statusCode: number; type: string; value: Record<string, unknown> }> {
    const userId = ctx.activity.from.id;
    const data = ctx.activity.value as Record<string, unknown>;
    const action = data?.action as string;

    try {
      await this.dispatchCardAction(ctx, userId, action, data);
    } catch (err) {
      console.error("Card action error:", err);
    }

    return { statusCode: 200, type: "application/vnd.microsoft.activity.message", value: {} };
  }

  private async dispatchCardAction(
    ctx: TurnContext,
    userId: string,
    action: string,
    data: Record<string, unknown>
  ): Promise<void> {
    switch (action) {
      case "submitMorningTask":
      case "quickTask": {
        const task = (data.task ?? data.userTask ?? "something") as string;
        await ctx.sendActivity(sanitise(`Got it — '${task}' is your one thing today. Even an incipient plan, one that's only just forming, is a plan. Ready when you are.\n\nType /start whenever you'd like to begin. 🌿`));
        break;
      }

      case "startSession": {
        const task = (data.sessionTask ?? data.task ?? "your task") as string;
        const minutes = (data.minutes ?? 0) as number;
        const user = getUser(userId);

        let questText = "";
        if (user && (user as unknown as Record<string, unknown>).quest_mode) {
          try {
            const questName = await generateQuestName(task);
            questText = `\n\n🗺️ **Quest: "${questName}"**`;
          } catch {
            // quest generation is non-critical
          }
        }

        const sessionId = startSession(userId, task);
        const durationText = minutes > 0 ? ` for ${minutes} minutes` : "";
        await ctx.sendActivity(
          sanitise(`Session started${durationText}. I'll be here, quiet and demure.${questText}\n\nJust begin whenever you open that task — no pressure. Type /done when you're ready to close.`)
        );
        void sessionId;
        break;
      }

      case "sessionFeel": {
        const feel = data.value as string;
        const session = getOpenSession(userId);
        const carryForward = data.carryForward as string | undefined;

        if (session) {
          closeSession(session.id, feel, carryForward);
        }

        const mood = moodFromContext({ feelResponse: feel });
        const feelResponses: Record<string, string> = {
          good: "That's wonderful. You handled that adroitly. 🎉",
          okay: "Okay is more than enough. Even if your mind flitted about, you showed up.",
          hard: "Hard days count too. Whatever you managed — even just opening the file — that's something. Some progress is imperceptible while you're in it.",
          unknown: "That's a valid answer. Some days are inscrutable, even to the person living them. You were there.",
        };

        const response = feelResponses[feel] ?? feelResponses.unknown;
        await ctx.sendActivity(sanitise(response) + quoteBlock(userId, mood));
        break;
      }

      case "stuckReason": {
        const reason = data.reason as keyof typeof stuckReframes;
        const reframe = stuckReframes[reason] ?? stuckReframes["no-start"];

        let message = reframe;
        try {
          const user = getUser(userId);
          const personalised = await personaliseDebriefResponse(
            {
              ndPreset: user?.nd_preset ?? null,
              recentFeelResponses: [],
              displayName: ctx.activity.from.name ?? "there",
            },
            reason
          );
          message = personalised;
        } catch {
          // fall back to static reframe
        }

        const mood = reason === "brain-fog" ? "neurodivergent-affirming" : moodFromContext({ isStuck: true });
        await ctx.sendActivity(
          sanitise(`${message}\n\nType /start when you're ready to try a small piece, or /pile to break it all down.`) +
            quoteBlock(userId, mood)
        );
        break;
      }

      case "debriefReason": {
        const reply = debriefReplies[data.reason as string];
        if (!reply) break;
        await ctx.sendActivity(
          sanitise(`${reply.empathy}\n\n${reply.planning}`) +
            quoteBlock(userId, reply.mood) +
            "\n\nType /start for one small piece, or leave it for today. Both are fine."
        );
        break;
      }

      case "submitPile": {
        const raw = (data.pileItems ?? "") as string;
        const items = raw.split(/[,\n]+/).map((s) => s.trim()).filter(Boolean);
        if (items.length === 0) {
          await ctx.sendActivity("Nothing in the pile? That's okay too.");
          break;
        }
        saveDoomPileItems(userId, items);
        const first = getNextPileItem(userId);
        if (first) {
          const card = buildPileItemCard(first.label, first.id, items.length);
          await ctx.sendActivity(MessageFactory.attachment(CardFactory.adaptiveCard(card)));
        }
        break;
      }

      case "pileItemDone": {
        const itemId = data.itemId as number;
        completePileItem(itemId);
        const next = getNextPileItem(userId);
        if (next) {
          await ctx.sendActivity("Done! 🎉 Next one:");
          const card = buildPileItemCard(next.label, next.id, 1);
          await ctx.sendActivity(MessageFactory.attachment(CardFactory.adaptiveCard(card)));
        } else {
          await ctx.sendActivity(sanitise("Pile cleared. You've earned some craic: good company, good chat, a bit of fun. 🌿") + quoteBlock(userId, "small-wins"));
        }
        break;
      }

      case "pileItemSkip": {
        const itemId = data.itemId as number;
        skipPileItem(itemId);
        const next = getNextPileItem(userId);
        if (next) {
          await ctx.sendActivity("Skipped, and I'm entirely unperturbed. Here's the next one:");
          const card = buildPileItemCard(next.label, next.id, 1);
          await ctx.sendActivity(MessageFactory.attachment(CardFactory.adaptiveCard(card)));
        } else {
          await ctx.sendActivity(sanitise("That's all the pile for now. They'll be here when you're ready."));
        }
        break;
      }

      case "pileItemScary": {
        await ctx.sendActivity(
          sanitise("Scary ones tend to lurk in the pile's shadowy recesses. Want to bring just this one into the light and break it into 3 tiny steps? Type /stuck and I'll help.")
        );
        break;
      }

      default:
        break;
    }
  }

  private async onboardUser(ctx: TurnContext): Promise<void> {
    const name = ctx.activity.from.name ?? "there";
    await ctx.sendActivity(
      sanitise(
        `Hey ${name} 🌿 I'm Haven — a gentle focus companion.\n\nI'm here when you need a soft nudge, not a hard deadline. Here's what I can do:\n\n` +
          `• **/start** — begin a focus session\n` +
          `• **/done** — close a session when you're ready\n` +
          `• **/stuck** — get unstuck gently\n` +
          `• **/talk** — talk through a plan that slipped, and plan kinder next time\n` +
          `• **/pile** — work through a backlog one thing at a time\n\n` +
          `I'll also check in with you in the morning — just a quiet "what's your one thing today?"\n\n` +
          `No streaks. No grades. Just you, showing up.`
      )
    );
  }
}
