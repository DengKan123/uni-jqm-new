export function typeIsFunction(value) {
    return typeof value === 'function';
}
export class EventManager {
    // private static instance: EventManager;
    constructor() {
        // public static getInstance(): EventManager {
        //   if (!EventManager.instance) {
        //     EventManager.instance = new EventManager();
        //   }
        //   return EventManager.instance;
        // }
        this.handlerListMap = {};
    }
    addEventHandler(listener, callBack) {
        if (!this.handlerListMap[listener]) {
            this.handlerListMap[listener] = [];
        }
        if (!typeIsFunction(callBack)) {
            throw new Error('Params callBack is not a Function');
        }
        if (this.handlerListMap[listener].indexOf(callBack) == -1) {
            this.handlerListMap[listener].push(callBack);
        }
        return true;
    }
    removeEventHandler(listener, callBack) {
        if (!this.handlerListMap[listener]) {
            return false;
        }
        if (callBack) {
            this.handlerListMap[listener] = this.handlerListMap[listener].filter((item) => item !== callBack);
        }
        else {
            this.handlerListMap[listener] = [];
        }
        return true;
    }
    emit(listener, ...args) {
        this.handlerListMap[listener] &&
            this.handlerListMap[listener].forEach((func) => {
                try {
                    // setTimeout(() => {
                    func(...args);
                    // }, 0);
                }
                catch (error) {
                    console.error(`Fail to execute callback of event "${listener}" : ${error}`);
                }
            });
    }
    getCallbackLength(listener) {
        return this.handlerListMap[listener]?.length ?? 0;
    }
}
