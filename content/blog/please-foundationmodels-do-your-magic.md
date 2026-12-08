---
title: "Please Foundation Models, Do Your Magic"
description: "A practical guide to Apple's on-device Foundation Models framework: from your first LanguageModelSession to steering emotional tone and building a graceful fallback, grounded in shipping Presently."
date: "April 27, 2026"
readTime: "6 min read"
tags: ["engineering"]
project: "presently"
---

Apple's on-device AI story just became something worth paying attention to. Foundation Models isn't another cloud wrapper: it runs locally, respects privacy by default, and exposes a Swift API that feels like it belongs in UIKit. This is what it looks like to actually build with it.

---

**TL;DR**, if you're short on time:
- Foundation Models runs on-device via Apple Silicon, with Private Cloud Compute as a fallback for heavier tasks
- `LanguageModelSession` is your main interface: stateful, context-aware, async
- Swapping the `instructions` string per use case is the real lever — it's how one session type ends up writing a sweet reminder, a neutral one, and a sarcastic one
- Never trust the output blind: validate it against what you actually asked for, and keep a local fallback for when the model is unavailable or the response doesn't land

---

## What Foundation Models actually are

Foundation Models are large-scale AI systems trained on broad datasets to understand and generate language. Apple's implementation works through two layers: most inference happens on-device, leveraging the Neural Engine; for tasks that exceed on-device capacity, it escalates to Private Cloud Compute (Apple's server-side infrastructure that extends the privacy guarantees of your device to the cloud).

Three things make this interesting from a developer's perspective:

1. **Privacy by default.** Your users' prompts don't leave their device for common tasks. No API keys, no data retention policy to explain in your privacy nutrition label.
2. **A high-level Swift API.** You're not writing tensor ops or managing tokenizers. The framework handles session state, context windows, and safety filtering.
3. **System integration.** The same model backing Siri and Writing Tools is available to your app: same weights, same guardrails, same latency characteristics.

Before you write a single line, always check availability:

```swift
// Always gate on availability: not all devices support Foundation Models
guard case .available = SystemLanguageModel.default.availability else {
    // Fall back gracefully: older devices or unsupported configurations
    return
}
```

Skipping this check will crash on devices that don't meet the hardware requirements.

---

## Your first session

`LanguageModelSession` is stateful: it remembers the conversation. You initialize it with `instructions` (the system prompt that shapes behavior across all turns) and then call `respond(to:)` for each user message.

In [Presently](/projects/presently), the reminder app I built around this framework, every notification body is a session generated fresh, per activity and per tone:

```swift
// EmotionGenerator.swift
@available(iOS 26.0, *)
struct FoundationModelsEmotionGenerator {
    func generate(activity: String, style: EmotionStyle) async -> String {
        let session = LanguageModelSession(instructions: makeInstructions(for: style))
        let prompt = makePrompt(activity: activity, style: style)

        do {
            let response = try await session.respond(to: prompt)
            let trimmed = response.content.trimmingCharacters(in: .whitespacesAndNewlines)

            guard !trimmed.isEmpty,
                  trimmed.lowercased().contains(activity.lowercased()) else {
                return LocalEmotionGenerator().generate(activity: activity, style: style)
            }
            return trimmed
        } catch {
            return LocalEmotionGenerator().generate(activity: activity, style: style)
        }
    }
}
```

No conversation history to manage here — each reminder is a single-turn ask, so a new session per call is the right call. The interesting part isn't the session API itself, it's what goes into `instructions`.

---

## Steering emotional tone through instructions, not sampling

You could reach for `GenerationOptions` and push temperature up for variety, but that trades consistency for randomness across the board, it doesn't give you three distinct *voices*. What actually produces a sweet reminder versus a sarcastic one is the `instructions` string itself, rewritten per tone:

```swift
// EmotionGenerator.swift — one base instruction, three emotional styles layered on top
private func makeInstructions(for style: EmotionStyle) -> String {
    let base = """
    You are a friendly daily reminder assistant inside a habit app.
    Always reply in natural, conversational English (casual, everyday tone).
    Write exactly 1 sentence. Maximum 15 words.
    Always mention the activity name explicitly.
    No quotes, no bullet points, no explanation — just the reminder sentence.
    """

    let styleGuide: String
    switch style {
    case .sweet:
        styleGuide = """
        Tone: \(style.promptHintInEnglish), like a close friend or partner gently reminding you.
        Make the person feel cared for, not pressured.
        Example feel: "Hey, let's get your workout in — your body will thank you!"
        """
    case .neutral:
        styleGuide = """
        Tone: \(style.promptHintInEnglish), like a smart planner or assistant.
        Be direct and efficient. No fluff, no emotion, just a clean reminder.
        """
    case .humor:
        styleGuide = """
        Tone: \(style.promptHintInEnglish), like a funny best friend who won't let you skip.
        Use light sarcasm, playful guilt-tripping, or silly urgency.
        """
    }

    return base + "\n\n" + styleGuide
}
```

Same model, same session type, same `respond(to:)` call — the only thing that changes between a sweet reminder and a humorous one is which string got built before the session was created. That's the actual technique behind "emotional response" generation: a fixed structural contract (one sentence, mention the activity, no fluff) plus a tone layer that gets swapped at call time. The `@Guide`-style constraint lives in prose, not in a type.

---

## Structuring the input before it reaches the model

The model only ever sees two primitives: an activity name and a tone. Everything else, the schedule, the weekday rules, the live-activity state, stays out of the prompt entirely. That split comes from how the data model is shaped upstream:

```swift
// Activity.swift
struct Activity: Identifiable, Hashable, Codable {
    var title: String
    var emotionStyle: EmotionStyle
    var times: [Date]
    var customMessage: String?
    // ...
}
```

And the call site, inside the daily scheduling pass:

```swift
// NotificationScheduler.swift
let generator = EmotionGenerator()

for activity in activities where activity.isSelected {
    let body: String
    if let customMessage = activity.customMessage, !customMessage.isEmpty {
        body = customMessage
    } else {
        body = await generator.generate(activity: activity.title, style: activity.emotionStyle)
    }
    // ... schedule the notification with `body`
}
```

Narrowing the input to exactly `(title, style)` before it ever reaches `makePrompt` is what keeps the prompt small and the output predictable. It also buys a free escape hatch: `customMessage` lets a user override the model entirely with their own text, no generation needed at all. Structuring the input isn't just a type-safety nicety, it's what decides how much the model actually has to get right.

---

## Guardrails, and the error you'll actually hit

Foundation Models ships with a content safety layer that filters harmful outputs before they reach your app, on by default, no setup needed. You don't see it until it fires, and when it does, it surfaces as a typed `LanguageModelSession.GenerationError`:

```swift
// EmotionGenerator.swift
private func handleError(_ error: LanguageModelSession.GenerationError) {
    switch error {
    case .exceededContextWindowSize:
        print("⚠️ Foundation Models: context window exceeded")
    case .guardrailViolation:
        print("⚠️ Foundation Models: guardrail violation")
    case .unsupportedLanguageOrLocale:
        print("⚠️ Foundation Models: unsupported language/locale")
    default:
        print("⚠️ Foundation Models error: \(error)")
    }
}
```

`.unsupportedLanguageOrLocale` is the one that actually bit me. Presently originally instructed the model to reply in Bahasa Indonesia, the app's primary language, and the on-device model kept failing on that instruction, silently falling back to the local canned strings far more often than it should have. Apple's on-device model's language support is real but narrower than the marketing copy implies; English is the safe default. Writing the `instructions` and prompts in English and keeping the rest of the UI localized separately fixed it. The lesson: pick the model's language on its terms, not your app's.

---

## Validating unstructured output, and always keeping a fallback

Not every use case needs `@Generable`. A one-sentence reminder is still just a `String` — structured generation earns its place when you need typed, nested data; for short free text, the discipline has to live in validation instead of a schema:

```swift
// EmotionGenerator.swift
guard !trimmed.isEmpty,
      trimmed.lowercased().contains(activity.lowercased()) else {
    print("⚠️ Validation failed, using local fallback.")
    return LocalEmotionGenerator().generate(activity: activity, style: style)
}
return trimmed
```

The check is deliberately cheap: non-empty, and it actually mentions the activity it was asked to remind about. Anything that fails that bar, or throws, or the device simply doesn't support Foundation Models at all, falls through to `LocalEmotionGenerator`, a plain `switch` over hand-written strings per tone:

```swift
struct LocalEmotionGenerator {
    func generate(activity: String, style: EmotionStyle) -> String {
        let a = activity.lowercased()
        switch style {
        case .sweet:
            return [
                "Hai sayang, yuk \(a) sekarang ya, pelan-pelan aja.",
                "Udah waktunya \(a), semangat ya kamu pasti bisa!"
            ].randomElement()!
        // .neutral, .humor follow the same shape
        }
    }
}
```

This is the part of building on-device that's easy to skip in a demo and impossible to skip in production: Foundation Models isn't available on every device, and even where it is, a single generation can still fail the checks above. The fallback isn't a defensive afterthought — it's a second, fully independent code path that has to produce a shippable result every time the first one doesn't.

---

## What I'd keep in mind going forward

Foundation Models is still a 1.0 API on a 1.0 deployment: the on-device model is capable but not unlimited, and availability is gated by hardware generation. Build with graceful degradation from the start, not as an afterthought — a local fallback generator isn't optional, it's what keeps the feature working on the device that has no Apple Intelligence at all.

Treat the model's `instructions` as the real API surface. Whether you're steering structure with `@Generable` or steering tone with prose the way Presently does, the string you hand to `LanguageModelSession` is doing more of the work than any sampling parameter ever will.

Check the model's actual language support before you commit to one. It's tempting to assume an on-device assistant will just work in your app's primary language; it's safer to default to English for the model and localize everything else around the generated text, not inside it.

The privacy story is genuinely differentiating. If your app handles sensitive data (health, finance, personal communications), the on-device guarantee is worth architecting around. It's not just a marketing bullet; it changes what features you can responsibly build.

---

*Originally published on [Medium](https://medium.com/@dedeolaaa/please-foundationmodels-do-your-magic-62e25a6e6468).*
