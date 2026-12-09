export const PAIN_TYPES = [
  "Sharp / stabbing", "Dull / aching", "Burning", "Tight / stiff", "Throbbing",
  "Pinching", "Knot-like / tender spot", "Tingling / pins & needles", "Electric / shooting", "Cramping",
];

export const TRIGGERS = [
  "Turning head left", "Turning head right", "Looking down", "Looking up", "Tilting head to the side",
  "Lifting heavy things", "Carrying (bags, groceries)", "Reaching overhead", "Reaching across the body",
  "Pushing exercises (push-ups, dips)", "Pulling exercises (rows, pull-ups)", "Bending forward",
  "Twisting the upper body", "Sitting for a long time", "Looking at phone / screen", "Lying / sleeping",
  "Deep breath / coughing / sneezing", "Pressing on the spot", "Running / impact", "Squats / lunges",
];

export const RELIEF = [
  "Rest", "Heat (shower, heat pad)", "Cold / ice", "Stretching", "Moving around / warming up",
  "Massage / pressing on it", "Foam roller / massage ball", "Painkillers (ibuprofen / paracetamol)",
  "Changing posture", "Nothing helps",
];

export const TIMING = [
  "Worse in the morning", "Worse at the end of the day", "Wakes me at night", "Only during movement",
  "Constant", "Comes and goes", "During training", "The day after training",
];

// Also used as a safety check: some of these should be checked by a professional quickly.
export const OTHER_SYMPTOMS = [
  "Numbness or tingling in arm / hand", "Weakness in arm / hand / grip", "Headaches",
  "Dizziness or vision changes", "Clicking / grinding / popping", "Swelling or bruising",
  "Pain in the chest or jaw", "Shortness of breath", "Fever / feeling unwell",
  "Unexplained weight loss", "Numbness in groin / problems with bladder or bowel", "Pain after a fall / accident",
];

export const RED_FLAGS = new Set([
  "Weakness in arm / hand / grip", "Dizziness or vision changes", "Pain in the chest or jaw",
  "Shortness of breath", "Fever / feeling unwell", "Unexplained weight loss",
  "Numbness in groin / problems with bladder or bowel", "Pain after a fall / accident",
]);

export const EQUIPMENT = [
  "Bodyweight only", "Dumbbells", "Kettlebell", "Resistance bands", "Pull-up bar",
  "Bench", "Yoga mat", "Foam roller", "Massage ball / lacrosse ball", "Doorframe / wall space",
];
