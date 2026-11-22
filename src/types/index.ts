export interface WheelEntry {
  id: string;
  label: string;
  weight: number;
  color?: string;
  imageUrl?: string;
  attribute?: string;
  enabled: boolean;
}

export type WheelThemeId =
  | 'classic'
  | 'neon'
  | 'midnight'
  | 'minimal'
  | 'rainbow'
  | 'pastel'
  | 'corporate'
  | 'classroom'
  | 'celebration'
  | 'golden-luxury';

export type PointerStyle = 'classic' | 'minimal' | 'arrow';
export type WheelBorderStyle = 'subtle' | 'bold' | 'double' | 'none';
export type RevealStyle =
  | 'wheel'
  | 'mystery-box'
  | 'slot-machine'
  | 'card-flip'
  | 'name-shuffle'
  | 'spotlight';

export interface WheelTheme {
  id: WheelThemeId;
  name: string;
  description: string;
  colors: string[];
  background: string;
  borderColor: string;
  centerFill: string;
  centerText: string;
  pointerColor: string;
  textColor: 'auto' | string;
}

export interface WheelCustomization {
  themeId: WheelThemeId;
  palette: string[];
  wheelBackground: string;
  fontSize: number; // 11 - 24
  textColor: 'auto' | string;
  centerLogoText: string;
  centerLogoImage?: string;
  pointerStyle: PointerStyle;
  pointerColor: string;
  borderStyle: WheelBorderStyle;
  borderColor: string;
  spinDuration: number; // seconds, 1.5 - 12
  soundEnabled: boolean;
  confettiEnabled: boolean;
  winnerMessage: string;
  revealStyle: RevealStyle;
}

export interface WinnerRecord {
  id: string;
  winners: WheelEntry[];
  timestamp: number;
  totalParticipants: number;
  weighted: boolean;
  revealStyle: RevealStyle;
  commitmentHash?: string;
}

export interface SavedWheel {
  id: string;
  name: string;
  description?: string;
  entries: WheelEntry[];
  customization: WheelCustomization;
  weightedMode: boolean;
  autoRemoveWinner: boolean;
  winnerCount: number;
  withReplacement: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface CustomPreset {
  id: string;
  name: string;
  customization: WheelCustomization;
  createdAt: number;
}

export interface TeamParticipant {
  id: string;
  name: string;
  attribute?: string; // e.g., skill tier, department, role
}

export interface TeamConstraint {
  id: string;
  type: 'together' | 'apart';
  participantIds: [string, string];
}

export interface GeneratedTeam {
  id: string;
  name: string;
  color: string;
  members: TeamParticipant[];
  captainId?: string;
}

export interface TeamGenerationResult {
  teams: GeneratedTeam[];
  warnings: string[];
  timestamp: number;
}

export interface ClassroomStudent {
  id: string;
  name: string;
  pickCount: number;
  lastPickedAt?: number;
  absent?: boolean;
}

export interface ClassroomList {
  id: string;
  name: string;
  subject?: string;
  students: ClassroomStudent[];
  questions: string[];
  pickedThisRoundIds: string[];
  createdAt: number;
  updatedAt: number;
}

export type PickFlowStepType =
  | 'import'
  | 'filter'
  | 'deduplicate'
  | 'random-select'
  | 'multi-winner'
  | 'team-generate'
  | 'captain-select'
  | 'random-assign'
  | 'export';

export interface PickFlowStep {
  id: string;
  type: PickFlowStepType;
  title: string;
  enabled: boolean;
  config: Record<string, unknown>;
}

export interface PickFlowStepOutput {
  stepId: string;
  stepType: PickFlowStepType;
  status: 'idle' | 'running' | 'completed' | 'error';
  summary: string;
  items?: string[];
  teams?: GeneratedTeam[];
  assignments?: Array<{ item: string; assignedTo: string }>;
  error?: string;
  durationMs?: number;
}

export interface PickFlowWorkflow {
  id: string;
  name: string;
  description: string;
  steps: PickFlowStep[];
  createdAt: number;
  updatedAt: number;
}

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolMeta {
  id: string;
  slug: string;
  path: string;
  name: string;
  shortName: string;
  category: 'Wheel' | 'Names & Teams' | 'Numbers & Games' | 'Workflows' | 'Education';
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  howToSteps: string[];
  useCases: Array<{ title: string; description: string }>;
  faqs: ToolFaq[];
  relatedSlugs: string[];
}

export interface TemplateItem {
  id: string;
  name: string;
  category: 'Classroom' | 'Events' | 'Social' | 'Work' | 'Lifestyle' | 'Fitness';
  description: string;
  themeId: WheelThemeId;
  entries: string[];
}

export type AdPlacementId =
  | 'below-workspace'
  | 'content-mid'
  | 'desktop-sidebar'
  | 'below-recommendations';

export interface AdSlotConfig {
  id: AdPlacementId;
  label: string;
  enabled: boolean;
  desktopSize: { width: number; height: number };
  mobileSize: { width: number; height: number };
  adsenseSlotId?: string;
  sponsor?: {
    enabled: boolean;
    title: string;
    description: string;
    ctaText: string;
    url: string;
  };
}
