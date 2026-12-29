import {segment} from './segments.js?v=seg1'

const theme=segment({className:'theme',label:'화면 테마',name:'theme',iconOnly:true,selected:'sun',options:[
 {value:'sun',label:'라이트',icon:'sun'},
 {value:'moon',label:'다크',icon:'moon'}
]})
const directions=[['prev','left'],['up','up'],['down','down'],['next','right']]
const pad=`<div class="part-pad" role="group" aria-label="위계 이동">${directions.map(([key,dir])=>
 `<button type="button" class="tool" data-action="${key}" disabled><i class="kit-icon" data-icon="chevron-${dir}" aria-hidden="true"></i></button>`
).join('')}</div>`

export default `<main class="desk"><div class="kit-shell surround" aria-hidden="true"></div>
<header><div class="brand-area"><button class="brand kit-heading kit-semibold" data-action="home" aria-label="WhatsMadeOf 처음으로"><svg aria-hidden="true" width="32" height="32" viewBox="0 0 34 34"><path d="M17 1 33 9.5 17 18 1 9.5Z" fill="var(--live)"/><path d="M1 13 17 21.5 33 13V18L17 26.5 1 18ZM1 21 17 29.5 33 21V26L17 34 1 26Z" fill="currentColor"/></svg><span>WhatsMadeOf</span></button>
<div class="visits" role="group" aria-label="방문 기록">
<button data-action="back" title="뒤로 가기" aria-label="뒤로 가기" disabled><i class="kit-icon" data-icon="arrow-left" aria-hidden="true"></i></button>
<button data-action="forward" title="앞으로 가기" aria-label="앞으로 가기" disabled><i class="kit-icon" data-icon="arrow-right" aria-hidden="true"></i></button>
</div></div>
<button class="search kit-label" data-action="search" aria-label="제품, 부품, 소재, 기업 검색"><i class="kit-icon" data-icon="search" aria-hidden="true"></i><span>제품, 부품, 소재, 기업 검색</span><kbd>/</kbd></button>
<div class="tools">${theme}<button data-action="help" class="tool " title="도움말" aria-label="도움말"><i class="kit-icon" data-icon="info" aria-hidden="true"></i></button></div></header>
<nav class="kit-nav" aria-label="기본 메뉴" data-face="icon"><a href="#home" data-action="home" aria-label="홈" ><i class="kit-icon" data-icon="home" aria-hidden="true"></i></a><a href="#products" data-action="products" aria-label="제품 탐색" aria-current="page"><i class="kit-icon" data-icon="cube" aria-hidden="true"></i></a><a href="#scenes" data-action="scenes" aria-label="산업 전경" ><i class="kit-icon" data-icon="layers" aria-hidden="true"></i></a><a href="#supply" data-action="supply" aria-label="공급망" ><i class="kit-icon" data-icon="flow" aria-hidden="true"></i></a><a href="#firms" data-action="firms" aria-label="기업 탐색" ><i class="kit-icon" data-icon="building" aria-hidden="true"></i></a><a href="#world" data-action="world" aria-label="세계 교역" ><i class="kit-icon" data-icon="globe" aria-hidden="true"></i></a></nav>
<div id="explorer"><div class="identity"></div>
<section class="kit-card detail"><div class="line"><h2 class="kit-label"><i class="kit-icon" data-icon="flow" aria-hidden="true"></i>부품 정보</h2><button data-action="detail" class="tool flat" title="부품 정보 확대" aria-label="부품 정보 확대"><i class="kit-icon" data-icon="expand" aria-hidden="true"></i></button></div>
<div class="reading"><div class="marked-name"><h3 id="part" class="kit-heading" aria-live="polite" aria-atomic="true"></h3></div>
<div id="models" class="item-chips" role="group" aria-label="모델" hidden></div>
<p id="spec" class="kit-body"></p>
<div id="story"></div>
<p class="part-quantity kit-caption" hidden>수량 <span class="kit-label" id="quantity"></span></p></div>
<div class="attributes">
<div class="place" hidden><span class="kit-caption"><i class="kit-icon" data-icon="ruler" aria-hidden="true"></i>사양</span><span class="kit-label" id="model-spec"></span></div>
<button type="button" class="place"><span class="kit-caption"><i class="kit-icon" data-icon="pin" aria-hidden="true"></i>구조 위치</span><span class="kit-label" id="location"></span></button>
<button class="place" data-action="materials"><span class="kit-caption"><i class="kit-icon" data-icon="layers" aria-hidden="true"></i>소재 <i class="kit-icon" data-icon="chevron-right" aria-hidden="true"></i></span><span id="mats" class="kit-label"></span></button>
</div>
<div class="sources" hidden><h3 class="kit-label" id="maker-title"></h3>
<div id="makers" class="item-chips" role="group" aria-labelledby="maker-title"></div></div></section>
<section class="stage" aria-label="제품 구조도"><div class="line stagehead"><h2 class="kit-label" id="path"></h2>
<button type="button" class="tool drag-mode" data-action="drag" aria-pressed="false" hidden><i class="kit-icon" data-icon="lock" aria-hidden="true"></i></button>
<button type="button" class="tool" id="sgSplit" hidden></button>
<button class="pill kit-label" data-action="overview" aria-label="전체 보기" hidden><i class="kit-icon" data-icon="cube" aria-hidden="true"></i><span>전체 보기</span></button></div>
<div id="model" tabindex="0" role="group" aria-label="제품 구조도"></div>
<div class="line controls"><div class="zoom-keys"><button data-action="out" class="tool " title="축소" aria-label="축소"><i class="kit-icon" data-icon="minus" aria-hidden="true"></i></button><button data-action="in" class="tool " title="확대" aria-label="확대"><i class="kit-icon" data-icon="plus" aria-hidden="true"></i></button><button data-action="reset" class="tool " title="크기와 방향 초기화" aria-label="크기와 방향 초기화"><i class="kit-icon" data-icon="reset" aria-hidden="true"></i></button></div>
<button type="button" class="tool fold-lower" data-action="fold-lower"></button>
${pad}</div></section>
<section class="lower" aria-label="공급망과 연관 품목">
<button class="kit-card map" data-action="route" aria-label="공급망 경로 예시와 관련 기업"><span class="line"><span class="kit-label cap"><i class="kit-icon" data-icon="globe" aria-hidden="true"></i>공급망</span><span class="kit-caption example">경로 예시</span><i class="kit-icon" data-icon="expand" aria-hidden="true"></i></span>
<span class="earth"></span></button>
<section class="kit-card also"><div class="line"><h2 class="kit-label"><i class="kit-icon" data-icon="grid" aria-hidden="true"></i>연관 품목</h2><button data-action="related" class="tool flat" title="연관 품목 더 보기" aria-label="연관 품목 더 보기"><i class="kit-icon" data-icon="expand" aria-hidden="true"></i></button></div><div class="items"></div></section></section>
<aside class="kit-card tray"><div class="line"><h2 class="kit-label"><i class="kit-icon" data-icon="layers" aria-hidden="true"></i>구성 부품 <span class="kit-caption"></span></h2><button class="kit-caption" id="all" data-action="parts">모두 펼치기</button></div>
<div id="tree" aria-label="구성 부품 계층"></div></aside></div><article id="page" hidden></article>
<div id="popup" role="dialog" hidden>
 <div class="picker-search"><i class="kit-icon" aria-hidden="true" data-icon="search"></i>
 <input id="query" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="options" aria-autocomplete="list">
 <button type="button" id="hide" aria-label="목록 닫기"><i class="kit-icon" aria-hidden="true" data-icon="close"></i></button></div>
 <div id="options" role="listbox"></div><p id="empty" class="kit-caption" role="status" hidden>검색 결과가 없습니다.</p>
</div>
<span id="announcement" class="kit-hide" role="status"></span>
<dialog aria-labelledby="heading"><div class="line"><h2 class="kit-heading" id="heading"></h2><button data-action="close" class="tool " title="닫기" aria-label="닫기"><i class="kit-icon" data-icon="close" aria-hidden="true"></i></button></div><div id="inside"></div></dialog>
</main>`
