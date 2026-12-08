---
title: "CapyRun"
tagline: "A beginner-friendly guided training app built in 4 weeks to help procrastinating joggers reach their first 5K."
tags: ["SwiftUI", "Swift"]
# year: "2026"
# role: "Product Engineer"
# timeline: "4 Weeks"
# metric: "Shipped in 4 weeks"
challenge: "Research Challenge"
# status: "Archived"
github: "https://github.com/storyofhis/caprince"
---

## Design

Final screens from the Figma file, covering onboarding through the first completed run.

<div class="design-grid">
  <img src="/images/project/AppleChallenge/second/design/onboarding.png" alt="Onboarding" />
  <img src="/images/project/AppleChallenge/second/design/home.png" alt="Home page" />
  <img src="/images/project/AppleChallenge/second/design/training-plan.png" alt="Training plan" />
  <img src="/images/project/AppleChallenge/second/design/workout-detail.png" alt="Workout detail" />
  <img src="/images/project/AppleChallenge/second/design/finish.png" alt="Run finished" />
  <img src="/images/project/AppleChallenge/second/design/stats.png" alt="Stats page" />
</div>

## App Flow

The flow below maps every screen a first-time user passes through, from onboarding to their first completed run, plus the two return loops (widget and weekly progress) that keep them coming back.

```mermaid
flowchart LR
    Intro["Intro / Onboarding\n(multi-step scroll)"] --> Home["Home Page"]

    Home --> Widget["Widget Storyline\nHighlighted: W1D1"]

    Home --> Training["Segmented Training Plan\nHighlighted: W1D1"]
    Training --> ViewMore["View More"] --> Schedule["Schedule Page\nFull 6-week schedule"]
    Training --> RunBtn["Run Button"] --> RunPage["Run Page\n- Map\n- Voice cues & timer\n- Live running stats"]
    RunPage --> Finish["Finish Page\n- Workout summary\n- Route map"]

    Home --> Progress["Weekly Progress Summary\n- Walks\n- Distance\n- Calories"]
    Progress --> ProgressPage["Progress Page\n- Chart\n- Segmented by week"]
```

### Screen-by-screen breakdown

**1. Intro / Onboarding**
A multi-step, scrollable questionnaire that personalizes the training plan before the user ever sees the home screen:
- Running goal: what the user wants to achieve (e.g. finish a first 5K)
- Current activity level: how often they already exercise
- Basic biometrics: gender, height, weight (optional)
- Weekly commitment: which days the user can realistically run (3 days/week is the recommended default)
- HealthKit permission request: asks to sync health and activity data

**2. Home Page**
The central hub. From here the user branches into three destinations: the widget storyline, their segmented training plan, and their weekly progress summary.

**3. Widget Storyline**
A home-screen widget that visualizes training progress as an ongoing story (the capybara/castle narrative), always highlighting the current session, e.g. Week 1, Day 1 (W1D1), to nudge the user back into the app.

**4. Segmented Training Plan**
The core plan view, broken into digestible pieces instead of one long list, with the current session (W1D1) highlighted. Two actions branch from here:
- **View More →** opens the **Schedule Page**, showing the full 6-week training schedule.
- **Run →** starts the **Run Page**, which shows the live map, pace/interval voice cues with a timer, and real-time running stats. On completion it hands off to the **Finish Page**, which shows the workout summary and the recorded route on the map.

**5. Weekly Progress Summary**
A rollup shown from the Home Page covering walks, distance, and calories for the week. Tapping into it opens the **Progress Page**, with a chart view segmented per week so the user can see improvement over time.

## Deciding the Guiding Question

We spent the first week sorting every question we had about running into two buckets, then narrowed that map down to one initial challenge.

```mermaid
flowchart TD
    Start["Why does running stay inaccessible,\ndespite being one of the easiest sports to start?"]

    Start --> Physical["Physical bucket\nPreparation · Technique\nWhat makes runners stop"]
    Start --> Mental["Mental bucket\nDeeper value · Expectations\nMotivation"]

    Physical --> Challenge["Initial Challenge\nHelp people prepare for\nvarious types of running"]
    Mental --> Challenge
```

**Why do some people run while others don't?** Barriers are personal (no motivation, a bad past experience) or environmental (unsafe surroundings, no community), rarely about difficulty.

**What are the real limitations?** Injuries are the obvious physical blocker; the mental ones are subtler: not knowing where to start, stereotypes, and misinformation about how running actually works.

**What's the value, and what makes people stop?** Runners gain self-knowledge and community, but a busy life, lost motivation, or injury derails that before it becomes a habit.

## User Persona

As a beginner runner, I want to run once a week, so that I will be mentally confident and physically capable to run my 1st 5K

### Brief User Persona
William "The Procrastinating Jogger"

"I've always wanted to build a consistent running habit, however my laziness, a lot of times, overcome my ambitions..."

### Opportunity Storyboard
William is a full-time employee working a busy 9-to-5. Between early commutes and late arrivals, he's often too exhausted for physical activity and ends up doomscrolling instead. He loves running but struggles with inconsistency: he only runs on weekends, lets procrastination win, and feels discouraged by his slow progress.

He wants to fix this with a structured training plan: run at least twice a week, use the right gear, and reach his body goals through better rest and nutrition. But he can't find a program that fits his 9-5 schedule, and he has no proper tracker to keep him consistent: the tools out there are too restrictive and lack a simple, organized system for building the habit.

<div class="callout">
  <span class="callout-sticker">🏃</span>
  <div class="callout-body">When struggling with his procrastination and exhaustion, William The Procrastinating Jogger wants to build a consistent running habit and reach his first 5K. Existing training programs do offer structured training plans but they are too restrictive for his limited free time and lack an easy to use tracking system to help him stay consistent.</div>
</div>

### Solution Storyboard
#### **What is your magic solution?**

A beginner friendly guided training to reach their first 5k.

Uses: 
- ***C25K*** 6-week Schedule Program
- Run & Walk ***Tracker***
- Widgets for Progress Tracking

Allows William to:
- Track his run progress using per week schedule
- Flexibly following run schedule according his own schedule.
- Engaged to the widget's storyline

#### **How does your solution address their pains /needs?**

- Too confused to make a sustainable and progressive training plan -> ***achievable progress/challenge bubbles***

- Does not know when to change pace/interval training -> ***audio cue to indicate change in pace***

- Lacking motivation & discipline to run -> ***tracks progression & show stats of user improvement over time***

- Feeling overwhelmed -> ***segmented view of the training plan***

- Limited time -> ***lighter accountability system & freedom in choosing schedules***

#### **What would a happy ending look like?**

- William ***feels ready*** for his 5K. 

- He can ***deny his procrastination and be consistent*** by doing smaller steps to reach his goal.

- He has ***fit body and well-trained endurance***.

- He ***doesn't feel overwhelmed and intimidated*** by the plan and schedule given to him.

<div class="callout">
  <span class="callout-sticker">🏃</span>
  <div class="callout-body">Our Solutions uses HealthKit, CoreMotion, WidgetKit to tracking his run performance progress by providing him a guided training and flexibility , 
so that procrastinated runners like William can tracks progression with stats of user overtime, and doesn't feel overwhelmed by complicated programs. </div>
</div>

## Tech: live tracking during a run, from raw sensors to the map

The Run Page shows a live map, pace, and an activity badge ("Running Mode", "Walk Mode", "Stationary Mode") that updates while the user moves. That badge isn't guessed from GPS speed, it comes from CoreMotion, running alongside CoreLocation:

```swift
// LocationService.swift — route + distance, fired on every location update
class LocationService: NSObject, CLLocationManagerDelegate {
    var onLocationUpdate: (([CLLocationCoordinate2D]) -> Void)?
    var onDistanceUpdate: ((Double) -> Void)?

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let location = locations.last else { return }
        coordinates.append(location.coordinate)
        onLocationUpdate?(coordinates)

        if coordinates.count > 1 {
            let previous = CLLocation(latitude: coordinates[coordinates.count - 2].latitude,
                                      longitude: coordinates[coordinates.count - 2].longitude)
            totalDistance += (location.distance(from: previous) / 1000.0)
            onDistanceUpdate?(totalDistance)
        }
    }
}
```

```swift
// MotionService.swift — classifies movement independently of GPS
class MotionService {
    var onActivityUpdate: ((String) -> Void)?

    func startTracking() {
        guard CMMotionActivityManager.isActivityAvailable() else { return }
        activityManager.startActivityUpdates(to: .main) { [weak self] activity in
            guard let activity = activity else { return }
            if activity.running { self?.onActivityUpdate?("Running Mode") }
            else if activity.walking { self?.onActivityUpdate?("Walk Mode") }
            else { self?.onActivityUpdate?("Stationary Mode") }
        }
    }
}
```

Both services only talk through closures, neither knows the other exists. `RunTrackerViewModel` is what wires them into one `@Observable` state the Run Page can bind to directly:

```swift
// RunTrackerViewModel.swift
init() {
    locationService.onLocationUpdate = { [weak self] coords in self?.coordinates = coords }
    locationService.onDistanceUpdate = { [weak self] dist in self?.distance = dist }
    motionService.onActivityUpdate = { [weak self] act in self?.currentActivity = act }
}

func startSession() {
    sessionState = .running
    locationService.startTracking()
    motionService.startTracking()
    startTimer()
}
```

That separation is what makes the Run Page's map, pace, and activity badge update independently and in real time, each sensor stream owns one job, and the view model is the only thing that has to know about all three.

## Tech: daily steps and calories from HealthKit

The Home Page's step count and calories-burned tiles read from HealthKit, requested once when the home screen first appears:

```swift
// HealthKitManager.swift
func requestAuthorization() {
    guard HKHealthStore.isHealthDataAvailable() else { return }
    guard let stepType = HKQuantityType.quantityType(forIdentifier: .stepCount),
          let calorieType = HKQuantityType.quantityType(forIdentifier: .activeEnergyBurned) else { return }

    healthStore.requestAuthorization(toShare: nil, read: [stepType, calorieType]) { [weak self] success, _ in
        Task { @MainActor in
            self?.isAuthorized = success
            if success {
                self?.fetchTodaySteps()
                self?.fetchTodayCalories()
            }
        }
    }
}
```

```swift
// mainPageView.swift
@State private var healthKit = HealthKitManager.shared
// ...
.onAppear { healthKit.requestAuthorization() }
// ...
Text("\(Int(healthKit.stepCount))")
Text(String(format: "%.0f", healthKit.caloriesBurned))
```

`HealthKitManager` is a single `@Observable` singleton, so the moment `fetchTodaySteps`/`fetchTodayCalories` resolve on the main actor, every view reading `healthKit.stepCount` or `healthKit.caloriesBurned` just updates, no manual refresh call needed from the view itself.

## Tech: syncing the widget's capybara storyline from the main app's run data

The Widget Storyline (the capybara/castle narrative on the home screen) doesn't run its own tracking logic, it just reflects progress the main app already computed. The two live in separate processes, so there's no shared memory to read from directly:

```mermaid
flowchart LR
    Run["Run finished /\nTraining day marked done"] --> Stats["UserStats.recordDayCompleted\n(SwiftData)"]
    Stats --> Encode["Encode StorylineProgress\nas JSON"]
    Encode --> Group["Shared App Group\nUserDefaults"]
    Group --> Reload["WidgetCenter\n.reloadTimelines"]
    Reload --> Widget["Widget reads the same\nApp Group, redraws"]
```

```swift
// UserStats.swift — called every time a training day flips to isCompleted
func recordDayCompleted(allWeeks: [TrainingWeek]) {
    // ...recompute totalDaysCompleted, programProgress...

    var perWeekArray = allWeeks.map { $0.days.filter(\.isCompleted).count }
    while perWeekArray.count < 6 { perWeekArray.append(0) }

    let progress = StorylineProgress(perWeekCompleted: Array(perWeekArray.prefix(6)))
    if let data = try? JSONEncoder().encode(progress),
       let defaults = UserDefaults(suiteName: "group.com.appleacademy.caprince.share") {
        defaults.set(data, forKey: "storyline.progress")
        WidgetCenter.shared.reloadTimelines(ofKind: "caprinceWidget")
    }
}
```

The widget's `TimelineProvider` opens that same App Group suite and decodes whatever's there, falling back to an empty storyline if nothing's been written yet:

```swift
// caprinceWidget.swift
fileprivate func loadProgress() -> StorylineProgress {
    if let defaults = UserDefaults(suiteName: kStorylineUserDefaultsSuite),
       let data = defaults.data(forKey: "storyline.progress"),
       let model = try? JSONDecoder().decode(StorylineProgress.self, from: data) {
        return model
    }
    return StorylineProgress.default()
}
```

No push, no polling, the main app writes once on every completed day and explicitly tells the widget to redraw. That's the whole sync mechanism: a JSON blob in a shared container, read on demand.

## Challenges: technical, product, and execution problems the team hit
- **Technical: No have much time to develop in Widget** hard to synchronize the state in from main app and 
