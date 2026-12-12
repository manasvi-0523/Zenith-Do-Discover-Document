const path=require('node:path');
const {getDefaultConfig}=require('expo/metro-config');
const config=getDefaultConfig(__dirname);
const escaped=(value)=>value.replace(/[^a-zA-Z0-9:_-]/g,'\\$&');
const blocked=['.npm-cache','artifacts','.expo-cli','dist','dist-verification','verification'];
const previousBlock=config.resolver.blockList;
config.resolver.blockList=[
 ...(Array.isArray(previousBlock)?previousBlock:previousBlock?[previousBlock]:[]),
 ...blocked.map(dir=>new RegExp('^'+path.resolve(__dirname,dir).split(/[\\/]/).map(escaped).join('[\\\\/]')+'(?:[\\\\/].*)?$'))
];
// Local development can use a JS payload on restricted Windows execution hosts.
// The Hermes engine and release bytecode pipeline retain the SDK defaults.
if(process.env.ZENITH_PLAIN_DEV_BUNDLE==='1'){
 const previous=config.server.enhanceMiddleware;
 config.server.enhanceMiddleware=(middleware,server)=>{
  const handler=previous?previous(middleware,server):middleware;
  return (request,response,next)=>{
   if(request.url?.includes('.bundle')&&request.url.includes('dev=true')){
    const url=new URL(request.url,'http://metro.local');
    url.searchParams.delete('transform.bytecode');
    request.url=url.pathname+url.search;
   }
   return handler(request,response,next);
  };
 };
}
module.exports=config;
