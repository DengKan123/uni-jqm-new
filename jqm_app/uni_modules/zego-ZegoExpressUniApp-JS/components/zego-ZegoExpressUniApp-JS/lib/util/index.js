export function getPromiseInstance(resolveResult) {
    return new Promise(res => res(resolveResult));
}
export function isNotSupported(apiName) {
    return console.warn(`The "${apiName}" is not supported.`);
}
export function formatObjString(str) {
    try {
        return JSON.parse(str);
    }
    catch (error) {
        return str || {};
    }
}
export function base64Decode(base64Str) {
    const binaryString = atob(base64Str);
    const uint8Array = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
        uint8Array[i] = binaryString.charCodeAt(i);
    }
    return uint8Array;
}
