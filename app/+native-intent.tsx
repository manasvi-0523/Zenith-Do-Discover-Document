import {recoveryCode} from '../src/auth-link';

/** The auth provider consumes the PKCE callback. Navigation only needs the validated route. */
export function redirectSystemPath({path}:{path:string;initial:boolean}){
 if(path.length>2048||/%(?![0-9a-f]{2})/i.test(path))return '/';
 if(/^zenith:\/\/sign-in(?:[/?#]|$)/i.test(path))return recoveryCode(path)?'/sign-in':'/';
 return path;
}
