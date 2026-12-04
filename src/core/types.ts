import { ComponentType } from 'react';

export type Locale = 'en' | 'vi';

export interface LocalizedText {
  en: string;
  vi: string;
}

export type VisualizationDomain =
  | 'web'
  | 'networking'
  | 'algorithms'
  | 'os'
  | 'database';

export interface BaseStep {
  stepIndex: number;
  title: LocalizedText;
  explanation: LocalizedText;
}

export interface VisualizationModule<
  TParams = Record<string, unknown>,
  TStep extends BaseStep = BaseStep
> {
  id: string;
  domain: VisualizationDomain;
  title: LocalizedText;
  description: LocalizedText;
  defaultParams: TParams;
  generateSteps: (params: TParams) => TStep[];
  Renderer: ComponentType<{ step: TStep }>;
  Controls?: ComponentType<{
    params: TParams;
    onChange: (next: TParams) => void;
  }>;
}
