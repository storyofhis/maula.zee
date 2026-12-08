---
title: "Moobby"
tagline: "A KRL commute companion for Jakarta's Green Line that tells a disrupted rider which alternative actually fits their trip."
tags: ["SwiftUI", "Swift", "MapKit", "CoreLocation", "WidgetKit", "App Intents"]
# year: "2026"
# role: "Product Engineer"
# timeline: ""
# metric: ""
status: "Live"
url: "https://apps.apple.com/id/app/moobby/id6828776530?l=id"
---

## Design: onboarding through the disrupted-commute flow

<div class="design-grid">
  <img src="/images/project/Moobby/design/location-permission.png" alt="Location permission" />
  <img src="/images/project/Moobby/design/train-schedule.png" alt="Train schedule, staying on KRL through a disruption" />
  <img src="/images/project/Moobby/design/alternative-transit.png" alt="Alternative transit mode" />
  <img src="/images/project/Moobby/design/major-disruption.png" alt="Major disruption at one location" />
  <img src="/images/project/Moobby/design/minor-disruption.png" alt="Minor disruption ahead of the next station" />
  <img src="/images/project/Moobby/design/route-clear.png" alt="Clear route, no disruption" />
  <img src="/images/project/Moobby/design/search-destination.png" alt="Search for a destination" />
</div>

## App Flow: from a saved journey to a usable alternative mid-disruption

```mermaid
flowchart LR
    Onboard["Onboarding\n(home + usual destination)"] --> Home["Perjalanan\n(Green Line timeline)"]
    Search["Cari Rute\n(origin + destination)"] --> Preview["Trip Preview"] --> Save["Save as journey"] --> Home
    Home --> Tap["Tap a disruption"]
    Tap --> Detail["Disruption Detail\n(what, where, source)"]
    Detail --> Alt["Alternatives"]
    Alt --> StayKRL["Stay on KRL\n(next trains)"]
    Alt --> OtherModes["Other Modes\n(nearby Transjakarta stops)"]
    Home --> Profil["Profil\n(manage journeys, permissions)"]
```

Perjalanan is the home base: a saved journey shown as a station-by-station timeline, with the rider's live GPS position and any disruption on that corridor drawn on top. Cari Rute lets the rider add a second journey to that timeline without repeating onboarding. Journeys get edited or deleted in Profil, not on the Perjalanan timeline itself. Editing in place on the timeline was tempting, but wrong: a timeline is for reading a trip, not managing a list of them.

## Process: an opportunity statement, not a feature list, set the scope

Moobby started from a one-line opportunity statement, not a Figma file: *new commuters need information about the conditions of their journey so they can adjust their regular commute when conditions change.* The persona, the MVP, and the long out-of-scope list all exist to keep that statement honest, so the project doesn't drift into just "build a transit app."

The out-of-scope list did more work than the MVP list. Full multimodal route planning, AI-based recommendations, automatic background push, coverage of every Jakarta KRL line, and real-time train tracking were all cut on day one. Each one is a real product on its own, and building toward any of them would have replaced the actual question (*what do I do right now, given this disruption?*) with a harder one nobody asked. What stayed in scope was narrower and easier to answer: live position, disruption info along one selected route, and nearby transport within a fixed radius.

## Persona: Looqman, confident on one route and stranded off it

> Looqman, 24, a daily commuter in Jakarta who regularly uses KRL and other public transport. Familiar with his usual route but struggles to find alternatives when disruptions occur. Goal: commute confidently with reliable information.

**User story:** as a new commuter, I want to know the conditions around me when I commute (a crash, a delay, anything) and what public transport is available at that location, so I can make a decision when something unexpected happens mid-commute.

## The Problem: Looqman's plan only has one route in it

Looqman doesn't struggle on a normal day. He knows his platform, his transfer, his timing. The struggle starts the moment the Green Line reports a disruption and his one mental route stops working. Google Maps and the existing KRL apps can tell him that something is wrong, but not what's near him right now that actually gets him moving again. So he's left doing the lookup himself: which stations are nearby, which modes serve them, and which ones are actually worth the detour instead of too far to bother with.

Moobby's app statement names that gap directly: for new commuters who only know one route and struggle to find alternatives, Moobby helps them feel confident and safe when things don't go as planned. It does that by delivering route, distance, cost, and real-time disruption information across different modes, staying with the rider through the disruption instead of just showing a "degraded" status and leaving the rest of the decision to them.

## Tech: deciding which disruption is actually yours

### Architecture

| Layer | Choice | Why |
|---|---|---|
| Location | `CoreLocation` via `LocationService` | Native, shared across tabs, one-shot works even without background permission |
| Station graph | `RailNetwork` + `RailJourneyPlanner` | Multi-leg journey search across lines, not just a straight line down one corridor |
| Disruptions | `DisruptionFeedClient` + `DisruptionStationCrosswalk` | External feed uses its own station codes; the app needs them mapped onto its own stations and onto *this* journey |
| Persistence | `JourneyStore` (JSON in `KeyValueStore`) | Saved journeys are small and local-only; no backend round-trip to read Perjalanan |
| Reach without opening the app | `WidgetKit` + `AppIntents` | Next train and route status need to survive outside the app, per the opportunity statement's "adjust their regular commute" |

### The turn: relevance, not just retrieval

Fetching disruptions was easy; the feed already reports them. The hard part was answering a question the spec itself raised and left open: how do you filter scope so the rider only sees what's relevant to their direction, instead of every disruption on the whole line? A disruption three stations behind Looqman, on a line he isn't even riding, is just noise, and noise trains him to stop reading the app.

`DisruptionStationCrosswalk` closes that gap in two steps: it translates the feed's `open-krl:` codes into the app's own station IDs, then walks the rider's route in travel order and places the report at the *first* station on that route it actually affects:

```swift
/// Picks the station on `route` where a report should appear on the timeline.
///
/// A report is placed at the first station of `route`, in travel order, that it affects.
static func placement(for item: DisruptionItem, route: [String]) -> String? {
    guard let ids = item.stationOrSegment.affectedStationIds, !ids.isEmpty,
          ids.allSatisfy({ localByCanonical[$0] != nil || supportedCodes.contains($0) }) else { return nil }
    let affected = Set(ids)
    return route.first { station in canonicalID(for: station).map(affected.contains) == true }
}
```

The code itself is simple: a `Set` lookup and a `first(where:)`. The real design decision is what it *doesn't* return. It returns `nil` when the report lists no stations, an unknown station, or nothing on the current route, and that tells Perjalanan to render the report as plain text instead of pinning it to a timeline position it can't honestly claim. A disruption the app can't place accurately shouldn't look placed.

## Reaching Looqman outside the app

The opportunity statement says riders need to "adjust their regular commute when conditions change." That only works if checking in doesn't require opening Moobby first. `NextTrainIntent` answers "when's my next train?" from Siri or the Shortcuts widget, reading the same `RailJourneyPlanner`/`GreenLineScheduleStore` the in-app timeline uses. The primary journey is the default, so there's nothing to configure:

```swift
@Parameter(title: "Rute")
var route: SavedJourney?

@Dependency private var journeys: JourneyStore

func perform() async throws -> some IntentResult & ProvidesDialog {
    guard let journey = route ?? journeys.primaryJourney else {
        return .result(dialog: "Belum ada rute tersimpan. Simpan rute di Moobby terlebih dahulu.")
    }
    // ...resolve the plan from the same planner Perjalanan uses, return it as dialog
}
```

The Home Screen widget runs the same logic without even that: it publishes the primary journey's state on a schedule, so a glance replaces a lock-screen check.

## Results: 131 first-time downloads and a #8 chart in News

Moobby shipped with no paid marketing, so every number here came from people who found it on their own.

![App Store Connect acquisition metrics: 131 first-time downloads, 21 redownloads, a 23.6% average conversion rate, 1.81K impressions, and 613 product page views](/images/project/Moobby/results/acquisition-metrics.jpeg)

App Store Connect counted 131 first-time downloads and a 23.6% daily average conversion rate in its first tracked window, against 613 product page views and 1.81K impressions. "First-time downloads" excludes redownloads (people reinstalling an app they already had), so this is new people finding and trying Moobby, not existing users coming back. A 23.6% conversion rate means roughly 1 in 4 people who opened the product page decided to install it.

<div class="design-grid">
  <img src="/images/project/Moobby/results/app-store-ranking.jpeg" alt="Moobby's App Store listing, showing a #8 ranking in the News category charts" />
</div>

Moobby also charted at #8 in the App Store's News category not long after its first release, with a 5.0 average from its early reviewers.

## Where it stands, and what I'd want to prove next

Moobby is still milestone 1: mock disruption data, three synthetic station coordinates waiting to be replaced, and a one-shot location fix instead of continuous tracking. All of that is deliberate, since the spec rules out claiming live schedules or verified conditions the app can't back up yet. What actually needs testing next is whether the crosswalk's relevance filtering holds up against real, messy disruption data, not the clean mock set it was built and judged against. Milestone 2 (routine reminders and disruption push notifications) depends on that filtering being trustworthy first. Shipping notifications on top of noisy relevance would just train Looqman to ignore Moobby, the same way the existing apps already do.
