export type SelectionStage = 'document' | 'assignment' | 'first' | 'second' | 'final';

// Figma StageStep 의 Result variant 와 같은 값
export type StageResult = 'Pending' | 'Pass' | 'Fail' | 'None';

export type StageResults = Record<SelectionStage, StageResult>;
