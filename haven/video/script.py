# python script.py   The script, and where each sentence sits in the voice recordings. Writes lines.json.
import json, os
REST = 0.1
# A sentence is (caption, when it starts in its scene, take, from, to). Takes 0, 1 and 2 are the three recordings.
# For a line that is not recorded yet, `from` is None and `to` is a guess at how long it lasts.
def old(text, at, a, b): return (text, at, 0, a, b)
def new(text, at, a, b): return (text, at, 1, a, b)
def last(text, at, a, b): return (text, at, 2, a, b)
scenes = {
    "day": (0.2, [old("You have something important to do.", 1.3, 0.13, 2.20), old("But first… a cup of tea.", 4.47, 2.78, 4.61), old("Then your phone.", 7.2, 5.17, 6.03), old("And suddenly, it's evening.", 8.86, 6.20, 8.32)]),
    "cats": (0.3, [old("That's procrastination.", 0.7, 21.29, 22.78), old("It isn't laziness.", 2.5, 23.21, 24.47)]),
    "tools": (0.3, [new("There are timers.", 0.6, 4.27, 5.73), new("Blockers.", 2.2, 6.23, 7.05), new("To-do lists.", 3.2, 7.42, 8.60), new("But what if you don't know why you can't start?", 4.6, 9.01, 11.71)]),
    "haven": (0.3, [old("This is Haven.", 0.7, 26.97, 28.14), old("It's an anti-procrastination app.", 2.3, 28.49, 30.40)]),
    "together": (REST, [old("Haven helps you work out why.", 1.2, 46.22, 47.91), old("It asks an easy question, makes a guess,", 3.86, 48.24, 50.83), old("and you say if it's right.", 6.63, 51.01, 52.44)]),
    "remember": (0.2, [old("Then it gives you one small thing to try.", 0.7, 52.86, 55.47), new("You can see what it has learned, and delete any of it.", 3.8, 13.82, 16.64)]),
    "vine": (0.2, [old("While you work, a vine grows,", 0.7, 40.10, 42.30), old("so you can see how far you've come.", 3.09, 42.49, 44.21)]),
    "slipped": (0.3, [old("Missed a deadline?", 0.7, 58.70, 59.62), old("No telling off.", 1.95, 59.95, 60.87), new("And kind words, from writers, filmmakers and cricketers.", 3.3, 17.69, 21.99)]),
    "touch": (1.6, [new("Now, touch the picture.", 0.6, 23.09, 24.73), new("Hold it, and it hums.", 2.4, 25.31, 27.46), new("Slide your finger, and the note changes.", 5.6, 28.06, 30.75)]),
    "water": (0.7, [new("Tap the water, and it ripples.", 0.6, 31.50, 33.91)]),
    "night": (REST, [old("Can't switch off at night?", 0.7, 73.12, 74.43), old("Fall asleep to whales, or rain,", 2.59, 75.01, 77.49), old("or a purring cat.", 5.46, 77.88, 79.30)]),
    "yours": (REST, [old("And you can change how it looks.", 0.7, 79.90, 81.66), old("The colours.", 2.7, 81.90, 82.61), old("The words.", 3.59, 82.79, 83.47), old("Even how much it moves.", 4.51, 83.71, 85.21)]),
    "gallery": (0.4, [new("It began with a few pictures of cats.", 0.6, 40.42, 42.78), new("So we made twelve of our own.", 3.2, 43.15, 45.21)]),
    "founder": (0.6, [last("Haven was made by Swetarupa Mishra.", 0.6, 0.08, 2.62), last("In Swetarupa's own words:", 3.4, 3.06, 5.05), last("“I struggle with procrastination.", 5.8, 6.16, 8.37), last("No app out there met my needs.", 8.3, 8.72, 10.78), last("So I made one.", 10.7, 11.17, 12.33), last("I have believed in customised approaches all my life.”", 12.4, 13.46, 17.18)]),
    "end": (1.7, [old("Haven.", 0.7, 85.79, 86.32), old("The anti-procrastination app.", 1.4, 86.64, 88.47), old("Start with one small thing.", 3.5, 88.73, 90.60)]),
}
out, total = [], 0
for name, (rest, said) in scenes.items():
    sentences, over = [], 0
    for text, at, take, a, b in said:
        assert at >= over, f"{name}: “{text}” starts before the last sentence ends ({over:.2f})"
        over = at + b - (a or 0); sentences.append(dict(text=text, at=at, take=take, cut=None if a is None else [a, b]))
    out.append(dict(name=name, secs=round(over + rest, 2), sentences=sentences)); total += out[-1]["secs"]
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "lines.json"), "w"), indent=1, ensure_ascii=False)
print("total", round(total, 1), "still to record:", sum(s["cut"] is None for l in out for s in l["sentences"]))
for l in out: print(l["name"], l["secs"], [x["at"] for x in l["sentences"]])
