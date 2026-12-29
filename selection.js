// A byline, an attribution in a story and a source for a place do different work.
const decisions={
 crab:[
  ['原作','袁枚把剥蟹的乐趣留给食客。拿这一句读苏州的待客礼数，恰好能读出分歧。苏州是后者的地点。'],
  ['节目线索','王恺把吃蟹的手艺放进了主客关系。这里依据第 512 期节目介绍和时标，保留问题和寻听位置，不把编者的比较算作嘉宾原话。'],
  ['原作','张岱写得出每人几只、分几回煮，读者由此能倒推主人怎样张罗一席。此处借苏州话题读他的蟹会。'],
  ['原作','李渔竟为吃蟹另立历法、另设一笔钱。一个人的偏嗜，在家用账上有了分量。此篇也未指这席在苏州。']],
 lakeCrab:[
  ['原作','黄子云把席间争胜写成玩笑，又留下一个须站在湖东才读得懂的地名。'],
  ['节目线索','王恺讲挑蟹的标准如何变化，可与黄子云席上的较量并读。依据节目分段目录，仅存索引。']],
 huishan:[['原作','苏轼带着茶来试泉。诗里谁带什么、到哪里去，恰能把两样名产从名次里解放出来。']],
 yangxian:[['原作','卢仝把自己的七碗茶一路追问到采茶人。阳羡是茶从哪里来，不能据诗推定他在此饮茶。']],
 guzhu:[['原作','白居易缺席了，正因为缺席，才把两州长官同席写得这样热闹。'],['原作','同在贡茶时节，袁高把目光移到催茶的公文与尚未发芽的茶树上。']],
 lu:[['原作','读张翰，把一尾鱼和归乡的念头放在一起。诗归在张翰名下，吴江取其所思之地。'],['原作','苏轼偏要替贪吃辩护。与张翰对读，能看见后人怎样重写一场辞官。']],
 biluo:[['原作','王应奎记住的是采茶人的衣襟与体温。此篇可读命名传说，不能由此独断茶名的起源。']],
 yinyu:[['原作','袁枚分辨银鱼离水后的时刻，给“鲜”划了一条极短的界线。'],['地方资料','地方史志机构保存了蚕桑与银鱼的传说。可读湖区如何想象物产，不能当作鱼类起源的说明。']],
 xisaishan:[['原作','张志和把鳜鱼、桃花和雨写在一起。西塞山究竟在哪里，须和考证分开读。'],['地名考证','王兆鹏的研究用于辨认西塞山。这里取其地理证据，读鱼的眼光仍来自张志和的词。']],
 ling:[['原作','李日华用距离为一种菱划界。顺着他的话，便可以追问这种菱长到哪里就变了样。'],['作品转引','借小说人物眼中的菱读乡味。未核到小说版本与页码，暂循地方文章转引。']],
 xun:[['地方见闻','文潇记下喝茶与吃面的先后，补足虞山的一段日常。只取这一个观察。']],
 yangshan:[['地方见闻','一位买桃人掂量价钱的回忆，给“好吃”添了家庭开销的尺度。现据转载，原刊待核。']],
 xishan:[['地方见闻','杨忠明从一颗杨梅如何采下、如何留住写起。取其季节记忆，产地与当季供应另核。']],
 bing:[['人物旁证','茅盾是报道里的当事人，执笔者为张卓君。这里只能据报道读他的故乡食事。']],
 ao:[['技艺资料','陈秀英是非遗资料记述的经营者。制作次序有出处，不能把介绍文字当作她的自述。']],
 heye:[['地方见闻','王太生写赏荷时已经想到锅里的粥。留这一笔人与时节的关系，不据此推介店铺。']]
}
function decision(d,i){return d.afar?['原作',d.voices[i].why]:decisions[d.id][i]}
const authored=(d,i)=>decision(d,i)[0]==='原作'
function rationale(d,i){
 const [role,reason]=decision(d,i)
 return `<details class="rationale"><summary>为何收录<small>${role}</small></summary><div>${reason}</div></details>`
}
// Multiple readings must pose a question that a single entry cannot answer.
const trails={
 '杜甫':['从别人的筵席读到自己的果园','长安驼峰 · 成都旧醅 · 戎州春酒 · 夔州园柑'],
 '白居易':['茶认故人，荔枝能等几天？','顾渚贡茶 · 蒙山故旧 · 忠州鲜荔'],
 '孟元老':['城中一日，从哪儿吃起？','果子行 · 寺市 · 御街 · 州桥等七处'],
 '屈大均':['差一处水，差一道工序','顺德鲥鱼 · 增城人面子'],
 '苏轼':['山河怎样下饭？','从眉州的菜种，读到惠州荔枝和儋州的蚝'],
 '袁枚':['“鲜”该在什么时候尝？','一尾银鱼离水，一只河蟹上桌']
}
function contributors(facet){
 const people=[...new Set(all.filter(({d,i})=>authored(d,i)).map(({v})=>v.who))].filter(w=>!trails[w])
 return editorialButton()+desk.collection.teaser('books')+'<h4>循人读图 · 同一个人的不同篇章</h4><p class="standard">循文中所写之地连线。题中地、产地与作者足迹有别。</p>'+
  Object.entries(trails).map(([w,[heading,places]])=>`<button class="authorTrail" data-by="who" data-v="${w}" aria-pressed="${filter?.value===w}"><b>${w}</b><span>${heading}</span><em>${visibleBy(w)} 处</em><small>${places}</small></button>`).join('')+
  '<h4>一篇带路 · 原作署名</h4><p class="standard">这次只选他的一篇。点开风物笺里的「为何收录」，看我们看中了哪一笔。</p>'+
  people.map(w=>facet('who',w)).join('')+'<h4>节目来宾 · 仅存索引</h4>'+facet('who','王恺')+
  '<p class="standard">转引、报道、地名考证和技艺资料，另收在「文献」。其中的当事人不列作作者。</p>'
}
function visibleBy(w){return library.filter(d=>d.voices.some(v=>v.who===w)).length}

const editorialButton=()=>`<button data-act="editorial">人是怎么选的？<small>试读 · 郑培凯的两碗面 ${icon('next')}</small></button>`
function editorial(){
 info(`<div class="casebook">
 <small>选稿手记　·　候选篇目</small>
 <h2>谁的一碗好面？</h2>
 <p>我们先把名字遮起来读一遍。拿掉履历，哪一笔还叫人惦记？再读另一篇，看这个人换了地方，问的问题有没有意思。</p>
 <h3>苏州　·　把一碗面乘上三百六十五</h3>
 <p>郑培凯爱同得兴的白汤枫镇大面，吃着想起谢灵运。朋友们听了，先算一笔账。来苏州一趟，当然值得。要是一年到头天天早上都来呢？</p>
 <p>最动人的是他肯把自己的兴头也写得有点可笑。隔天赶早，头汤赶上了，想要的虾仁、扁尖肉丝还没炒好。锅里有两种时辰。</p>
 <small>${link('https://www.sohu.com/a/816945904_349645','〈苏州人吃头汤面！〉')}　《苏州日报》2016.01.10　A07</small>
 <h3>昆山　·　吃面的人只觉得一个烫</h3>
 <p>讲奥灶面，面、汤、碗得分开讲三遍烫。到了吃面的人嘴边，郑培凯嫌口诀啰唆。倒过来想，厨下要顾到三处，面客才有这一口。后面这个念头，是编者读出来的。</p>
 <small>${link('https://www.sohu.com/a/821836339_349645','〈奥灶面为何叫奥灶面？〉')}　《苏州日报》2016.10.08　A08</small>
 <h3>取舍</h3>
 <p>两篇并读，值得追的是他怎样让讲究碰上日常。先把两篇留作江南早面专题的候选。司机说的书院巷小店未具名，只随文章读。今天哪家店还卖这碗面，另查。</p>
 <small>以上为编者札记。篇名可复制出处。${link('https://iahs.fudan.edu.cn/ry/xswy/zpk.htm','作者与著作资料 · 复旦大学文史研究院')}</small>
 <button class="caseNext" data-act="seeAo">回到图中读昆山的奥灶面 ${icon('arrow')}</button></div>`)
}
