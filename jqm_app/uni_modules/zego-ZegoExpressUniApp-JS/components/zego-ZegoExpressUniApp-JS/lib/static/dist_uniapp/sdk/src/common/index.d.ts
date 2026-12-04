import { CdnPushConfig, MixStreamConfig, ZegoErro } from "./zego.entity";
import { ZegoLogger } from "zego-express-engine-webrtc/sdk/src/common/zego.entity";
import { StateCenter } from "./stateCenter";
import { ZegoExpressEngine } from "zego-express-engine-webrtc";
import { ZegoPlayerState } from "zego-express-engine-webrtc/sdk/code/zh/ZegoExpressEntity.web";
import { StreamVideoCenter } from "../webrtc/zego.stream.video";
import { ZegoUser } from "zego-express-engine-webrtc/sdk/code/zh/ZegoExpressEntity.rtm";
import { ZegoRealTimeSequentialDataManager } from "zego-express-engine-webrtc/sdk/code/zh/ZegoExpressDataChannel.web";
interface ZegoRoomConfig {
    maxMemberCount: number;
    isUserStatusNotify: boolean;
    token: string;
}
declare enum ZegoRoomStreamListType {
    Play = 0,
    All = 1
}
export declare class BaseCenter {
    private _zgp_framework?;
    logger: ZegoLogger;
    stateCenter: StateCenter;
    zegoEntity: ZegoExpressEngine;
    zegoWebRTC: any;
    streamVideoCenter: StreamVideoCenter;
    datachannelMap: Map<number, ZegoRealTimeSequentialDataManager>;
    datachannelIndex: number;
    static _handler: (event: string, data: string) => void;
    constructor(_zgp_framework?: string | undefined);
    onApiCallResult(errorCode: number, funcName: string, info: string): void;
    /*********
     *
     * 下面的方法微信和web端实现一样，共用
     *
     *
     * ****/
    createEngineWithProfile(profile: {
        appID: number;
        server: string;
        scenario: number;
    }): void;
    loginRoom(roomID: string, user: ZegoUser, config: ZegoRoomConfig, sucess: Function, fail: Function): void;
    logoutRoom(onresult?: Function, roomID?: string): void;
    switchRoom(fromRoomID: string, toRoomID: string, config: ZegoRoomConfig): void;
    getRoomStreamList(roomID: string, type: ZegoRoomStreamListType): void;
    onBeforeLogoutRoom(): void;
    setUserStateUpdate(update: boolean): void;
    sendCustomCommand(roomID: string, message: string, toUserList: Array<string>, success?: (res: any) => void, error?: (err: any) => void): void;
    sendTransparentMessage(roomID: string, sendMode: number, sendType: number, content: string, recvUserList: any, timeOut: number): Promise<unknown>;
    sendBroadcastMessage(roomID: string, message: string, success?: (res: any, messageID: any) => void, error?: (err: any) => void): void;
    sendBarrageMessage(roomID: string, message: string, success?: (errorCode: any, messageID: any) => void, error?: (err: any) => void): void;
    setRoomExtraInfo(roomid: string, key: string, value: string, success?: (res: any) => void, error?: (err: any) => void): void;
    onRecvReliableMessage(type: string, seq: number, data: string): void;
    sendRelayMessage(type: string, data: string, success: (seq: number) => void, error: (err: ZegoErro, seq: number) => void): void;
    createRealTimeSequentialDataManager(roomID: string): number;
    destroyRealTimeSequentialDataManager(index: number): void;
    startBroadcasting(index: number, streamID: string): void;
    stopBroadcasting(index: number, streamID: string): void;
    sendRealTimeSequentialData(index: number, streamID: string, data: string): void;
    startSubscribing(index: number, streamID: string): void;
    stopSubscribing(index: number, streamID: string): void;
    requestJoinLive(destIdName: string, success: (seq: number) => void, error: (err: ZegoErro, seq: number) => void, resultCallback: (result: boolean, fromUserId: string, fromUserName: string) => void): boolean;
    onRecvJoinLiveRequest(requestId: string, from_userid: string, from_username: string, roomid: string): void;
    inviteJoinLive(destIdName: string, success: (seq: number) => void, error: (err: ZegoErro, seq: number) => void, resultCallback: (result: boolean, fromUserId: string, fromUserName: string) => void): boolean;
    onRecvInviteJoinLiveRequest(requestId: string, from_userid: string, from_username: string, roomid: string): void;
    endJoinLive(destIdName: string, success: (seq: number) => void, error: (err: ZegoErro, seq: number) => void): boolean;
    onRecvEndJoinLiveCommand(requestId: string, from_userid: string, from_username: string, roomid: string): void;
    respondJoinLive(requestId: string, respondResult: boolean, success?: (seq: number) => void, error?: (err: ZegoErro, seq: number) => void): boolean;
    updateMixStream(mixStreamConfig: MixStreamConfig, successCallback: Function, errorCallback: Function): boolean;
    stopMixStream(mixStreamConfig: any, successCallback: Function, errorCallback: Function): boolean;
    publishTarget(cdnPushConfig: CdnPushConfig, success: any, error: any): void;
    updateStreamExtraInfo(streamid: string, extraInfo: string): boolean;
    static getVersion(): any;
    static setEventHandler(handler: (event: string, data: any) => void): void;
    static _emitEvent(methodName: string, data: any): void;
    private changeStream;
    playerStateMap: {
        [key: string]: ZegoPlayerState;
    };
    listen(): void;
    handlePlayerSizeChanged(streamId: string, width: number, height: number): void;
}
export {};
