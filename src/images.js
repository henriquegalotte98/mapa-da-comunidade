import {Capacitor} from '@capacitor/core';
import {Camera,CameraResultType,CameraSource} from '@capacitor/camera';
import {esc} from './ui.js';
export async function compressImage(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Escolha uma imagem JPG, PNG ou WebP.');if(file.size>5242880)throw new Error('A imagem deve ter até 5 MB.');
 let bitmap;try{bitmap=await createImageBitmap(file);}catch{throw new Error('Não foi possível ler a imagem. Escolha outro arquivo.');}
 const scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();return canvas.toDataURL('image/jpeg',.78);
}
export function imageControls(initial=''){return `<label>Foto</label><div class="photo-box" id="photo-preview">${initial?`<img src="${esc(initial)}" alt="Prévia da foto selecionada">`:'<span>Adicione uma foto para mostrar o que aconteceu</span>'}</div><div class="photo-actions">${Capacitor.isNativePlatform()?'<button type="button" class="button secondary" id="take-photo">Tirar foto</button><button type="button" class="button secondary" id="gallery">Galeria</button>':'<label class="button secondary" for="photo">Escolher imagem</label>'}</div><input class="sr-only" id="photo" type="file" accept="image/jpeg,image/png,image/webp"><small class="muted">JPG, PNG ou WebP · até 5 MB</small>`;}
export function bindImageControls(container,onChange,notify){
 const set=async file=>{const image=await compressImage(file);await onChange(image);container.querySelector('#photo-preview').innerHTML=`<img src="${image}" alt="Prévia da foto selecionada">`;};
 container.querySelector('#photo').onchange=async e=>{if(e.target.files[0])try{await set(e.target.files[0]);}catch(err){notify(err.message);}};
 if(Capacitor.isNativePlatform())for(const [selector,source]of [['#take-photo',CameraSource.Camera],['#gallery',CameraSource.Photos]])container.querySelector(selector).onclick=async()=>{try{const p=await Camera.getPhoto({source,resultType:CameraResultType.DataUrl,quality:80,width:1280,correctOrientation:true});await set(await(await fetch(p.dataUrl)).blob());}catch{notify('Foto não selecionada. Você pode tentar novamente.');}};
}
