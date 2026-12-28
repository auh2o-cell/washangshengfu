(()=>{'use strict';
const $=id=>document.getElementById(id),seen=new Set();let revealed=false,queue=[],line=0,done=()=>{},timer=null,full='',immediate=matchMedia('(prefers-reduced-motion: reduce)').matches;
const topics=[
 {name:'它像猫，为什么张着这么大的嘴？',label:'瓦猫的模样',lines:['看这张大嘴，再看看立起的耳朵和圆圆的眼睛。瓦猫借了猫的模样，却不是把寻常家猫原样捏出来。','大口、露出的牙齿，还有夸张的眼睛，让它显得有精神。你可以把它看作民居屋脊上的一位小小守护者。','每只瓦猫也不完全一样。有的朴拙，有的威严，有的亲切。泥土经过不同的手，也就有了不同的神态。']},
 {name:'为什么把瓦猫安放在屋脊上？',label:'屋脊上的守护',lines:['抬头看，瓦猫站在屋脊，和这座屋子相伴。人们借它寄托守护家宅、纳福避邪的愿望。','关于从前的做法，有“谁家的泥，做谁家的猫”的说法：匠人到人家家中，用当地的泥做瓦猫，再安放到屋顶。','这些讲述留着人们对家的牵挂。所谓守护与避邪，是民俗里的美好寄托，并不是瓦猫真的能替人消除灾病。']},
 {name:'同样是瓦猫，为什么模样各不相同？',label:'泥土里的心意',lines:['嘴边的纹样、眼睛的神情、额头和耳朵的线条，都可以细细琢磨。桌上这一只，便有舒展的卷纹和圆圆的刻线眼睛。','有人喜欢古朴，有人喜欢活泼。造型可以变化，但让人一眼认出瓦猫的特点，要留下来。','从屋脊上的瓦猫，到可以摆在手边的小物件，人们希望把这份对生活的祝福留在身旁。']}
];
function stop(){if(timer!==null)clearInterval(timer);timer=null}
function follow(){const s=$('speech');if(s.scrollHeight>s.clientHeight+2)s.scrollTop=s.scrollHeight}
function paint(){stop();full=queue[line];$('speaker').textContent=revealed?'苏龙祥 · 泥人苏':'老者';$('speech').textContent='';$('next').hidden=false;if(immediate){$('speech').textContent=full;follow();return}let n=0;timer=setInterval(()=>{n++;$('speech').textContent=full.slice(0,n);follow();if(n>=full.length)stop()},34)}
function play(lines,after,label){stop();queue=lines;line=0;done=after;$('choices').hidden=true;$('objects').hidden=true;$('progress').textContent=label;paint()}
function choose(label,fn,cls=''){const b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=fn;$('choices').appendChild(b)}
function menu(){stop();$('choices').replaceChildren();$('choices').hidden=false;$('choices').scrollTop=0;$('objects').hidden=false;$('next').hidden=true;$('progress').textContent=`已了解 ${seen.size} / 3 个话题`;$('speech').textContent='你还想问些什么？也可以点点桌上的物件，凑近看看。';choose('听一段瓦猫传说',()=>{if(window.openWamaoLegend)window.openWamaoLegend();else $('legend-dialog').showModal()},'legend-entry');topics.forEach((t,i)=>choose((seen.has(i)?'✓ ':'')+['大嘴的寓意','为何立于屋脊','造型为何不同'][i],()=>play(t.lines,()=>{seen.add(i);menu()},t.label),seen.has(i)?'done':''));if(revealed){choose('您和泥土的故事',story,'quiet')}}
function identity(){revealed=true;play(['我叫苏龙祥，大家叫我“泥人苏”。从小时候跟着长辈接触泥巴，到后来把泥塑当成一辈子的手艺，我一直和这捧泥土打交道。','手艺要传下去，也要让更多人愿意走近它。你可以先听听我和泥土的故事，也可以聊聊瓦猫，或看看桌上的物件。'],menu,'相识 · 泥人苏')}
function story(){play(['小时候看长辈捏瓦猫、做民俗泥塑，自己也跟着玩泥巴。做得久了，就越来越离不开这门手艺。','后来除了收集老瓦猫、整理它们的故事，也尝试做些走进日常生活的小物件，让年轻人愿意看、愿意摸、愿意来学。','研学体验、非遗课堂，还有一家人一起做瓦猫，都是让手艺继续传下去的办法。传承不只在作品里，也在一次次动手之间。'],()=>{menu();$('object-title').textContent='人物小档案 · 苏龙祥';$('object-image').hidden=true;$('object-symbol').hidden=true;$('object-copy').textContent='苏龙祥，1974年出生于云南大理喜洲，人称“泥人苏”，省级非遗泥塑传承人、白族瓦猫泥塑第四代传人。家族四代从事泥塑、面塑，传承逾百年。\n六七岁跟着爷爷接触泥塑，18岁正式入行，1994年开始独立制作。收集老瓦猫与民俗传说，同时探索冰箱贴、首饰、茶具等文创。\n资料记述其从业三十余年，制作泥塑两万三千余件、带出200多位学徒，作品尺寸从两三厘米至接近4米；在喜洲开展研学与非遗课堂，作品曾赴长沙、上海、伦敦等地展出。\n女儿苏悦及女婿也参与制作，将手艺延续至第五代。';$('object-source').textContent='';$('object-dialog').showModal()},'手艺与传承 · 创作对白')}
function reset(){seen.clear();revealed=false;play(['小友，方才进院时，可曾留意屋脊上的那只小兽？','它叫瓦猫。你若不急着走，就在这榕树下歇歇。桌上有照片，也有泥坯，我们慢慢聊。'],identity,'初见 · 榕树下')}
$('next').onclick=()=>{if(timer!==null){stop();$('speech').textContent=full;follow();return}if(line+1<queue.length){line++;paint()}else done()};$('restart').onclick=reset;
function speedLabel(){$('instant').textContent=immediate?'逐字显示：关':'逐字显示：开';$('instant').setAttribute('aria-pressed',String(immediate))}$('instant').onclick=()=>{immediate=!immediate;speedLabel();if(immediate&&timer!==null){stop();$('speech').textContent=full;follow()}};
const items={
 photo:{title:'一张老照片',image:'elder-making-photo.jpg',copy:'照片里，他低着头，一手扶住泥坯，一手拿着工具。手边的瓦猫还没烧制，眉眼已经有了神气。',source:''},
 tile:{title:'一片屋瓦',image:'elder-roof-tile.webp',copy:'弯弯的瓦面，边沿带着细小的磕痕。这样的青灰陶瓦，一片挨着一片，铺成了院里的屋顶。瓦猫就在更高的屋脊上，望着院外。',source:'屋瓦造型示意图，非历史实物照片。'},
 clay:{title:'还没有烧制的泥坯',copy:'泥土可以揉、捏、刻，也需要耐心修整。大口、耳朵、眼睛与身形，都是一点点塑造出来的。\n想体验制作过程，可以听完故事后进入瓦猫工坊。',source:'物件示意，非具体作品或考古实物。'},
 cat:{title:'凑近看看这只瓦猫',image:'elder-wacat-reference.jpg',copy:'看它刻线环绕的圆眼、敞开的大口、露出的牙齿，还有额顶和脸颊舒展开来的纹样。灰陶质感与夸张造型，让它既朴拙又有威仪。',source:'苏龙祥 省级非遗传承人，瓦猫作品原图展示。请勿将这一件作品的形态当作所有瓦猫的固定形态。'}
};
document.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{const key=b.dataset.item,it=items[key];$('object-title').textContent=it.title;$('object-copy').textContent=it.copy;$('object-source').textContent=it.source;$('object-image').hidden=!it.image;$('object-symbol').hidden=!!it.image;if(it.image){$('object-image').src='../assets/images/'+it.image;$('object-image').alt=it.title}else $('object-symbol').className=key;$('object-dialog').showModal()});$('close-object').onclick=()=>$('object-dialog').close();window.addEventListener('pagehide',stop);speedLabel();reset();
})();
