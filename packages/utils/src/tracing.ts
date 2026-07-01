import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { trace, context, SpanStatusCode, SpanKind } from '@opentelemetry/api';

export interface TracingConfig {
  serviceName: string;
  serviceVersion?: string;
  environment?: string;
  endpoint?: string;
}

export class TracingService {
  private sdk: NodeSDK;

  constructor(config: TracingConfig) {
    this.sdk = new NodeSDK({
      serviceName: config.serviceName,
      serviceVersion: config.serviceVersion || '1.0.0',
      instrumentations: [getNodeAutoInstrumentations()],
    });
  }

  start(): void {
    this.sdk.start();
  }

  shutdown(): Promise<void> {
    return this.sdk.shutdown();
  }
}

export const createTracingService = (config: TracingConfig): TracingService => {
  return new TracingService(config);
};

export const createSpan = (name: string, options?: { kind?: SpanKind; attributes?: Record<string, any> }) => {
  const tracer = trace.getActiveTracer();
  return tracer.startSpan(name, {
    kind: options?.kind || SpanKind.INTERNAL,
    attributes: options?.attributes,
  });
};

export const withSpan = async <T>(
  name: string,
  fn: () => Promise<T>,
  options?: { kind?: SpanKind; attributes?: Record<string, any> }
): Promise<T> => {
  const span = createSpan(name, options);
  try {
    return await context.with(trace.setSpan(context.active(), span), fn);
  } catch (error) {
    span.recordException(error as Error);
    span.setStatus({ code: SpanStatusCode.ERROR, message: (error as Error).message });
    throw error;
  } finally {
    span.end();
  }
};

export const addSpanAttributes = (attributes: Record<string, any>): void => {
  const span = trace.getActiveSpan();
  if (span) {
    span.setAttributes(attributes);
  }
};

export const recordSpanEvent = (name: string, attributes?: Record<string, any>): void => {
  const span = trace.getActiveSpan();
  if (span) {
    span.addEvent(name, attributes);
  }
};
