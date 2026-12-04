export declare class StateCenter {
    testEnvironment: boolean;
    third_token: string;
    pullLimited: boolean;
    configOK: boolean;
    appid: number;
    userid: string;
    sessionid: string;
    roomid: string;
    token: string;
    role: 1 | 2;
    server: string;
    serverBak: string;
    idName: string;
    nickName: string;
    userStateUpdate: boolean;
    roomCreateFlag: number;
    debugVerbose: boolean;
    streamUpdated: boolean;
    customUrl: Array<string>;
    audioConfig: {
        AEC: boolean;
        AGC: boolean;
        ANS: boolean;
    };
    mediaPlayersMap: Map<string, {
        video: HTMLMediaElement;
        stream: MediaStream;
    }>;
    constructor();
}
