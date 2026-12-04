import { ZegoStreamView } from "zego-express-engine-webrtc/sdk/code/zh/ZegoStreamView.web";
import { ZegoLogger } from "zego-express-engine-webrtc/sdk/src/common/zego.entity";
import { ZegoAudioSourceType, ZegoVideoSourceType } from "../common/zego.entity";
import { MediaPlayer } from "./zego.media.player";
export declare const MAX_PUBLISH_CHANNEL = 4;
export declare const MAX_PLAYER_STREAM = 12;
export declare enum PublishState {
    Idle = 0,
    Tring = 1,
    Publishing = 2
}
export interface VideoConfig {
    captureWidth?: number;
    captureHeight?: number;
    encodeWidth: number;
    encodeHeight: number;
    fps: number;
    bitrate: number;
    codecID: number;
    keyFrameInterval?: number;
}
export declare const enum ZegoVideoConfigPreset {
    /** 设置分辨率为 320x180，默认采用 15 fps，码率 300 kbps */
    Preset180P = 0,
    /** 设置分辨率为 480x270，默认采用 15 fps，码率 400 kbps */
    Preset270P = 1,
    /** 设置分辨率为 640x360，默认采用 15 fps，码率 600 kbps */
    Preset360P = 2,
    /** 设置分辨率为 960x540，默认采用 15 fps，码率 1200 kbps */
    Preset540P = 3,
    /** 设置分辨率为 1280x720，默认采用 15 fps，码率 1500 kbps */
    Preset720P = 4,
    /** 设置分辨率为 1920x1080，默认采用 15 fps，码率 3000 kbps */
    Preset1080P = 5
}
export interface PublishChannel {
    streamID: string;
    state: PublishState;
    isVideoMute: boolean;
    isAudioMute: boolean;
    audioSourceType: ZegoAudioSourceType;
    videoSourceType: ZegoVideoSourceType;
    videoSourceId: number;
    currentVideoSourceType: ZegoVideoSourceType;
    enableCamera: boolean;
    hasChangedCamera?: boolean;
    previewElement?: HTMLDivElement | HTMLMediaElement;
    preview?: ZegoStreamView;
    mediaStream?: MediaStream;
    extraInfo?: {
        msg?: string;
        success?: Function;
        fail?: Function;
    };
    videoConfig?: VideoConfig;
    audioConfig?: {
        bitrate: number;
        channel: number;
    };
    mixAudio?: HTMLMediaElement[];
    videoInput?: string;
    facingMode?: "user" | "environment" | undefined;
    alignment?: number;
    trafficControl: {
        enable: boolean;
        minVideoBitrate?: {
            bitrate: number;
            /** web sdk 没有使用到 */
            mode: number;
        };
        focusOnMode?: number;
    };
    lowlightEnhancementMode: number;
    mirrorMode?: number;
    waitingStreamCreated?: Promise<MediaStream>;
    dummyCaptureImagePath?: string;
}
export interface PlayChannel extends PlayingStreamOptions {
    streamID: string;
    isVideoMute: boolean;
    isAudioMute: boolean;
    width?: number;
    height?: number;
    playVolume?: number;
}
export interface PlayingStreamOptions {
    viewElement?: HTMLDivElement;
    mediaStream?: MediaStream;
    view?: ZegoStreamView;
}
export declare class StreamVideoCenter {
    publishVideoStreamList: Map<number, PublishChannel>;
    playVideoStreamList: Map<string, PlayChannel>;
    screenShotStreamList: Array<{
        stream: MediaStream;
    }>;
    auxs: MediaPlayer[];
    logger: ZegoLogger;
    constructor();
    getPublishChannelByStreamID(streamID: string): PublishChannel | undefined;
    getPublishChannel(channel: number): PublishChannel | undefined;
    getPlayChannel(streamID: string, options?: PlayingStreamOptions): PlayChannel;
    checkPlayVideo(streamID: string): PlayChannel | undefined;
    setPlayStreamAudioOutput(streamid: string, audioOutput: string): boolean;
}
