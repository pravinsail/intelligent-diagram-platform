import { Injectable } from '@nestjs/common';
import { PolicyEngine, PolicyConfig, PolicyResult } from './policy';

@Injectable()
export class PolicyService {
  private readonly policyEngine: PolicyEngine;

  constructor() {
    this.policyEngine = new PolicyEngine();
  }

  validatePolicy(config: PolicyConfig): PolicyResult {
    return this.policyEngine.validatePolicy(config);
  }

  getDefaultConfig(mode: 'strict' | 'creative', targetTool: 'BPMN' | 'DRAWIO'): PolicyConfig {
    return this.policyEngine.getDefaultConfig(mode, targetTool);
  }

  enforceStrictMode(config: PolicyConfig): PolicyConfig {
    const result = this.policyEngine.validatePolicy({
      ...config,
      mode: 'strict',
    });

    if (!result.allowed) {
      throw new Error(`Strict mode policy violations: ${result.violations.join(', ')}`);
    }

    return result.config;
  }

  enforceCreativeMode(config: PolicyConfig): PolicyConfig {
    const result = this.policyEngine.validatePolicy({
      ...config,
      mode: 'creative',
    });

    if (!result.allowed) {
      throw new Error(`Creative mode policy violations: ${result.violations.join(', ')}`);
    }

    return result.config;
  }
}
