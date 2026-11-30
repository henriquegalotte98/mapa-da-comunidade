import {v2 as cloudinary} from 'cloudinary';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
cloudinary.config({cloud_name:process.env.CLOUDINARY_CLOUD_NAME,api_key:process.env.CLOUDINARY_API_KEY,api_secret:process.env.CLOUDINARY_API_SECRET,secure:true});
const name=process.env.CLOUDINARY_UPLOAD_PRESET||'mapa_comunidade_signed_v1';
try{
 await cloudinary.api.ping();
 let preset;try{preset=await cloudinary.api.upload_preset(name);}catch(e){if((e.http_code||e.error?.http_code)!==404)throw e;}
 if(preset){if(preset.unsigned||!['jpg','png','webp'].every(f=>preset.settings?.allowed_formats?.includes(f)))throw new Error('O preset existente precisa ser assinado e permitir JPG, PNG e WebP.');}
 else await cloudinary.api.create_upload_preset({name,unsigned:false,allowed_formats:['jpg','png','webp'],overwrite:false});
 let env=await readFile('.env','utf8');env=/^CLOUDINARY_UPLOAD_PRESET=.*$/m.test(env)?env.replace(/^CLOUDINARY_UPLOAD_PRESET=.*$/m,'CLOUDINARY_UPLOAD_PRESET='+name):env+'\nCLOUDINARY_UPLOAD_PRESET='+name+'\n';await writeFile('.env',env);
 await mkdir('artifacts',{recursive:true});await writeFile('artifacts/cloudinary-verification.json',JSON.stringify({authenticated:true,signedPreset:name,formats:['jpg','png','webp'],maxBytesValidatedByApplication:5242880,realUploadTested:false},null,2));
 console.log('Cloudinary autenticado e preset assinado configurado: '+name);
}catch(e){console.error('Falha na configuração do Cloudinary:',e.http_code||e.error?.http_code||e.code||e.message);process.exitCode=1;}
