export type FocusTemplate = {
  word: string;
  pos: string;
  def: string;
  image: string;
  accent: string;
  accentDark: string;
  accentRgb: string;
};

export const FOCUS_TEMPLATES: FocusTemplate[] = [
  { word: "GRIND", pos: "VERB", def: "TO PERFORM REPETITIVE TASKS OVER AND OVER IN ORDER TO ATTAIN A GOAL", image: "https://images.unsplash.com/photo-1581009137042-c552e7f7b6f2?auto=format&fit=crop&w=1200&q=85", accent: "#00e676", accentDark: "#00c853", accentRgb: "0, 230, 118" },
  { word: "FOCUS", pos: "NOUN", def: "THE CENTER OF INTEREST OR ACTIVITY; DIRECTED ATTENTION ON ONE GOAL", image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85", accent: "#29b6f6", accentDark: "#0288d1", accentRgb: "41, 182, 246" },
  { word: "BUILD", pos: "VERB", def: "TO CONSTRUCT SOMETHING LASTING, ONE SMALL PIECE AT A TIME", image: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=85", accent: "#ffb300", accentDark: "#ff6f00", accentRgb: "255, 179, 0" },
  { word: "CREATE", pos: "VERB", def: "TO BRING AN ORIGINAL IDEA INTO REALITY THROUGH CONSISTENT EFFORT", image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=85", accent: "#ff40b5", accentDark: "#d81b60", accentRgb: "255, 64, 181" },
  { word: "FLOW", pos: "NOUN", def: "A STATE OF DEEP IMMERSION WHERE TIME AND DISTRACTION FADE AWAY", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85", accent: "#00d4c7", accentDark: "#00897b", accentRgb: "0, 212, 199" },
  { word: "SHIP", pos: "VERB", def: "TO FINISH, PUBLISH, AND DELIVER YOUR WORK INTO THE WORLD", image: "https://images.unsplash.com/photo-1494412685616-a5d310fbb07d?auto=format&fit=crop&w=1200&q=85", accent: "#ff4b3e", accentDark: "#c62828", accentRgb: "255, 75, 62" },
  { word: "REFINE", pos: "VERB", def: "TO REMOVE NOISE AND SHARPEN THE DETAILS UNTIL IT IS RIGHT", image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85", accent: "#9c7cff", accentDark: "#673ab7", accentRgb: "156, 124, 255" },
  { word: "REST", pos: "NOUN", def: "RECOVERY AND RENEWAL THAT RESTORES CLARITY FOR THE NEXT CYCLE", image: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=85", accent: "#b8c1cc", accentDark: "#718096", accentRgb: "184, 193, 204" },
];
