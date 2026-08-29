/** Shared domain types for the analysis pipeline (client + server speak the same shapes). */

export type Language = 'he' | 'en' | 'mixed' | 'unknown';

/** A single explainable observation produced by a detector. */
export interface Signal {
  id: string;
  /** Which axis this signal moves. */
  axis: 'ai' | 'truth' | 'both';
  /** Signed impact in score points, before normalisation. Positive = more AI / less truthful. */
  impact: number;
  /** 0..1 — how much we trust this observation in isolation. */
  weight: number;
  /** Human readable (Hebrew) explanation shown to the user. */
  label: string;
  evidence?: string;
}

export type Verdict =
  | 'likely_authentic'
  | 'probably_authentic'
  | 'uncertain'
  | 'probably_misleading'
  | 'likely_fabricated';

export interface AnalysisScores {
  /** 0..100 — probability the content was machine generated. */
  aiLikelihood: number;
  /** 0..100 — how well the claims hold up. 100 = fully supported. */
  truthScore: number;
  /** 0..1 — how much evidence we actually had. Low confidence must be surfaced. */
  confidence: number;
}

export interface ClaimCheck {
  claim: string;
  status: 'supported' | 'disputed' | 'unsupported' | 'unverifiable';
  explanation: string;
  sources: { title: string; url: string }[];
}

export interface AnalysisResult {
  id: string;
  createdAt: number;
  input: AnalysisInput;
  scores: AnalysisScores;
  verdict: Verdict;
  signals: Signal[];
  claims: ClaimCheck[];
  /** True when only on-device heuristics ran (offline / server unavailable). */
  offline: boolean;
  /** Non-fatal problems worth telling the user about. */
  warnings: string[];
}

export interface AnalysisInput {
  kind: 'text' | 'image' | 'text+image';
  text?: string;
  imageUri?: string;
  /** Where the content came from, when the share sheet tells us. */
  sourceApp?: string;
  sourceUrl?: string;
}

export interface ImageForensics {
  /** Provenance manifest (C2PA / Content Credentials) found inside the file. */
  c2pa: boolean;
  /** Metadata explicitly naming a generative model. */
  generatorTag?: string;
  /** IPTC digitalSourceType = trainedAlgorithmicMedia — an explicit "this is AI" declaration. */
  iptcAiDeclaration: boolean;
  hasCameraExif: boolean;
  hasEditingSoftwareTag?: string;
  width?: number;
  height?: number;
  bytes: number;
  /** Set when the file could not be inspected at all. */
  error?: string;
}
