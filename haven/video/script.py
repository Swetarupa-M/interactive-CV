# python script.py   The script, and where each sentence sits in the voice recording. Writes lines.json.
import json, os
LEAD, REST = 0.7, 0.05   # seconds before the first word of a scene, and after the last
# (caption, start, end[, wait]) - `wait` adds a longer pause before a sentence than she left herself
scenes = [
    (1.3, 0.25, [("You have something important to do.", 0.13, 2.20), ("But first… a cup of tea.", 2.78, 4.61, 1.1), ("Then your phone.", 5.17, 6.03, 0.9), ("And suddenly, it's evening.", 6.20, 8.32, 0.8)]),
    (LEAD, 0.25, [("The task feels too big.", 9.49, 11.79), ("Or it's boring.", 12.27, 13.32, 0.8), ("Or you don't know where to begin.", 13.84, 15.58, 0.8)]),
    (LEAD, 0.25, [("Then the deadline goes by.", 16.62, 18.21), ("And you feel awful about it.", 18.67, 20.40, 0.7)]),
    (LEAD, 0.25, [("That's procrastination.", 21.29, 22.78), ("It isn't laziness.", 23.21, 24.47, 0.7), ("And you're not the only one.", 24.72, 26.18, 0.5)]),
    (LEAD, 0.2, [("This is Haven.", 26.97, 28.14), ("It's an anti-procrastination app.", 28.49, 30.40, 0.5), ("It helps you stop putting things off.", 30.66, 32.58, 0.45)]),
    (LEAD, REST, [("Can't get started?", 33.19, 34.12), ("Type one task.", 34.47, 35.69), ("Choose a short time, like five minutes.", 35.95, 38.16), ("And press start.", 38.44, 39.46)]),
    (LEAD, REST, [("While you work, a vine grows,", 40.10, 42.30), ("so you can see how far you've come.", 42.49, 44.21)]),
    (LEAD, REST, [("Still stuck?", 45.08, 45.86), ("Haven helps you work out why.", 46.22, 47.91), ("It asks an easy question, makes a guess,", 48.24, 50.83), ("and you say if it's right.", 51.01, 52.44)]),
    (LEAD, REST, [("Then it gives you one small thing to try.", 52.86, 55.47), ("If that helps, it remembers for next time.", 55.88, 58.06)]),
    (LEAD, REST, [("Missed a deadline?", 58.70, 59.62), ("No telling off.", 59.95, 60.87), ("You look at what happened, together, and make a better plan.", 61.16, 64.45)]),
    (LEAD, REST, [("Need a break?", 65.31, 66.22), ("Breathe with the circle.", 66.72, 68.06), ("Or press and hold, for a deep, calming hum.", 68.47, 72.24)]),
    (LEAD, REST, [("Can't switch off at night?", 73.12, 74.43), ("Fall asleep to whales, or rain,", 75.01, 77.49), ("or a purring cat.", 77.88, 79.30)]),
    (LEAD, REST, [("And you can change how it looks.", 79.90, 81.66), ("The colours.", 81.90, 82.61), ("The words.", 82.79, 83.47), ("Even how much it moves.", 83.71, 85.21)]),
    (LEAD, 2.4, [("Haven.", 85.79, 86.32), ("The anti-procrastination app.", 86.64, 88.47), ("Start with one small thing.", 88.73, 90.60, 0.5)]),
]
out, total = [], 0
for lead, rest, said in scenes:
    t, last, sentences = lead, None, []
    for text, a, b, *wait in said:
        if last is not None: t += max(a - last, *(wait or [0]))
        sentences.append(dict(text=text, at=round(t, 2), cut=[a, b])); t += b - a; last = b
    out.append(dict(secs=round(t + rest, 2), sentences=sentences)); total += out[-1]["secs"]
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "lines.json"), "w"), indent=1, ensure_ascii=False)
print("total", round(total, 1))
for i, s in enumerate(out): print(i, s["secs"], [x["at"] for x in s["sentences"]])
