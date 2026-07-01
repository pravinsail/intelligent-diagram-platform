import { Mode, TargetTool } from '@diagram-compiler/core-types';

export interface PolicyConfig {
  mode: Mode;
  targetTool: TargetTool;
  temperature?: number;
  allowedAugmentations?: string[];
  maxTokens?: number;
  timeout?: number;
}

export interface PolicyResult {
  allowed: boolean;
  config: PolicyConfig;
  violations: string[];
  warnings: string[];
}

export class PolicyEngine {
  private readonly strictAugmentations = [
    'standard-bpmn-elements',
    'orthogonal-routing',
    'grid-alignment',
  ];

  private readonly creativeAugmentations = [
    'standard-bpmn-elements',
    'orthogonal-routing',
    'grid-alignment',
    'color-schemes',
    'custom-styling',
    'layout-variations',
    'icon-enhancements',
    'text-formatting',
  ];

  private readonly maxTokens = {
    strict: 4000,
    creative: 8000,
  };

  private readonly temperatureLimits = {
    strict: { min: 0.0, max: 0.3 },
    creative: { min: 0.1, max: 1.0 },
  };

  private readonly timeouts = {
    strict: 30000, // 30 seconds
    creative: 60000, // 60 seconds
  };

  validatePolicy(config: PolicyConfig): PolicyResult {
    const violations: string[] = [];
    const warnings: string[] = [];

    // Validate mode-specific settings
    if (config.mode === 'strict') {
      // Temperature validation for strict mode
      if (config.temperature !== undefined) {
        if (config.temperature < this.temperatureLimits.strict.min || 
            config.temperature > this.temperatureLimits.strict.max) {
          violations.push(
            `Temperature ${config.temperature} is outside strict mode limits (${this.temperatureLimits.strict.min}-${this.temperatureLimits.strict.max})`
          );
        }
      }

      // Augmentation validation for strict mode
      if (config.allowedAugmentations) {
        const invalidAugmentations = config.allowedAugmentations.filter(
          aug => !this.strictAugmentations.includes(aug)
        );
        if (invalidAugmentations.length > 0) {
          violations.push(
            `Strict mode does not allow augmentations: ${invalidAugmentations.join(', ')}`
          );
        }
      }

      // Token limit validation
      if (config.maxTokens && config.maxTokens > this.maxTokens.strict) {
        violations.push(
          `Max tokens ${config.maxTokens} exceeds strict mode limit of ${this.maxTokens.strict}`
        );
      }
    }

    if (config.mode === 'creative') {
      // Temperature validation for creative mode
      if (config.temperature !== undefined) {
        if (config.temperature < this.temperatureLimits.creative.min || 
            config.temperature > this.temperatureLimits.creative.max) {
          violations.push(
            `Temperature ${config.temperature} is outside creative mode limits (${this.temperatureLimits.creative.min}-${this.temperatureLimits.creative.max})`
          );
        }
      }

      // Token limit validation
      if (config.maxTokens && config.maxTokens > this.maxTokens.creative) {
        violations.push(
          `Max tokens ${config.maxTokens} exceeds creative mode limit of ${this.maxTokens.creative}`
        );
      }
    }

    // Target tool specific validations
    if (config.targetTool === 'BPMN') {
      if (config.mode === 'creative' && config.allowedAugmentations?.includes('custom-styling')) {
        warnings.push('Custom styling may not be fully supported in BPMN output');
      }
    }

    if (config.targetTool === 'DRAWIO') {
      if (config.mode === 'strict' && config.allowedAugmentations?.includes('standard-bpmn-elements')) {
        warnings.push('BPMN-specific elements may not be optimal for draw.io output');
      }
    }

    // Apply policy constraints
    const enforcedConfig: PolicyConfig = {
      ...config,
      temperature: this.clampTemperature(config.temperature, config.mode),
      allowedAugmentations: this.filterAugmentations(config.allowedAugmentations, config.mode),
      maxTokens: this.clampMaxTokens(config.maxTokens, config.mode),
      timeout: this.timeouts[config.mode],
    };

    return {
      allowed: violations.length === 0,
      config: enforcedConfig,
      violations,
      warnings,
    };
  }

  private clampTemperature(temperature: number | undefined, mode: Mode): number {
    if (temperature === undefined) {
      return mode === 'strict' ? 0.1 : 0.7;
    }

    const limits = this.temperatureLimits[mode];
    return Math.max(limits.min, Math.min(limits.max, temperature));
  }

  private filterAugmentations(augmentations: string[] | undefined, mode: Mode): string[] {
    if (!augmentations) {
      return mode === 'strict' ? this.strictAugmentations : this.creativeAugmentations;
    }

    const allowed = mode === 'strict' ? this.strictAugmentations : this.creativeAugmentations;
    return augmentations.filter(aug => allowed.includes(aug));
  }

  private clampMaxTokens(maxTokens: number | undefined, mode: Mode): number {
    if (maxTokens === undefined) {
      return this.maxTokens[mode];
    }

    return Math.min(maxTokens, this.maxTokens[mode]);
  }

  getDefaultConfig(mode: Mode, targetTool: TargetTool): PolicyConfig {
    return {
      mode,
      targetTool,
      temperature: mode === 'strict' ? 0.1 : 0.7,
      allowedAugmentations: mode === 'strict' ? this.strictAugmentations : this.creativeAugmentations,
      maxTokens: this.maxTokens[mode],
      timeout: this.timeouts[mode],
    };
  }
}
