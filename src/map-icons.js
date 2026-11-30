import L from 'leaflet';
import {STATUS_META} from './domain.js';
import {esc,icon} from './ui.js';
// Referências futuras podem ser SVG/PNG/WebP locais em public/map-icons.
// A cor continua vinculada ao andamento, independentemente do desenho escolhido.
export function reportPin(report,selected=false){const meta=STATUS_META[report.status]||STATUS_META.Registrado,asset=window.APP_CONFIG.mapIcons?.[report.category];return L.divIcon({className:'custom-pin',html:`<div class="pin pin-${meta.key} ${selected?'selected':''}" style="--pin-color:${meta.color}"><span>${asset&&/^\/map-icons\/[\w./-]+\.(svg|png|webp)$/.test(asset)?`<img src="${esc(asset)}" alt="">`:meta.symbol}</span>${report.following?'<b class="pin-star">★</b>':''}</div>`,iconSize:[34,44],iconAnchor:[17,42]});}
export function disasterPin(){return L.divIcon({className:'disaster-pin',html:`<div>${icon('heart')}</div>`,iconSize:[38,44],iconAnchor:[19,42]});}
