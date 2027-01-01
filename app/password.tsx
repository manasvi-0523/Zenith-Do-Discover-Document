import React from 'react';
import {useRouter} from 'expo-router';
import {useAuth} from '../src/auth';
import {OtpRecovery} from '../src/otp-recovery-ui';
import {Screen,Title,Body} from '../src/ui';
export default function Password(){
 const {session,signOut}=useAuth(),router=useRouter();
 return <Screen><Title>Account security</Title>{session?.user.email?<OtpRecovery key={session.user.id} initialEmail={session.user.email} expectedUserId={session.user.id} onCancel={()=>router.back()} onComplete={signOut}/>:<Body>Sign in with an email account before changing your password.</Body>}</Screen>;
}
