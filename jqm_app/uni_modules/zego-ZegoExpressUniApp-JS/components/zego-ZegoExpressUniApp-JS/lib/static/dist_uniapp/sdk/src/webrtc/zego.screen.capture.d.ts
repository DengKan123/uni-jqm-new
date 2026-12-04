import { sourceType } from './../common/zego.entity';
import { ZegoEngine } from "./zego.client.web";
export declare class ScreenCaptureSource {
    instance: ScreenCaptureSource | null;
    stream?: MediaStream | null;
    sourceId: number;
    sourceType: sourceType;
    config?: any;
    engine: ZegoEngine;
    channels: Array<number>;
    constructor(engine: ZegoEngine, sourceId: number, sourceType: sourceType);
    startCapture(config: {
        captureVideo: boolean;
    }): void;
    stopCapture(): void;
}
