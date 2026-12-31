# python script.py   The script, and where each sentence sits in the voice recordings. Writes lines.json.
import json, os
REST = 0.1
# A sentence is (caption, when it starts in its scene, take, from, to). Take 0 and take 1 are the two recordings.
# While take 1 is not recorded yet, `from` is None and `to` is a guess at how long it lasts.
def old(text, at, a, b): return (text, at, 0, a, b)
def new(text, at, a, b): return (text, at, 1, a, b)
scenes = {
    "day": (0.25, [old("You have something important to do.", 1.3, 0.13, 2.20), old("But first… a cup of tea.", 4.47, 2.78, 4.61), old("Then your phone.", 7.2, 5.17, 6.03), old("And suddenly, it's evening.", 8.86, 6.20, 8.32)]),
    "cats": (0.3, [old("That's procrastination.", 0.7, 21.29, 22.78), old("It isn't laziness.", 2.8, 23.21, 24.47), new("Often, it's how the task makes you feel.", 4.8, None, 2.6)]),
    "tools": (0.4, [new("There are timers.", 0.8, None, 1.2), new("Blockers.", 2.5, None, 0.8), new("To-do lists.", 3.9, None, 1.0), new("But what if you don't know why you can't start?", 5.6, None, 3.0)]),
    "haven": (0.2, [old("This is Haven.", 0.7, 26.97, 28.14), old("It's an anti-procrastination app.", 2.37, 28.49, 30.40), old("It helps you stop putting things off.", 4.73, 30.66, 32.58)]),
    "together": (REST, [old("Haven helps you work out why.", 1.2, 46.22, 47.91), old("It asks an easy question, makes a guess,", 3.86, 48.24, 50.83), old("and you say if it's right.", 6.63, 51.01, 52.44)]),
    "remember": (0.3, [old("Then it gives you one small thing to try.", 0.7, 52.86, 55.47), old("If that helps, it remembers for next time.", 3.72, 55.88, 58.06), new("You can see what it has learned, and delete any of it.", 6.4, None, 3.2)]),
    "begin": (REST, [old("Type one task.", 0.9, 34.47, 35.69), old("Choose a short time, like five minutes.", 3.2, 35.95, 38.16), old("And press start.", 5.95, 38.44, 39.46)]),
    "vine": (0.2, [old("While you work, a vine grows,", 0.7, 40.10, 42.30), old("so you can see how far you've come.", 3.09, 42.49, 44.21)]),
    "slipped": (0.4, [old("Missed a deadline?", 0.7, 58.70, 59.62), old("No telling off.", 1.95, 59.95, 60.87), old("You look at what happened, together, and make a better plan.", 3.16, 61.16, 64.45), new("And kind words, from writers, filmmakers and cricketers.", 7.1, None, 3.6)]),
    "touch": (1.2, [new("Now, touch the picture.", 0.7, None, 1.6), new("Hold it, and it hums.", 2.9, None, 1.7), new("Slide your finger, and the note changes.", 5.9, None, 2.6)]),
    "water": (1.9, [new("Tap the water, and it ripples.", 0.8, None, 2.1)]),
    "night": (REST, [old("Can't switch off at night?", 0.7, 73.12, 74.43), old("Fall asleep to whales, or rain,", 2.59, 75.01, 77.49), old("or a purring cat.", 5.46, 77.88, 79.30)]),
    "yours": (REST, [old("And you can change how it looks.", 0.7, 79.90, 81.66), old("The colours.", 2.7, 81.90, 82.61), old("The words.", 3.59, 82.79, 83.47), old("Even how much it moves.", 4.51, 83.71, 85.21)]),
    "private": (0.4, [new("No account.", 0.8, None, 0.9), new("No adverts.", 2.5, None, 0.9), new("What you write stays on your device.", 4.2, None, 2.2)]),
    "gallery": (0.9, [new("It began with a few pictures of cats.", 0.7, None, 2.3), new("So we made twelve of our own.", 3.6, None, 1.9)]),
    "mum": (0.7, [new("Then Mum tried it, and asked, “What is it for?”", 0.7, None, 3.1), new("So we made every word clearer.", 4.5, None, 1.9)]),
    "founder": (1.0, [new("Haven was created by Swetarupa Mishra,", 0.7, None, 2.8), new("who studied psychology,", 3.9, None, 1.5), new("and supported students who each learned in their own way.", 5.8, None, 3.4)]),
    "end": (2.4, [old("Haven.", 0.7, 85.79, 86.32), old("The anti-procrastination app.", 1.55, 86.64, 88.47), old("Start with one small thing.", 3.9, 88.73, 90.60)]),
}
out, total = [], 0
for name, (rest, said) in scenes.items():
    sentences, last = [], 0
    for text, at, take, a, b in said:
        assert at >= last, f"{name}: “{text}” starts before the last sentence ends ({last:.2f})"
        last = at + b - (a or 0); sentences.append(dict(text=text, at=at, take=take, cut=None if a is None else [a, b]))
    out.append(dict(name=name, secs=round(last + rest, 2), sentences=sentences)); total += out[-1]["secs"]
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "lines.json"), "w"), indent=1, ensure_ascii=False)
print("total", round(total, 1), "still to record:", sum(s["cut"] is None for l in out for s in l["sentences"]))
for l in out: print(l["name"], l["secs"], [x["at"] for x in l["sentences"]])
