export type FocusTemplate = {
  word: string;
  pos: string;
  def: string;
  quote: string;
  image: string;
  accent: string;
  accentDark: string;
  accentRgb: string;
};

export const FOCUS_TEMPLATES: FocusTemplate[] = [
  { word: "Frame", pos: "Engineering Theme", def: "Turn ambiguity into a precise problem, scope, and success criterion", quote: "Know the outcome before generating the implementation.", image: "", accent: "#29b6f6", accentDark: "#0288d1", accentRgb: "41, 182, 246" },
  { word: "Design", pos: "Engineering Theme", def: "Map architecture, interfaces, edge cases, and AI agent boundaries", quote: "A clear design constrains bad output.", image: "", accent: "#9c7cff", accentDark: "#673ab7", accentRgb: "156, 124, 255" },
  { word: "Prompt", pos: "Engineering Theme", def: "Write focused instructions, context, and verification criteria for agents", quote: "Give the machine a task it can prove.", image: "", accent: "#ffb300", accentDark: "#ff6f00", accentRgb: "255, 179, 0" },
  { word: "Build", pos: "Engineering Theme", def: "Steer parallel agents while shaping real, maintainable implementation", quote: "Generate fast. Engineer deliberately.", image: "", accent: "#00e676", accentDark: "#00c853", accentRgb: "0, 230, 118" },
  { word: "Test", pos: "Engineering Theme", def: "Challenge behavior with focused tests, edge cases, and evidence", quote: "Do not trust output without proof.", image: "", accent: "#ff40b5", accentDark: "#d81b60", accentRgb: "255, 64, 181" },
  { word: "Review", pos: "Engineering Theme", def: "Audit diffs, vulnerabilities, architecture, and unintended changes", quote: "Treat every generated diff as untrusted.", image: "", accent: "#ff4b3e", accentDark: "#c62828", accentRgb: "255, 75, 62" },
  { word: "Ship", pos: "Engineering Theme", def: "Integrate, document, deploy, monitor, and close the loop", quote: "Working software beats impressive generation.", image: "", accent: "#00d4c7", accentDark: "#00897b", accentRgb: "0, 212, 199" },
  { word: "Learn", pos: "Engineering Theme", def: "Capture patterns, improve prompts, and update engineering habits", quote: "Turn the day's output into a better system.", image: "", accent: "#b8c1cc", accentDark: "#718096", accentRgb: "184, 193, 204" },
];
