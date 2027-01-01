import React,{useRef,useState} from 'react';
import {authInputError,type AuthMode} from '../src/onboarding-policy';
import {supabase,useAuth} from '../src/auth';
import {OtpRecovery} from '../src/otp-recovery-ui';
import {Screen,Title,Body,Field,Button,Card} from '../src/ui';
export default function SignIn(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[repeat,setRepeat]=useState(''),[mode,setMode]=useState<AuthMode>('signin'),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const {error}=useAuth(),locked=useRef(false);
 function changeMode(next:AuthMode){if(locked.current)return;setMode(next);setPassword('');setRepeat('');setMessage('');}
 async function submit(){
  if(!supabase||locked.current||mode==='reset')return;
  const validation=authInputError(mode,email,password,repeat);if(validation){setMessage(validation);return;}
  locked.current=true;setBusy(true);setMessage('');
  try{const credentials={email:email.trim(),password},result=mode==='signup'?await supabase.auth.signUp({...credentials,options:{emailRedirectTo:'zenith://sign-in'}}):await supabase.auth.signInWithPassword(credentials);if(result.error)throw result.error;if(mode==='signup'&&!result.data.session)setMessage('Check your email to confirm your account, then return and sign in.');}
  catch{setMessage('Could not complete authentication. Check your details and connection, then try again.');}finally{locked.current=false;setBusy(false);}
 }
 if(mode==='reset')return <Screen><Body muted>ZENITH · ACCOUNT RECOVERY</Body><Title>A new beginning.</Title><OtpRecovery initialEmail={email} onCancel={()=>changeMode('signin')} onComplete={()=>{changeMode('signin');setMessage('Password updated. Sign in with your new password.');}}/></Screen>;
 return <Screen><Body muted>ZENITH · DISCOVER / DO / DOCUMENT</Body><Title>Life, well lived.</Title><Body>Discover experiences, make room for them, and remember what matters.</Body><Card><Title>{mode==='signup'?'Create account':'Welcome back'}</Title><Field accessibilityLabel="Email address" placeholder="Email address" keyboardType="email-address" autoCapitalize="none" autoComplete="email" value={email} onChangeText={setEmail} autoCorrect={false} maxLength={254} editable={!busy}/><Field accessibilityLabel="Password" placeholder="Password" secureTextEntry autoCapitalize="none" autoComplete={mode==='signup'?'new-password':'current-password'} value={password} onChangeText={setPassword} editable={!busy}/>{mode==='signup'&&<Field accessibilityLabel="Confirm password" placeholder="Confirm password · at least 8 characters" secureTextEntry autoCapitalize="none" autoComplete="new-password" value={repeat} onChangeText={setRepeat} editable={!busy}/>}{!!(message||error)&&<Body>{message||error}</Body>}<Button label={busy?'Please wait…':mode==='signup'?'Create account':'Sign in'} disabled={!supabase||busy||!email.trim()||!password} onPress={()=>void submit()}/><Button secondary disabled={busy} label={mode==='signup'?'Already have an account? Sign in':'New here? Create an account'} onPress={()=>changeMode(mode==='signup'?'signin':'signup')}/><Button secondary disabled={busy} label="Forgot password?" onPress={()=>changeMode('reset')}/></Card></Screen>;
}
