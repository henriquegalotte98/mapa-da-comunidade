import {createApp} from './app.js';
createApp().listen(Number(process.env.PORT||3001),'127.0.0.1',()=>console.log('API local: http://127.0.0.1:'+(process.env.PORT||3001)+'/api/health'));
