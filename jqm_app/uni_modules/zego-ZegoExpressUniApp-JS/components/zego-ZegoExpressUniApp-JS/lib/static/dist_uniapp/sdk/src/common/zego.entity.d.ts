export declare const PROTO_VERSION: any;
export declare const ROOMVERSION: any;
export declare const LOG_LEVEL: {
    0: string;
    1: string;
    2: string;
    3: string;
    99: string;
    100: string;
};
export type logLevel = "debug" | "info" | "warn" | "error" | "report" | "disable";
export type remoteLevel = "debug" | "info" | "warn" | "error" | "disable";
export declare enum ENUM_LOG_LEVEL {
    debug = 0,
    info = 1,
    warn = 2,
    error = 3,
    report = 99,
    disable = 100
}
export declare enum ENUM_REMOTE_TYPE {
    disable = 0,
    websocket = 1,
    https = 2
}
export declare enum ZegoPublishChannel {
    Main = 0,
    Aux = 1,
    Third = 2,
    Fourth = 3
}
export declare const enum ZegoScenario {
    Default = 3,
    StandardVideoCall = 4,
    HighVideoCall = 5,
    StandardChatroom = 6,
    HighQualityChatroom = 7,
    Broadcast = 8,
    Karaoke = 9,
    UNKNOWN = 100
}
export interface Config {
    appid: number;
    server: string | string[];
    idName: string;
    nickName: string;
    logLevel: ENUM_LOG_LEVEL;
    logUrl: string;
    audienceCreateRoom: boolean;
    remoteLogLevel: ENUM_LOG_LEVEL;
    maxRetryTime?: number;
    debugVerbose?: boolean;
}
export interface Device {
    deviceName: string;
    deviceID: string;
}
export interface DeviceStates {
    camera: number;
    microphone: number;
}
export interface UsabilityDedection {
    webRtc: boolean;
    capture: boolean;
    videoDecodeType: {
        H264: boolean;
        VP8: boolean;
    };
    screenSharing: boolean;
}
export declare const sdkErrorList: {
    SUCCESS: {
        code: string;
        msg: string;
    };
    PARAM: {
        code: string;
        msg: string;
    };
    HEARTBEAT_TIMEOUT: {
        code: string;
        msg: string;
    };
    LOGIN_TIMEOUT: {
        code: string;
        msg: string;
    };
    SEND_MSG_TIMEOUT: {
        code: string;
        msg: string;
    };
    RESET_QUEUE: {
        code: string;
        msg: string;
    };
    LOGIN_DISCONNECT: {
        code: string;
        msg: string;
    };
    KICK_OUT: {
        code: string;
        msg: string;
    };
    UNKNOWN: {
        code: string;
        msg: string;
    };
    FREQ_LIMITED: {
        code: string;
        msg: string;
    };
};
export interface DataStatisticsItemEvent {
    event: string;
    abs_time: number;
    time_consumed?: number;
    msg_ext?: {
        [index: string]: string | number;
    };
}
export interface DataStatisticsItem {
    abs_time: number;
    time_consumed: number;
    error?: number;
    error_msg?: string;
    event: string;
    events: DataStatisticsItemEvent[];
    msg_ext?: any;
    itemtype?: string;
}
export interface DataStatistics {
    [index: string]: DataStatisticsItem;
}
export declare enum ENUM_SIGNAL_STATE {
    disconnected = 0,
    connecting = 1,
    connected = 2
}
export declare const ENUM_RESOLUTION_TYPE: {
    LOW: {
        width: number;
        height: number;
        frameRate: number;
        bitRate: number;
    };
    MEDIUM: {
        width: number;
        height: number;
        frameRate: number;
        bitRate: number;
    };
    HIGH: {
        width: number;
        height: number;
        frameRate: number;
        bitRate: number;
    };
};
export declare const ENUM_PUBLISH_STATE: {
    start: number;
    waitingSessionRsp: number;
    waitingOffserRsp: number;
    waitingServerAnswer: number;
    waitingServerICE: number;
    connecting: number;
    publishing: number;
    stop: number;
    didNotStart: number;
};
export declare const ENUM_PUBLISH_STATE_NEGO: {
    stop: number;
    start: number;
    waiterAnswer: number;
    waitingCandidate: number;
    sendCandidate: number;
    iceConnected: number;
    iceClosed: number;
    iceFailed: number;
    iceDisconnected: number;
};
export declare const ENUM_PLAY_STATE: {
    start: number;
    waitingSessionRsp: number;
    waitingOffserRsp: number;
    waitingServerAnswer: number;
    waitingServerICE: number;
    connecting: number;
    playing: number;
    stop: number;
    didNotStart: number;
};
export declare const ENUM_PLAY_STATE_NEGO: {
    stop: number;
    start: number;
    waiterAnswer: number;
    waitingCandidate: number;
    sendCandidate: number;
    iceConnected: number;
    iceClosed: number;
    iceFailed: number;
    iceDisconnected: number;
};
export interface VideoInfo {
    width: number;
    height: number;
    frameRate: number;
    minBitRate: number;
    maxBitRate: number;
    channelCount: number;
    audioBitRate: number;
}
export declare const ENUM_CONNECT_STATE: {
    disconnect: number;
    connecting: number;
    connected: number;
};
export declare const MAX_TRY_CONNECT_COUNT = 1;
export declare const SEND_MSG_RESET = 2;
export declare const SEND_MSG_TIMEOUT = 1;
export declare const MAX_TRY_HEARTBEAT_COUNT = 5;
export declare const ENUM_PUBLISH_STREAM_STATE: {
    waiting_url: number;
    tryPublish: number;
    update_info: number;
    publishing: number;
    stop: number;
};
export declare const ENUM_STREAM_SUB_CMD: {
    liveNone: number;
    liveBegin: number;
    liveEnd: number;
    liveUpdate: number;
};
export declare const ENUM_STREAM_UPDATE_TYPE: {
    added: number;
    deleted: number;
};
export declare enum ENUM_RUN_STATE {
    logout = 0,
    trylogin = 1,
    login = 2
}
export declare enum ENUM_NETWORK_STATE {
    offline = 0,
    online = 1
}
export declare const ENUM_PUBLISH_STATE_UPDATE: {
    start: number;
    error: number;
    retry: number;
};
export declare const ENUM_PLAY_STATE_UPDATE: {
    start: number;
    error: number;
    retry: number;
};
export interface StreamQuality {
    videoBitrate: number;
    audioBitrate: number;
    videoFPS: number;
    frameHeight: number;
    frameWidth: number;
    videoTransferFPS: number;
}
export interface StreamInfo {
    stream_id: string;
    anchor_id_name: string;
    anchor_nick_name: string;
    extra_info: string;
}
export interface ERRO {
    code: string;
    msg: string;
}
export declare const MINIUM_HEARTBEAT_INTERVAL = 3000;
export declare const ENUM_STREAM_UPDATE_CMD: {
    added: number;
    deleted: number;
    updated: number;
};
export declare const SERVER_ERROR_CODE = 10000;
export declare const MIXSTREAM_ERROR_CODE = 10000;
export interface WaitingInfo {
    streamId: string;
    success: Function;
    error: Function;
}
export interface ZegoMediaStreamConstraints {
    audio: boolean;
    audioInput?: string;
    video: boolean;
    facingMode?: string;
    videoInput?: string;
    videoQuality?: QUALITYLEVEL;
    horizontal?: boolean;
    externalCapture?: boolean;
    height?: number;
    frameRate?: number;
    width?: number;
    bitRate?: number | {
        minBitRate: number;
        maxBitRate: number;
    };
    minBitRate?: number;
    maxBitRate?: number;
    audioBitRate?: number;
    externalMediaStream?: MediaStream;
    noiseSuppression?: boolean;
    autoGainControl?: boolean;
    echoCancellation?: boolean;
    channelCount?: number;
}
export interface PublishStreamConstraints {
    height?: number;
    frameRate?: number;
    width?: number;
    minBitRate?: number;
    maxBitRate?: number;
    bitRate?: number | {
        minBitRate: number;
        maxBitRate: number;
    };
    noiseSuppression?: boolean;
    autoGainControl?: boolean;
    echoCancellation?: boolean;
}
export declare enum QUALITYLEVEL {
    low = 1,
    stantard = 2,
    hight = 3,
    custome = 4
}
export declare const PlayStreamState: {
    PLAYING: number;
    NO_PLAY: number;
    PLAY_REQUESTING: number;
};
export declare const PublishStreamState: {
    PUBLISHING: number;
    NO_PUBLISH: number;
    PUBLISH_REQUESTING: number;
};
export interface MediaStreamConstraints {
    audio: boolean;
    audioInput?: string;
    video: boolean;
    facingMode?: string;
    videoInput?: string;
    videoQuality?: QUALITYLEVEL;
    horizontal: boolean;
    externalCapture?: boolean;
    height?: number;
    frameRate?: number;
    width?: number;
    bitRate?: number | {
        minBitRate: number;
        maxBitRate: number;
    };
    minBitRate?: number;
    maxBitRate?: number;
    audioBitRate?: number;
    externalMediaStream?: MediaStream;
    noiseSuppression?: boolean;
    autoGainControl?: boolean;
    echoCancellation?: boolean;
    channelCount?: number;
}
export interface DeviceInfo {
    label: string;
    deviceId: string;
}
export declare const ENUM_SIGNAL_SUB_CMD: {
    none: number;
    joinLiveRequest: number;
    joinLiveResult: number;
    joinLiveInvite: number;
    joinLiveStop: number;
};
export declare const ENUM_PUSH_SIGNAL_SUB_CMD: {
    none: number;
    pushJoinLiveRequest: number;
    pushJoinLiveResult: number;
    pushJoinLiveInvite: number;
    pushJoinLiveStop: number;
};
export interface ChargeInfo {
    is_publishing: number;
    play_stream_resolution_infos: Array<ResolutionInfo>;
    play_max_audio_bitrate: number;
}
export interface ResolutionInfo {
    video_width: number;
    video_height: number;
    count: number;
}
export interface ChargeInfos {
    itemtype: "ChargeInfos";
    timestamp_begin: number;
    timestamp_end: number;
    timestamp_diff_flag: number;
    timestamp_diff: number;
    infos: Array<ChargeInfo>;
}
export interface ChatInfo {
    id_name: string;
    nick_name: string;
    role: number;
    msg_id: string;
    msg_category: number;
    msg_type: number;
    msg_content: string;
    send_time: number;
}
export interface UserInfo {
    action: 1 | 2;
    idName: string;
    nickName: string;
    role: 1 | 2;
    loginTime: string;
}
export interface MessageInfo {
    idName: string;
    nickName: string;
    messageId: string;
    category: number;
    type: number;
    content: string;
    time: number;
}
export interface AudioMixConfig {
    loop?: boolean;
    playTime?: number;
    replace?: boolean;
    streamId: string;
    effectId: number;
}
export interface CdnPushConfig {
    type: "addpush" | "delpush" | "clearpush";
    appSecret?: string;
    streamId: string;
    pushUrl: string;
}
export interface MixStreamConfig {
    outputStreamId: string;
    outputUrl: string;
    outputBitrate: number;
    outputFps: number;
    outputWidth: number;
    outputHeight: number;
    streamList: {
        streamId: string;
        top: number;
        left: number;
        bottom: number;
        right: number;
    }[];
    outputAudioConfig?: number;
    outputAudioBitrate?: number;
    outputAudioChannels?: number;
    outputBgColor?: number;
    outputBgImage?: string;
    extraParams?: any;
}
export declare enum ENUM_PLAY_SOURCE_TYPE {
    auto = 0,
    ultra = 1
}
export declare enum ENUM_BROADCASTER_STATUS {
    stop = 0,
    start = 1
}
export declare enum ENUM_DISPATCH_TYPE {
    cdn = 0,
    ultra = 1,
    customUrl = 2
}
export type ZegoVideoDecodeType = "VP8" | "H264" | "H265" | "VP9";
export type PlayOption = {
    playType?: "audio" | "video" | "all";
    streamParams?: string;
    cdnUrl?: string;
    videoDecodeType?: ZegoVideoDecodeType;
};
export declare enum E_CLIENT_TYPE {
    ClientType_None = 0,
    ClientType_H5 = 1,
    ClientType_SmallPragram = 2,
    ClientType_Webrtc = 3
}
export interface ZegoErro {
    code: number | string;
    msg: string;
}
export interface ZegoMediaStreamAudioDestinationNode extends AudioNode {
    readonly stream: MediaStream;
}
export interface ZegoAudioContext extends AudioContext {
    createMediaStreamDestination(): ZegoMediaStreamAudioDestinationNode;
}
export declare enum ZegoVideoViewType {
    Local = 0,
    Remote = 1
}
export interface ZegoEffectsBeautyParam {
    whitenIntensity: number;
    rosyIntensity: number;
    smoothIntensity: number;
    sharpenIntensity: number;
}
export declare enum ZegoVideoSourceType {
    None = 1,
    Camera = 2,
    Custom = 3,
    MainPublishChannel = 4,
    Player = 5,
    ScreenCapture = 6
}
export type sourceType = "none" | "camera" | "screen";
export declare enum ZegoAudioSourceType {
    Default = 1,
    Custom = 2,
    MediaPlayer = 3,
    None = 4,
    Microphone = 5,
    MainPublishChannel = 6,
    ScreenCapture = 7
}
export declare const enum ZegoDeviceType {
    Unknown = 0,
    Camera = 1,
    Microphone = 2,
    Speaker = 3,
    AudioDevice = 4,
    AudioSession = 5
}
export declare const enum ZegoDeviceExceptionType {
    Unknown = 0,
    Generic = 1,
    InvalidId = 2,
    PermissionNotGranted = 3,
    ZeroCaptureFps = 4,
    DeviceOccupied = 5,
    DeviceUnplugged = 6,
    RebootRequired = 7,
    MediaServicesWereLost = 8,
    SiriIsRecording = 9,
    SoundLevelTooLow = 10,
    MagneticCase = 11,
    AudioSessionDeactive = 12,
    AudioSessionCategoryChange = 13
}
export declare const enum ZegoAudioDataCallbackBitMask {
    Captured = 1,
    Playback = 2,
    Mixed = 4,
    Player = 8
}
export interface ZegoAudioFrameParam {
    channel: number;
    sampleRate: number;
}
export declare const enum ZegoExperimentalAPI {
    onRecvRoomChannelMessage = "liveroom.room.on_recive_room_channel_message",
    sendRoomChannelMessage = "liveroom.room.send_room_channel_message",
    onSendRoomChannelMessage = "liveroom.room.on_send_room_channel_message",
    enableUserCountUpdate = "liveroom.room.enable_user_count_update",
    onUserCountUpdate = "liveroom.room.on_user_count_update"
}
export interface ZegoEngineConfig {
    unregister_sei_filter?: string;
    emulation_prevention_byte?: string;
    av_retry_time?: string;
    room_retry_time?: string;
    switch_room_not_stop_play?: string;
    open_rtc_v2?: string;
}
export declare const enum ZegoExpressRemoteDeviceState {
    Open = 0,
    GenericError = 1,
    InvalidID = 2,
    NoAuthorization = 3,
    ZeroFPS = 4,
    InUseByOther = 5,
    Unplugged = 6,
    RebootRequired = 7,
    SystemMediaServicesLost = 8,
    Disable = 9,
    Mute = 10,
    Interruption = 11,
    InBackground = 12,
    MultiForegroundApp = 13,
    BySystemPressure = 14,
    NotSupport = 15
}
export declare const enum ZegoRemoteDeviceState {
    /** 一般性错误 */
    GenericError = -1,
    /** 无效设备 ID */
    InvalidID = -2,
    /** 没有权限 */
    NoAuthorization = -3,
    /** 采集帧率为0 */
    ZeroFPS = -4,
    /** 设备被占用 */
    InUseByOther = -5,
    /** 设备未插入 */
    Unplugged = -6,
    /** 需要重启系统 */
    RebootRequired = -7,
    /** 媒体服务无法恢复 */
    SystemMediaServicesLost = -8,
    /** 没有错误 */
    Open = 0,
    /** 禁用 */
    Disable = 2,
    /** 屏蔽采集 */
    Mute = 3,
    /** 中断 */
    Interruption = 4,
    /** 在后台 */
    InBackground = 5,
    /** 前台有多个 APP 运行 */
    MultiForegroundApp = 6,
    /** 系统压力过大 */
    BySystemPressure = 7
}
