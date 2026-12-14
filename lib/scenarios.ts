export type Tone = "great" | "okay" | "tryagain";
export interface Choice { text: string; tone: Tone; feedback: string }
export interface Scenario { id: string; title: string; story: string; choices: Choice[]; signs: string[] }

export const SCENARIOS: Scenario[] = [
  {
    id: "group-project",
    title: "A Deaf classmate joins your group project",
    story: "Your teacher puts a new Deaf classmate, Mika, in your group. Nobody knows any sign language. Everyone is quiet and looking at each other.",
    signs: ["hello", "nice-to-meet-you", "how-are-you"],
    choices: [
      { text: "Wave, smile, and sign 'Hello', and write 'Hello, I'm Ana' on paper.", tone: "great", feedback: "Lovely. A wave, a smile and writing it down shows you want to include Mika right away." },
      { text: "Say loudly and slowly, 'HELLO. WELCOME TO OUR GROUP.'", tone: "tryagain", feedback: "Good heart! But shouting or exaggerating your mouth doesn't help, and it can feel uncomfortable. Try a wave and writing instead." },
      { text: "Ask the teacher to tell you what to do and wait.", tone: "okay", feedback: "Asking for help is fine, but Mika is right there. Start with a small hello yourself, then ask the teacher for more ideas." },
    ],
  },
  {
    id: "get-attention",
    title: "You need Mika's attention",
    story: "Mika is looking at their notebook. You have a question about the homework.",
    signs: ["hello", "how-are-you"],
    choices: [
      { text: "Gently wave your hand in their line of sight.", tone: "great", feedback: "Yes! A visible wave in their line of sight is the polite way to get attention." },
      { text: "Tap their shoulder lightly, and stay where they can see you.", tone: "great", feedback: "A light shoulder tap is commonly fine. Step into their view right after so they aren't startled." },
      { text: "Shout their name from across the room.", tone: "tryagain", feedback: "A Deaf classmate can't hear it, and everyone else is disturbed. Walk over or wave instead." },
    ],
  },
  {
    id: "teacher-talk",
    title: "The teacher is talking, and Mika looks lost",
    story: "Your teacher explains the lesson while writing on the board with their back to the class. Mika keeps looking around.",
    signs: ["dont-understand", "slow"],
    choices: [
      { text: "Quietly share your notes or write the key point for Mika.", tone: "great", feedback: "Sharing notes quickly is one of the most useful things a classmate can do." },
      { text: "Raise your hand and ask the teacher to face the class when speaking.", tone: "great", feedback: "Great advocacy. Facing the class helps Mika, and may help everyone." },
      { text: "Do nothing, since it isn't your job.", tone: "tryagain", feedback: "Small actions add up. A shared note or a quick message can change Mika's whole day." },
    ],
  },
  {
    id: "misunderstood",
    title: "A conversation gets stuck",
    story: "You and Mika are trying to chat, but neither understands the other. You feel embarrassed.",
    signs: ["dont-understand", "understand", "slow"],
    choices: [
      { text: "Smile, show you don't understand, and try writing or a phone note.", tone: "great", feedback: "Perfect. Being honest and switching to writing keeps things warm." },
      { text: "Nod and pretend you understood.", tone: "tryagain", feedback: "It's tempting, but it causes bigger misunderstandings. It's okay to say you didn't get it." },
      { text: "Walk away to avoid awkwardness.", tone: "tryagain", feedback: "It can make Mika feel left out. Try again with writing, gestures or a drawing." },
    ],
  },
];
