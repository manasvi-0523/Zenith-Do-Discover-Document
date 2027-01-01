import {Alert} from 'react-native';
import {recoveryMessage} from './auth-link';
import React,{useRef,useState} from 'react';
import {supabase,useAuth} from './auth';
import {Screen,Title,Body,Field,Button,Card} from './ui';
export function Recovery(){
 const {signOut}=useAuth(),[password,setPassword]=useState(''),[repeat,setRepeat]=useState(''),[busy,setBusy]=useState(false),[updated,setUpdated]=useState(false),[message,setMessage]=useState('');
 const locked=useRef(false),bearer=useRef('');
 async function save(){
  if(!supabase||locked.current||(!updated&&(password.length<8||password!==repeat)))return;
  locked.current=true;setBusy(true);setMessage('');
  try{
   if(!updated){
    const {data,error:sessionError}=await supabase.auth.getSession();if(sessionError||!data.session)throw new Error('Recovery session expired.');
    bearer.current=data.session.access_token;
    const {error}=await supabase.auth.updateUser({password});if(error)throw error;
    setUpdated(true);setPassword('');setRepeat('');
   }
   const {error}=await supabase.auth.admin.signOut(bearer.current,'global');
   if(error)throw new Error('Password updated, but all-session sign-out could not be confirmed.');
   bearer.current='';await signOut();Alert.alert('Password updated','Sign in again with your new password.');
  }catch(err){setMessage(err instanceof Error&&err.message.startsWith('Password updated')?err.message:recoveryMessage(err,'save'));}finally{locked.current=false;setBusy(false);}
 }
 return <Screen><Title>A new beginning.</Title><Card>{updated?<Body>Password updated. Finish signing out all sessions.</Body>:<><Field accessibilityLabel="New password" placeholder="New password · at least 8 characters" secureTextEntry value={password} onChangeText={setPassword} editable={!busy}/><Field accessibilityLabel="Repeat new password" placeholder="Repeat new password" secureTextEntry value={repeat} onChangeText={setRepeat} editable={!busy}/>{repeat.length>0&&password!==repeat&&<Body>Passwords must match.</Body>}</>}{message&&<Body>{message}</Body>}<Button disabled={busy||(!updated&&(password.length<8||password!==repeat))} label={updated?'Retry all-session sign-out':'Update password'} onPress={()=>void save()}/><Button secondary disabled={busy||updated} label="Cancel & sign out" onPress={()=>{void signOut().catch(()=>setMessage('Could not sign out. Try again.'));}}/></Card></Screen>;
}
