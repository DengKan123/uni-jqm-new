export interface ZegoCanvasOptions {
    view?: number;
    viewMode?: number;
    backgroundColor?: number;
    alphaBlend?: boolean;
}
import { ZegoEngine } from "./zego.client.web";
export declare const objectFitMap: {
    [key: number]: "contain" | "cover" | 'fill' | undefined;
};
declare const enum ZegoMediaPlayerState {
    NoPlay = 0,
    Playing = 1,
    Pausing = 2,
    PlayEnded = 3
}
export declare class MediaPlayer {
    id: number;
    private _engine;
    instance: MediaPlayer | null;
    viewElem: HTMLMediaElement;
    arrts: {
        mute: boolean;
        loop: boolean;
        volume: number;
        playbackRate: number;
    };
    duration: number;
    src: string;
    startPosition: number;
    renderer?: {
        setGain: (gain: number) => void;
    };
    static playerList: Array<MediaPlayer | undefined>;
    static maxCount: number;
    static deletePlayer(player: MediaPlayer): number;
    static createMediaPlayer(engine: ZegoEngine): MediaPlayer | null;
    private _zgp_progressTimer?;
    /**
     * native的回调间隔一秒指的是进度间隔1秒，而不是实际时间的间隔1秒。
     */
    private get _zgp_progressTimerInterval();
    private _progressInterval;
    resetProgressTimer(): void;
    private _zgp_lastProgress;
    setProgressIntervalValue(millisecond: number): void;
    updateProgress(): void;
    startProgressTimer(): void;
    _zgp_currentState: ZegoMediaPlayerState;
    _zgp_currentStateErrorCode: number;
    _zgp_updateMediaPlayerState(state: ZegoMediaPlayerState, errorCode?: number): void;
    constructor(id: number, _engine: ZegoEngine);
    setPlayerCanvas(container: HTMLDivElement, canvasOptions?: ZegoCanvasOptions): void;
    private get _mediaElContainer();
    private _canvasContainer;
    loadResource(path: string, startPosition?: number): Promise<{
        errorCode: number;
    }>;
    resourceID?: string;
    private _copMusicSourceUrls;
    loadCopyrightedMusicResourceWithPosition(resourceID: string, urls: string[], index?: number, startPosition?: number): Promise<number>;
    setAudioTrackIndex(index: number): void;
    loadResourceFromMediaData(mediaData: any, startPosition?: number): Promise<number>;
    muteLocal(mute: boolean): void;
    enableRepeat(enable: boolean): void;
    isStart: boolean;
    start(): void;
    private _zgp_transMediaElementErrorCode;
    pause(): void;
    stop(): void;
    resume(): void;
    seekTo(millisecond: number): number;
    setPlaySpeed(speed: number): void;
    private checkViewElem;
    destroy(): void;
    private publishVolume;
    setPlayVolume(playVolume: number): void;
    setPublishVolume(volume: number): void;
    getPlayVolume(): number;
    getPublishVolume(): number;
    getTotalDuration(): number;
    getAudioTrackCount(): number;
    getCurrentState(): ZegoMediaPlayerState;
    getCurrentProgress(): number;
    getIndex(): number;
    setPlayerView(id: string): Promise<void>;
    enableAux(enable: boolean): Promise<void>;
    setVolume(volume: number): void;
}
export {};
