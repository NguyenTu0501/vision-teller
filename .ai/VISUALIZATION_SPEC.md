# Visualization Plugin Specification

Every visualization module must satisfy `VisualizationModule<TParams, TStep>` defined in `src/core/types.ts`:

```ts
export type VisualizationDomain =
  | 'web'
  | 'networking'
  | 'algorithms'
  | 'os'
  | 'database';

export interface LocalizedText {
  en: string;
  vi: string;
}

export interface BaseStep {
  stepIndex: number;
  title: LocalizedText;
  explanation: LocalizedText;
}

export interface VisualizationModule<TParams, TStep extends BaseStep> {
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
```
