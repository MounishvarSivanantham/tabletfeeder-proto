import type { Server as HttpServer } from 'http';
export type ControlRole = 'desktop' | 'mobile' | 'viewer';
export type ControlCommand = {
    type: 'simulation:start';
} | {
    type: 'simulation:pause';
} | {
    type: 'simulation:resume';
} | {
    type: 'simulation:stop';
} | {
    type: 'simulation:emergency-stop';
} | {
    type: 'simulation:reset';
} | {
    type: 'parameter:speed';
    value: number;
} | {
    type: 'parameter:interval';
    value: number;
} | {
    type: 'parameter:target';
    value: number;
};
export declare function attachControlHub(server: HttpServer): void;
//# sourceMappingURL=controlHub.d.ts.map