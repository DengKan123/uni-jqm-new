/// <reference path="../../types/global.d.ts" />
import { ZegoMediaElement } from "../../types";
import { BaseCenter } from "../common";
import { ZegoVideoSourceType, ZegoEffectsBeautyParam, sourceType, ZegoPublishChannel, ZegoScenario, ZegoAudioFrameParam, ZegoEngineConfig } from "../common/zego.entity";
import { PublishChannel, VideoConfig, ZegoVideoConfigPreset } from "./zego.stream.video";
import { MediaPlayer, ZegoCanvasOptions } from "./zego.media.player";
import { MediaUtil } from "../util/mediaUtil";
import { ZegoCheckSingleType, ZegoLocalStreamConfig } from "zego-express-engine-webrtc/sdk/code/zh/ZegoExpressEntity.web";
import { ScreenCaptureSource } from "./zego.screen.capture";
import { ZegoCopyrightedMusic } from "zego-express-engine-webrtc/sdk/code/zh/ZegoCopyrightedMusic.web";
import { ZegoLogConfig, ZegoProxyInfo } from "zego-express-engine-webrtc/sdk/code/zh/ZegoExpressEntity.rtm";
import { ZegoLocalProxyConfig } from "zego-express-engine-webrtc/sdk/src/rtm/zego.entity";
import { ZegoStreamView } from "zego-express-engine-webrtc/sdk/code/zh/ZegoStreamView.web";
export declare class ZegoEngine extends BaseCenter {
    static instance: ZegoEngine | null;
    static screenShotReady: boolean;
    static mediaRecorder: MediaRecorder;
    static recordedBlobs: Blob[];
    static recordType: string;
    static multiRoom: boolean;
    scenario: ZegoScenario;
    enableEffectsEnv: boolean;
    beautyEnable: boolean;
    beautyParam?: ZegoEffectsBeautyParam;
    channelsSource: {
        [index: string]: ScreenCaptureSource;
    };
    screenCaptureChannel: {
        [index: string]: Boolean;
    };
    SEIConfig: {
        isSEIStart: boolean;
        SEIType: number;
    };
    inputAudioDevice: string;
    outputAudioDevice: string;
    caputreVolume?: number;
    enablePlatformView: boolean;
    isVoiceChangerLoaded: boolean;
    voiceChangerPreset?: number;
    voiceChangePitch?: number;
    reverbPreset?: number;
    virtualStereoParams?: {
        enable: boolean;
        angle: number;
    };
    ansMode: number;
    static createEngineWithProfile(profile: {
        appID: number;
        server: string;
        scenario: number;
    }, framework?: string): void;
    static destroyEngine(): void;
    static setRoomMode(mode: number): void;
    static setGeoFence(type: number, areaList: Array<number>): void;
    static setLocalProxyConfig(proxyConfig: ZegoLocalProxyConfig, enable: boolean): void;
    static setCloudProxyConfig(proxyList: Array<ZegoProxyInfo>, token: string, enable: boolean): void;
    static use(module: any): void;
    constructor(framework?: string);
    static engineAdvancedConfig: any;
    static logConfig: any;
    static setEngineConfig(config?: {
        logConfig?: {
            logPath: string;
            logSize: number;
        };
        advancedConfig?: ZegoEngineConfig;
    }): void;
    static presetLogConfig(config: ZegoLogConfig): void;
    setLogConfig(config: {
        logPath: string;
        logSize: number;
    }): void;
    setRoomScenario(scenario: number): void;
    setDummyCaptureImagePath(filePath: string, channel?: ZegoPublishChannel): Promise<void>;
    private checkStreamIDIllegalCharacters;
    renewToken(roomID: string, token: string): boolean;
    startPlayingStream(streamid: string, remoteVideo?: HTMLDivElement, audioOutput?: string, config?: string, canvasOptions?: ZegoCanvasOptions, remoteStreamCallback?: (stream: MediaStream) => void): boolean;
    _startPlayingStream(streamid: string, option: any, viewElement?: HTMLDivElement, audioOutput?: string, canvasOptions?: ZegoCanvasOptions, remoteStreamCallback?: (stream: MediaStream) => void): void;
    createRemoteStreamView(stream: MediaStream): ZegoStreamView;
    stopPlayingStream(streamid: string): void;
    setPlayVolume(streamID: string, volume: number): void;
    setAllPlayStreamVolume(volume: number): void;
    updatePlayingCanvas(streamID: string, viewElement: HTMLDivElement | undefined, canvasOptions?: ZegoCanvasOptions): number;
    setVideoConfig(config: VideoConfig | ZegoVideoConfigPreset, channel: number): void;
    getVideoConfig(channel: number): VideoConfig;
    setAudioConfig(config: {
        bitrate: number;
        channel: number;
    }, channel: number): void;
    getAudioConfig(channel: number): any;
    setVideoMirrorMode(mirrorMode: number, channel: number): void;
    setLowlightEnhancement(mode: number, channel: number): void;
    getSourcType(source: number): sourceType;
    setVideoSource(sourceType: ZegoVideoSourceType, sourceId: number, channel: number): 0 | -1 | undefined;
    setAudioSource(sourceType: number, channel: number): number;
    addPublishCdnUrl(streamID: string, targetURL: string): Promise<import("zego-express-engine-webrtc/sdk/code/zh/ZegoExpressEntity.web").ZegoServerResponse>;
    removePublishCdnUrl(streamID: string, targetURL: string): Promise<import("zego-express-engine-webrtc/sdk/code/zh/ZegoExpressEntity.web").ZegoServerResponse>;
    startPreview(previewElement: HTMLDivElement | HTMLMediaElement | undefined, channel: number, canvasOptions?: ZegoCanvasOptions, success?: Function, error?: Function): Promise<void>;
    stopPreview(channel: number): boolean;
    getConstraints(publisher: PublishChannel): ZegoLocalStreamConfig;
    getScreenConstraints(channel: number): ZegoLocalStreamConfig;
    mutePublishStreamVideo(mute: boolean, channel: number): boolean;
    mutePublishStreamAudio(mute: boolean, channel: number): boolean;
    setStreamAlignmentProperty(alignment: number, channel: number): void;
    enableTrafficControl(enable: boolean, channel: number): void;
    setMinVideoBitrateForTrafficControl(bitrate: number, mode: number, channel: number): void;
    setTrafficControlFocusOn(mode: number, channel: number): void;
    muteMicrophone(mute: boolean): void;
    isMicrophoneMuted(): boolean;
    setCaptureVolume(volume: number): void;
    startPublishingStream(streamid: string, channel: number, options?: any): Promise<void>;
    stopPublishingStream(channel: number): boolean;
    enableHardwareEncoder(enable: boolean): void;
    enableCamera(enable: boolean, channel: number): void;
    private _startMixingAudio;
    private _stopMixingAudio;
    startScreenShotChrome(callBack: (suc: boolean, stream: MediaStream | null, err?: string) => void): void;
    startScreenSharing(screenConfig: {
        width?: number;
        height?: number;
        frameRate?: number;
        bitRate?: number;
        displaySurface?: string;
    }, audio: boolean, callBack: (suc: boolean, stream: MediaStream | null, err?: any) => void): void;
    startScreenShotFirFox(screenConfig: {
        width?: number;
        height: number;
        frameRate?: number;
        bitRate?: number;
    }, mediaSource: "screen" | "application" | "window", audio: boolean, callBack: (suc: boolean, stream: MediaStream | null) => void): void;
    switchDevice(type: "audio" | "video", localVideo: HTMLMediaElement, deviceId: string, success: Function, error: Function): void;
    filterStreamList(streamId?: string): any[] | undefined;
    setSoundLevelDelegate(bool: boolean, timeInMs?: number): void;
    /**
     * 设置关闭摄像头时所推静态图片的路径
     *
     * Note: 支持版本：2.14.0 及以上
     *
     * Note: 详情描述：设置关闭摄像头时所推静态图片的路径。开始正常推流后，调用 mutePublishStreamVideo(true) 时会开始推静态图片，调用 mutePublishStreamVideo(false) 时会结束推静态图片。
     *
     * Note: 业务场景：开发者希望关闭摄像头时，显示静态图片。例如，主播退后台的时候，会主动关闭摄像头，此时观众侧需要展示主播暂时离开的图片。
     *
     * Note: 调用时机：创建流之后，关闭摄像头前调用本 API 进行参数配置，在关闭摄像头后，即可推静态图片。
     *
     * @param filePath 图片路径
     * @param stream mediaStream对象，可在预览成功后通过 HTMLMediaElement 的 srcObject获取
     */
    static supportDetection(success: Function, error: Function): void;
    getAudioDeviceList(type: number, success: Function, fail: Function): Promise<any>;
    getVideoDeviceList(success: Function, fail: Function): Promise<any>;
    useVideoDevice(deviceID: string, channel: number): void;
    useAudioDevice(type: number, deviceID: string): void;
    useAudioOutputDevice(viewElement: HTMLDivElement, deviceID: string): void;
    private enumDevices;
    static getAudioInfo(el: HTMLVideoElement | HTMLAudioElement, errCallBack: (param: any) => void, option?: {
        type: string;
        bufferSize?: number;
        channels?: number;
        sampleBit?: 8 | 16;
        sampleRate: number;
    }): MediaUtil | null;
    private static handleDataAvailable;
    startSoundLevelMonitor(config?: {
        millisecond: number;
        enableVAD: boolean;
    }): void;
    stopSoundLevelMonitor(): void;
    static startRecord(el: ZegoMediaElement, constraints?: {
        audio?: false;
        audioInput?: string;
    }, callBack?: (err?: any) => void): Promise<void>;
    static stopRecord(): void;
    static resumeRecord(): void;
    static pauseRecord(): void;
    static saveRecord(name?: string): string | undefined;
    static resumeRecordAudio(): void;
    static pauseRecordAudio(): void;
    static getRecordAudio(): string | undefined;
    static takeSnapShot(el: HTMLVideoElement, img: HTMLImageElement): void;
    static saveSnapShot(el: HTMLVideoElement, name: string): void;
    mutePlayStreamVideo(streamID: string, mute: boolean): Promise<boolean>;
    mutePlayStreamAudio(streamID: string, mute: boolean): Promise<boolean>;
    muteAllPlayAudioStreams(mute: boolean): void;
    muteAllPlayVideoStreams(mute: boolean): void;
    setStreamExtraInfo(extraInfo: string, channel: number, success?: Function, fail?: Function): Promise<void>;
    sendSEI(data: string, dataLength: number, channel: number): boolean | "" | undefined;
    setSEIConfig(type: 0 | 1): void;
    createMediaPlayer(): MediaPlayer | null;
    destroyMediaPlayer(player: MediaPlayer): void;
    mediaPlayerSetVolume(volume: number, player: MediaPlayer): void;
    mediaPlayerSetPublishVolume(volume: number, player: MediaPlayer): void;
    mediaPlayerEnableAux(enable: boolean, player: MediaPlayer): Promise<void>;
    useFrontCamera(enable: boolean, channel?: number): Promise<void>;
    enableAEC(enable: boolean): void;
    enableAGC(enable: boolean): void;
    enableANS(enable: boolean): void;
    setANSMode(mode: number): void;
    enableEffectsBeauty(enable: boolean): void;
    setEffectsBeautyParam(param: ZegoEffectsBeautyParam): void;
    private effectsBeautyChanged;
    startEffectsEnv(): void;
    stopEffectsEnv(): void;
    private checkVoiceChangerModule;
    setVoiceChangerPreset(preset: number): void;
    setVoiceChangerParam(pitch: number): void;
    setReverbPreset(preset: number): void;
    enableVirtualStereo(enable: boolean, angle: number): void;
    createScreenCaptureSource(sourceId: number): ScreenCaptureSource;
    startMixerTask(data: string, onresult?: Function): Promise<void>;
    stopMixerTask(taskID: string, onresult?: Function): void;
    startAutoMixerTask(data: string, onresult?: Function): void;
    stopAutoMixerTask(data: string, onresult?: Function): void;
    setPlayAudioOutput(streamID: string, audioOutput: string): boolean;
    takePlayStreamSnapshot(streamID: string): {
        errorCode: number;
        image: string;
    };
    setCustomSignalUrl(signalUrl: Array<string>): void;
    setQualityMonitorCycle(timeInMs: number): void;
    createCopyrightedMusic(): ZegoCopyrightedMusic;
    destroyCopyrightedMusic(): void;
    scoringPlayer: MediaPlayer | undefined;
    copyrightedMusicStartScore(_copyMusic: ZegoCopyrightedMusic, resourceID: string, enableSongLineScoreCompleteEvent?: boolean): Promise<number>;
    private outputAudioConfig;
    startAudioDataObserver(observerBitMask: number, param?: ZegoAudioFrameParam): void;
    stopAudioDataObserver(notChangeConfig?: boolean): void;
    private _emitAudioFrameCallback;
    onBeforeLogoutRoom(): void;
    checkSystemRequirements<T extends keyof ZegoCheckSingleType>(checkType?: T, checkLevel?: 0 | 1): Promise<string>;
    getNetworkTimeInfo(): {
        timestamp: number;
        maxDeviation: number;
    };
    callExperimentalAPI(paramsStr: string): string;
    uploadLog(): Promise<{
        errorCode: number;
        extendedData: string;
    }>;
}
