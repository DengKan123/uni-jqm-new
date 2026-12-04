export declare function typeIsFunction(value: unknown): value is Function;
export declare class EventManager {
    constructor();
    private handlerListMap;
    addEventHandler(listener: string, callBack: Function): boolean;
    removeEventHandler(listener: string, callBack?: Function): boolean;
    emit(listener: string, ...args: Array<any>): void;
    getCallbackLength(listener: string): number;
}
