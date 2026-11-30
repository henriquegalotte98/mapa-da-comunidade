import {randomBytes,scryptSync} from 'node:crypto';
import readline from 'node:readline';
if(!process.stdin.isTTY)throw new Error('Execute em um terminal interativo para digitar a senha sem exibi-la.');
process.stdout.write('Senha institucional (mínimo 12 caracteres): ');readline.emitKeypressEvents(process.stdin);process.stdin.setRawMode(true);let password='';
process.stdin.on('keypress',(text,key)=>{if(key.ctrl&&key.name==='c')process.exit(1);if(key.name==='return'){process.stdin.setRawMode(false);process.stdin.pause();if(password.length<12){console.error('\nUse pelo menos 12 caracteres.');process.exit(1);}const salt=randomBytes(16).toString('hex');console.log('\nINSTITUTION_PASSWORD_HASH='+salt+':'+scryptSync(password,salt,64).toString('hex'));}else if(key.name==='backspace')password=password.slice(0,-1);else if(text&&!key.ctrl)password+=text;});
