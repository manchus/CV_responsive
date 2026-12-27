import { environment } from '../../environments/environment';

// Keep dashboard counters and the requests they measure on the same server.
const config: { backendUrl: string; metricsUrl?: string } = environment;
export const monitoredApi = config.metricsUrl ?? config.backendUrl;
