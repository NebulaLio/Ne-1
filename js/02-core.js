/* ============================================================
   簡體 / 繁體切換（離線字表，無外部依賴）
   ============================================================ */

// 必須以整詞處理的音樂術語／音譯名（簡體, 繁體）
const LANG_PHRASES = [
  ["属弗里几亚", "屬弗里吉亞"],
  ["属弗里吉亚", "屬弗里吉亞"],
  ["弗里几亚", "弗里吉亞"],
  ["弗里吉亚", "弗里吉亞"],
  ["超洛克里亚", "超洛克里亞"],
  ["洛克里亚", "洛克里亞"],
  ["混合利底亚", "混合利底亞"],
  ["多利亚", "多利亞"],
  ["利底亚", "利底亞"],
  ["伊奥尼亚", "伊奧尼亞"],
  ["艾奥利亚", "艾奧利亞"],
  ["乌克丽丽", "烏克麗麗"],
  ["尤克里里", "烏克麗麗"],
  ["帕勒斯替那", "帕勒斯替那"],
  ["圭多·达雷佐", "圭多·達雷佐"],
  ["格里高利", "葛麗果"],
  ["葛丽果", "葛麗果"],
  ["拿坡里", "拿坡里"],
  ["那不勒斯", "拿坡里"],
  ["特里斯坦", "特里斯坦"],
  ["克里特", "克里特"],
  ["巴里奥斯", "巴里奧斯"],
  ["莫扎特", "莫札特"],
  ["周杰伦", "周杰倫"],
  ["马林巴", "馬林巴"],
  ["干净", "乾淨"],
  ["复兴", "復興"],
  ["复古", "復古"],
  ["恢复", "恢復"],
  ["反复", "反覆"],
  ["重复", "重複"],
  ["复杂", "複雜"],
  ["复合", "複合"],
  ["复拍子", "複拍子"],
  ["复音程", "複音程"],
  ["复调", "複調"],
  ["复节奏", "複節奏"],
  ["复制", "複製"],
  ["制作", "製作"],
  ["制造", "製造"],
  ["定制", "定製"],
  ["绘制", "繪製"],
  ["编制", "編制"],
  ["机制", "機制"],
  ["律制", "律制"],
  ["制音", "制音"],
  ["控制", "控制"],
  ["限制", "限制"],
  ["二进制", "二進位"],
  ["干燥", "乾燥"],
  ["木杆", "木桿"],
  ["木制", "木製"],
  ["极致", "極致"],
  ["松弛", "鬆弛"],
  ["即松", "即鬆"],
  ["轻松", "輕鬆"],
  ["松开", "鬆開"],
  ["放松", "放鬆"],
  ["蓬松", "蓬鬆"],
  ["巴松", "巴松"],
  ["关系", "關係"],
  ["联系", "聯繫"],
  ["系统", "系統"],
  ["体系", "體系"],
  ["系列", "系列"],
  ["日系", "日系"],
  ["系数", "係數"],
  ["标注", "標註"],
  ["注解", "註解"],
  ["备注", "備註"],
  ["注册", "註冊"],
  ["注意", "注意"],
  ["注入", "注入"],
  ["注重", "注重"],
  ["标志", "標誌"],
  ["导出", "匯出"],
  ["精致", "精緻"],
  ["细致", "細緻"],
  ["一致", "一致"],
  ["大致", "大致"],
  ["导致", "導致"],
  ["舍弃", "捨棄"],
  ["取舍", "取捨"],
  ["弓杆", "弓桿"],
  ["摇杆", "搖桿"],
  ["拉杆", "拉桿"],
  ["桥梁", "橋樑"],
  ["骨棱", "骨稜"],
  ["卷帘", "卷簾"],
  ["和弦", "和弦"],
  ["琴弦", "琴弦"],
  ["弦乐", "弦樂"],
  ["按弦", "按弦"],
  ["拨弦", "撥弦"],
  ["勾弦", "勾弦"],
  ["击弦", "擊弦"],
  ["推弦", "推弦"],
  ["扫弦", "掃弦"],
  ["空弦", "空弦"],
  ["揉弦", "揉弦"],
  ["六线谱", "六線譜"],
  ["五线谱", "五線譜"],
];

// 簡體 → 繁體字元對照（以 OpenCC 字表為基礎，覆寫語境預設值）
const S2T_PAIRS = (
  "锕錒锿鎄皑皚嗳噯蔼藹霭靄爱愛嫒嬡碍礙叆靉暧曖瑷璦谙諳鹌鵪铵銨肮骯鳌鰲袄襖媪媼奥奧骜驁鲃䰾钯鈀坝壩罢罷鲅鮁摆擺败敗颁頒钣鈑办辦绊絆帮幫绑綁谤謗镑鎊龅齙宝寶饱飽鸨鴇报報铇鉋鲍鮑鹎鵯贝貝狈狽备備钡鋇惫憊辈輩呗唄贲賁锛錛绷繃镚鏰鲾鰏笔筆币幣毕畢闭閉诐詖哔嗶荜蓽毙斃铋鉍筚篳赑贔滗潷跸蹕边邊笾籩编編鳊鯿贬貶变變缏緶辩辯辫辮标標飑颮骉驫骠驃镖鏢飙飆飚飈镳鑣鳔鰾鳖鱉别別瘪癟宾賓傧儐滨濱缤繽槟檳瑸璸镔鑌濒瀕摈擯殡殯膑臏髌髕鬓鬢饼餅禀稟并並拨撥剥剝钵鉢饽餑驳駁袯襏钹鈸铂鉑鹁鵓馎餺鲌鮊镈鎛钸鈽补補钚鈈财財采採参參骖驂残殘蚕蠶惭慚惨慘䅟穇黪黲灿燦仓倉伧傖沧滄苍蒼鸧鶬舱艙册冊侧側厕廁恻惻测測荝萴层層馇餷锸鍤查査镲鑔诧詫姹奼钗釵侪儕虿蠆觇覘掺摻搀攙婵嬋谗讒禅禪馋饞缠纏蝉蟬镡鐔镵鑱产產浐滻谄諂啴嘽铲鏟阐闡蒇蕆骣驏冁囅忏懺刬剗颤顫伥倀阊閶锠錩鲳鯧肠腸苌萇尝嘗偿償鲿鱨厂廠场場怅悵畅暢钞鈔鼌鼂车車伡俥砗硨彻徹尘塵陈陳谌諶碜磣衬襯龀齔榇櫬谶讖柽檉称稱蛏蟶赪赬撑撐枨棖诚誠铖鋮惩懲骋騁吃喫彨彲鸱鴟痴癡驰馳迟遲齿齒耻恥饬飭炽熾冲衝虫蟲宠寵铳銃俦儔帱幬绸綢畴疇筹籌踌躊雠讎丑醜䝙貙刍芻厨廚锄鋤雏雛橱櫥蹰躕础礎储儲处處绌絀触觸传傳钏釧疮瘡床牀闯闖创創怆愴锤錘䲠鰆纯純唇脣莼蓴鹑鶉绰綽辍輟龊齪词詞辞辭鹚鷀糍餈刾㓨赐賜囱囪苁蓯枞樅葱蔥骢驄聪聰从從丛叢凑湊辏輳撺攛镩鑹蹿躥窜竄缞縗鹾鹺锉銼错錯哒噠达達荙薘鞑韃垯墶跶躂轪軑绐紿骀駘带帶贷貸叇靆单單担擔郸鄲殚殫瘅癉箪簞胆膽掸撣赕賧诞誕弹彈惮憚当當珰璫裆襠铛鐺筜簹挡擋党黨谠讜砀碭垱壋荡蕩档檔鱽魛导導岛島陦隯捣搗祷禱盗盜锝鍀灯燈邓鄧镫鐙䃅磾镝鏑籴糴敌敵涤滌觌覿诋詆递遞谛諦缔締䗖螮颠顛巅巔癫癲点點电電垫墊钿鈿淀澱鲷鯛钓釣窎窵调調铞銱铫銚绖絰谍諜叠疊鲽鰈钉釘顶頂订訂饤飣锭錠丢丟铥銩东東岽崬鸫鶇动動冻凍栋棟胨腖钭鈄斗鬥饾餖窦竇阇闍独獨读讀渎瀆椟櫝牍牘犊犢黩黷笃篤赌賭镀鍍断斷缎緞锻鍛簖籪队隊对對兑兌怼懟吨噸镦鐓趸躉炖燉钝鈍顿頓夺奪铎鐸敚敓缍綞亸嚲饳飿堕墮讹訛锇鋨鹅鵝额額轭軛垩堊恶惡饿餓谔諤腭齶锷鍔鹗鶚颚顎擜㩵鳄鱷诶誒儿兒鸸鴯鲕鮞尔爾迩邇饵餌铒鉺贰貳发發罚罰阀閥珐琺矾礬钒釩烦煩饭飯范範贩販钫鈁鲂魴访訪纺紡飞飛绯緋鲱鯡诽誹废廢费費镄鐨纷紛坟墳豮豶奋奮偾僨愤憤粪糞鲼鱝丰豐风風沣灃沨渢枫楓疯瘋砜碸峰峯锋鋒冯馮讽諷凤鳳缝縫赗賵肤膚麸麩凫鳧绂紱绋紼韨韍辐輻呒嘸抚撫辅輔讣訃妇婦负負驸駙复複赋賦缚縛鲋鮒赙賻鳆鰒钆釓该該赅賅钙鈣盖蓋尴尷秆稈赶趕鳡鱤干幹绀紺赣贛冈岡刚剛纲綱㭎棡钢鋼岗崗杠槓戆戇缟縞镐鎬诰誥锆鋯鸽鴿搁擱阁閣镉鎘个個铬鉻给給亘亙搄揯赓賡鹒鶊縆緪绠綆鲠鯁宫宮龚龔巩鞏贡貢沟溝钩鉤缑緱鞲韝构構诟詬购購够夠觏覯轱軲鸪鴣诂詁钴鈷蛊蠱馉餶鹄鵠毂轂鹘鶻顾顧雇僱锢錮鲴鯝鸹鴰剐剮诖詿挂掛掴摑关關观觀鳏鰥馆館鳤䲘贯貫惯慣掼摜鹳鸛广廣犷獷归歸妫嬀龟龜规規闺閨椝槼鲑鮭鬶鬹轨軌匦匭诡詭刽劊刿劌柜櫃贵貴桧檜椢槶鳜鱖衮袞绲緄辊輥滚滾鲧鯀呙咼埚堝啯嘓锅鍋蝈蟈国國帼幗腘膕馃餜椁槨过過铪鉿还還骇駭顸頇韩韓㘎㘚汉漢闬閈颔頷绗絎颃頏蚝蠔号號颢顥灏灝诃訶纥紇阂閡饸餄龁齕颌頜阖闔鲄魺鹖鶡贺賀鹤鶴恒恆鸻鴴横橫轰轟红紅纮紘闳閎荭葒鸿鴻黉黌唝嗊讧訌糇餱后後鲎鱟鲘鮜轷軤戯戱壶壺鹕鶘浒滸户戶护護沪滬鹱鸌鳠鱯哗譁华華骅驊铧鏵划劃画畫话話桦樺婳嫿怀懷坏壞欢歡环環锾鍰缳繯阛闤镮鐶鹮䴉缓緩奂奐唤喚换換涣渙焕煥痪瘓鲩鯇黄黃锽鍠鳇鰉谎謊㧑撝诙詼挥揮袆褘晖暉翚翬辉輝毁毀汇匯会會讳諱哕噦浍澮绘繪荟薈诲誨烩燴贿賄秽穢缋繢翙翽阓闠颒頮荤葷阍閽浑渾珲琿馄餛诨諢锪鍃伙夥钬鈥货貨获獲祸禍镬鑊讥譏击擊叽嘰饥飢机機玑璣矶磯鸡雞积積缉緝赍齎跻躋齑齏羁羈级級即卽极極辑輯鹡鶺几幾虮蟣挤擠鱾魢计計记記纪紀际際剂劑哜嚌既旣济濟荠薺迹跡继繼觊覬绩績蓟薊霁霽鲚鱭鲫鯽骥驥夹夾浃浹镓鎵郏郟荚莢铗鋏蛱蛺颊頰贾賈钾鉀槚檟价價驾駕戋戔坚堅歼殲间間艰艱监監笺箋缄緘缣縑鲣鰹鹣鶼篯籛鞯韉鳒鰜拣揀枧梘俭儉茧繭捡撿笕筧减減检檢睑瞼裥襉锏鐧简簡谫譾戬戩碱鹼见見饯餞剑劍荐薦贱賤涧澗舰艦渐漸谏諫溅濺践踐鉴鑑键鍵将將浆漿螀螿缰繮鳉鱂讲講奖獎桨槳蒋蔣绛絳酱醬娇嬌浇澆骄驕胶膠鲛鮫䴔鵁鹪鷦侥僥挢撟绞絞饺餃矫矯脚腳铰鉸搅攪缴繳峤嶠轿轎较較阶階疖癤节節讦訐杰傑诘詰洁潔结結颉頡鲒鮚届屆诫誡钅釒仅僅尽盡侭儘卺巹紧緊谨謹锦錦馑饉劲勁进進浕濜荩藎晋晉烬燼赆贐琎璡缙縉觐覲泾涇经經茎莖荆荊惊驚鲸鯨䴖鶄刭剄颈頸净淨弪弳径徑迳逕胫脛痉痙竞競靓靚静靜镜鏡䌹絅颎熲纠糾鸠鳩阄鬮旧舊厩廄鹫鷲驹駒锔鋦䴗鶪举舉榉櫸龃齟讵詎钜鉅剧劇惧懼据據飓颶锯鋸窭窶屦屨鹃鵑镌鐫锩錈绢絹隽雋决決诀訣绝絕觉覺谲譎镢钁军軍钧鈞皲皸鲪鮶馂餕骏駿开開锎鐦凯凱剀剴垲塏恺愷闿闓铠鎧锴鍇忾愾龛龕槛檻阚闞闶閌钪鈧铐銬鲓鮳轲軻疴痾钶鈳颏頦颗顆壳殼课課骒騍缂緙锞錁垦墾恳懇硁硜铿鏗抠摳眍瞘库庫绔絝喾嚳裤褲夸誇㧟擓块塊侩儈郐鄶哙噲狯獪脍膾鲙鱠宽寬髋髖诓誆诳誑邝鄺圹壙纩纊况況旷曠矿礦贶貺亏虧岿巋窥窺骙騤匮匱愦憒溃潰蒉蕢馈饋瞆瞶篑簣聩聵裈褌锟錕鹍鵾鲲鯤阃閫壸壼扩擴阔闊腊臘蜡蠟镴鑞来來俫倈崃崍徕徠涞淶莱萊梾棶铼錸赉賚睐睞赖賴濑瀨癞癩籁籟兰蘭岚嵐拦攔栏欄阑闌蓝藍谰讕澜瀾褴襤斓斕篮籃襕襴镧鑭览覽揽攬缆纜榄欖懒懶烂爛滥濫锒鋃阆閬捞撈劳勞唠嘮崂嶗痨癆铹鐒铑銠涝澇耢耮乐樂鳓鰳饹餎缧縲蔂虆镭鐳诔誄垒壘泪淚类類颣纇厘釐离離骊驪鹂鸝缡縭蓠蘺鲡鱺篱籬礼禮里裡逦邐锂鋰鲤鯉鳢鱧历歷厉厲丽麗励勵呖嚦坜壢沥瀝苈藶枥櫪疠癘隶隸俪儷栎櫟疬癧轹轢郦酈砺礪砾礫莅蒞粝糲蛎蠣跞躒雳靂俩倆奁奩连連帘簾怜憐涟漣莲蓮梿槤联聯裢褳鲢鰱镰鐮敛斂琏璉脸臉裣襝蔹蘞练練炼煉恋戀殓殮链鏈潋瀲凉涼辌輬粮糧两兩唡啢魉魎谅諒辆輛辽遼疗療缭繚鹩鷯钌釕镣鐐猎獵䴕鴷邻鄰临臨辚轔鳞鱗凛凜廪廩懔懍檩檁赁賃蔺藺躏躪灵靈铃鈴鸰鴒棂欞绫綾龄齡鲮鯪岭嶺领領刘劉浏瀏馏餾骝騮飗飀镏鎦鹠鶹镠鏐绺綹锍鋶鹨鷚龙龍咙嚨泷瀧茏蘢昽曨栊櫳珑瓏胧朧眬矓砻礱笼籠聋聾陇隴垄壟垅壠拢攏䁖瞜娄婁偻僂喽嘍溇漊蒌蔞楼樓耧耬蝼螻髅髏嵝嶁搂摟篓簍瘘瘻镂鏤噜嚕撸擼卢盧庐廬芦蘆垆壚泸瀘炉爐栌櫨胪臚轳轤鸬鸕舻艫颅顱鲈鱸卤滷虏虜掳擄硵磠鲁魯澛瀂橹櫓镥鑥陆陸录錄赂賂辂輅渌淥禄祿箓籙辘轆鹭鷺氇氌驴驢闾閭榈櫚吕呂侣侶稆穭铝鋁屡屢缕縷褛褸穞穭虑慮绿綠滤濾娈孌孪孿峦巒挛攣栾欒鸾鸞脔臠滦灤銮鑾乱亂锊鋝抡掄仑侖伦倫囵圇沦淪纶綸轮輪论論啰囉罗羅猡玀脶腡萝蘿逻邏椤欏锣鑼箩籮骡騾镙鏍泺濼络絡荦犖骆駱妈媽马馬犸獁玛瑪码碼蚂螞杩榪祃禡骂罵吗嗎买買荬蕒劢勱迈邁麦麥卖賣脉脈唛嘜鿏䥑霡霢颟顢蛮蠻馒饅瞒瞞鳗鰻满滿螨蟎谩謾缦縵镘鏝铓鋩猫貓牦犛锚錨铆鉚贸貿么麼没沒镅鎇鹛鶥霉黴镁鎂门門扪捫钔鍆闷悶焖燜懑懣们們鹲鸏锰錳梦夢弥彌祢禰猕獼谜謎芈羋觅覓秘祕幂冪谧謐绵綿渑澠缅緬腼靦麺麪鹋鶓缈緲庙廟灭滅缗緡闵閔黾黽闽閩悯憫鳘鰵鸣鳴铭銘谬謬谟謨馍饃麽麼嬷嬤殁歿蓦驀镆鏌谋謀缪繆亩畝钼鉬镎鎿呐吶纳納钠鈉难難馕饢挠撓铙鐃蛲蟯垴堖恼惱脑腦闹鬧讷訥馁餒内內铌鈮鲵鯢拟擬昵暱腻膩鲇鮎鲶鯰辇輦撵攆酿釀鸟鳥茑蔦袅嫋陧隉聂聶啮齧嗫囁镊鑷镍鎳颞顳蹑躡蘖櫱宁寧咛嚀拧擰狞獰苧薴柠檸聍聹泞濘纽紐钮鈕农農侬儂哝噥浓濃脓膿秾穠驽駑钕釹疟瘧傩儺诺諾锘鍩讴謳欧歐殴毆瓯甌鸥鷗呕嘔怄慪沤漚盘盤蹒蹣厐龎庞龐鳑鰟抛拋疱皰赔賠锫錇辔轡喷噴鹏鵬纰紕铍鈹鲏鮍罴羆辟闢䴙鸊骈駢谝諞骗騙缥縹飘飄拼拚贫貧嫔嬪频頻颦顰评評凭憑苹蘋鲆鮃钋釙泼潑颇頗酦醱䥽鏺钷鉕仆僕扑撲镤鏷朴樸谱譜镨鐠铺鋪凄悽栖棲桤榿齐齊脐臍颀頎埼碕骐騏骑騎棋棊蛴蠐锜錡旗旂蕲蘄鲯鯕鳍鰭岂豈启啟绮綺气氣讫訖弃棄碛磧迁遷佥僉钎釺牵牽悭慳铅鉛谦謙签籤骞騫鹐鵮钤鈐钱錢钳鉗潜潛浅淺谴譴缱繾伣俔堑塹椠槧呛嗆戗戧枪槍玱瑲锖錆锵鏘镪鏹强強墙牆嫱嬙蔷薔樯檣抢搶羟羥炝熗跄蹌硗磽跷蹺锹鍬缲繰乔喬侨僑荞蕎桥橋硚礄谯譙鞒鞽诮誚窍竅翘翹窃竊惬愜箧篋锲鍥亲親钦欽骎駸嵚嶔锓鋟寝寢揿撳氢氫轻輕倾傾鲭鯖顷頃请請庼廎庆慶穷窮茕煢䓖藭琼瓊鹙鶖鳅鰍虬虯赇賕巯巰区區岖嶇诎詘驱驅躯軀趋趨麹麴鸲鴝龋齲阒闃觑覷权權诠詮辁輇铨銓鳈鰁颧顴绻綣劝勸阙闕却卻悫愨确確阕闋鹊鵲群羣让讓娆嬈荛蕘饶饒桡橈扰擾绕繞热熱认認讱訒纫紉纴紝轫軔韧韌饪飪驲馹绒絨荣榮嵘嶸蝾蠑镕鎔铷銣颥顬缛縟软軟锐銳闰閏润潤挲挱洒灑钑鈒飒颯萨薩鳃鰓赛賽叁叄毵毿伞傘糁糝馓饊颡顙丧喪骚騷缫繅鳋鰠扫掃涩澀啬嗇铯銫穑穡椮槮杀殺纱紗刹剎铩鎩榝樧鲨鯊厦廈筛篩晒曬删刪姗姍钐釤膻羶闪閃陕陝讪訕椫樿骟騸缮繕赡贍鳝鱔伤傷殇殤觞觴赏賞绱鞝烧燒绍紹赊賒厍厙设設慑懾摄攝滠灄谁誰绅紳诜詵鲹鰺审審谂諗谉讅婶嬸渖瀋肾腎渗滲瘆瘮声聲绳繩圣聖胜勝尸屍师師虱蝨诗詩鸤鳲浉溮狮獅湿溼酾釃䴓鳾鲺鯴饣飠时時识識实實蚀蝕埘塒莳蒔鲥鰣驶駛势勢视視试試饰飾贳貰适適轼軾铈鈰弑弒谥諡释釋寿壽兽獸绶綬书書纾紓枢樞摅攄输輸赎贖属屬术術树樹竖豎数數帅帥闩閂双雙骦驦鹴鸘涚涗税稅顺順说說説說烁爍铄鑠硕碩纟糹丝絲咝噝鸶鷥缌緦蛳螄飔颸厮廝锶鍶饲飼驷駟㧐㩳怂慫耸聳讼訟诵誦颂頌馊餿飕颼锼鎪擞擻薮藪苏蘇稣穌诉訴肃肅骕驌谡謖溯泝鹔鷫虽雖绥綏随隨岁歲谇誶孙孫狲猻荪蓀飧飱损損笋筍蓑簑缩縮唢嗩琐瑣锁鎖铊鉈鿎䃮獭獺鳎鰨挞撻闼闥阘闒台臺抬擡鲐鮐态態钛鈦贪貪摊攤滩灘瘫癱坛壇昙曇谈談锬錟谭譚钽鉭叹嘆汤湯铴鐋镗鏜糖醣傥儻镋钂烫燙涛濤绦絛焘燾韬韜梼檮绹綯讨討铽鋱腾騰誊謄䲢鰧锑銻䴘鷉绨綈缇緹鹈鵜题題鳀鯷体體屉屜靔靝阗闐觍覥条條龆齠鲦鰷粜糶贴貼铁鐵厅廳听聽烃烴铤鋌颋頲铜銅鲖鮦统統恸慟头頭秃禿图圖涂塗钍釷团團抟摶颓頹蜕蛻饨飩鲀魨讬託饦飥捝挩脱脫驮馱驼駝鸵鴕鼍鼉椭橢萚蘀箨籜洼窪娲媧袜襪腽膃弯彎塆壪湾灣纨紈顽頑绾綰万萬网網辋輞鳂鰃韦韋围圍帏幃沩潙违違闱闈涠潿维維潍濰伟偉伪僞纬緯苇葦炜煒玮瑋诿諉韪韙鲔鮪卫衛为為硙磑谓謂猬蝟鳚䲁温溫榅榲辒轀蕰薀輼轀鳁鰮纹紋闻聞阌閿稳穩问問揾搵鹟鶲瓮甕挝撾涡渦莴萵窝窩蜗蝸卧臥龌齷乌烏污汙邬鄔呜嗚诬誣钨鎢无無吴吳芜蕪铻鋙鹀鵐妩嫵庑廡怃憮鹉鵡务務坞塢误誤悮悞骛騖雾霧鹜鶩饻餏牺犧锡錫习習袭襲觋覡鳛鰼玺璽铣銑戏戲屃屓饩餼细細绤綌阋鬩虾蝦侠俠峡峽狭狹硖硤辖轄吓嚇纤纖籼秈莶薟铦銛跹躚锨鍁鲜鮮闲閒贤賢咸鹹挦撏娴嫺衔銜痫癇鹇鷳狝獮显顯险險崄嶮猃獫蚬蜆藓蘚县縣岘峴苋莧现現线線宪憲馅餡缐線羡羨献獻乡鄉芗薌厢廂缃緗骧驤镶鑲详詳响響蚃蠁饷餉飨饗鲞鯗项項枭梟哓嘵骁驍绡綃鸮鴞萧蕭销銷潇瀟箫簫蟏蠨嚣囂晓曉筿篠啸嘯敩斆蝎蠍协協胁脅挟挾谐諧携攜撷擷缬纈写寫泄洩泻瀉绁紲亵褻谢謝䜣訢锌鋅衅釁骍騂饧餳陉陘荥滎钘鈃铏鉶兴興凶兇讻訩汹洶诇詗鸺鵂馐饈绣繡锈鏽吁籲须須顼頊虚虛谞諝媭嬃嘘噓许許诩詡叙敘绪緒续續溆漵轩軒谖諼悬懸选選癣癬绚絢铉鉉镟鏇学學峃嶨泶澩鸴鷽鳕鱈谑謔勋勳埙壎熏燻寻尋询詢浔潯荨蕁桪樳鲟鱘训訓讯訊驯馴逊遜压壓垭埡鸦鴉桠椏鸭鴨铔錏哑啞痖瘂轧軋亚亞讶訝娅婭挜掗氩氬恹懨烟煙阉閹阏閼腌醃讠訁闫閆严嚴岩巖盐鹽阎閻颜顏兖兗俨儼䶮龑厣厴魇魘黡黶鼹鼴厌厭觃覎彦彥砚硯艳豔验驗谚諺滟灩酽釅谳讞餍饜赝贗鸯鴦扬揚阳陽旸暘杨楊炀煬玚瑒飏颺疡瘍钖鍚养養痒癢样樣尧堯肴餚峣嶢轺軺窑窯谣謠摇搖遥遙瑶瑤飖颻鳐鰩药藥钥鑰鹞鷂爷爺铘鋣业業叶葉页頁邺鄴晔曄烨燁谒謁馌饁靥靨医醫祎禕铱銥鹥鷖仪儀诒詒饴飴贻貽遗遺颐頤钇釔舣艤蚁蟻义義亿億忆憶艺藝议議异異呓囈译譯峄嶧怿懌绎繹诣詣驿驛轶軼谊誼勚勩缢縊瘗瘞镒鎰鹝鷊鹢鷁镱鐿阴陰荫蔭骃駰铟銦訚誾银銀龂齗龈齦饮飲隐隱瘾癮慭憖䲟鮣应應莺鶯婴嬰绬緓䓨罃锳鍈嘤嚶撄攖缨纓罂罌樱櫻璎瓔鹦鸚鹰鷹茔塋荧熒莹瑩萤螢营營萦縈溁濚滢瀅蓥鎣潆瀠蝇蠅赢贏颍潁颕頴颖穎瘿癭哟喲佣傭拥擁痈癰镛鏞鳙鱅颙顒咏詠涌湧踊踴鲬鯒优優忧憂犹猶邮郵莸蕕铀鈾游遊鱿魷鲉鮋铕銪诱誘蒏醟纡紆于於余餘欤歟玙璵鱼魚娱娛谀諛馀餘渔漁逾踰觎覦舆輿与與伛傴屿嶼俣俁语語龉齬驭馭妪嫗饫飫郁鬱狱獄钰鈺预預谕諭阈閾鹆鵒滪澦蓣蕷誉譽鹬鷸鸢鳶鸳鴛渊淵鹓鵷贠貟员員园園圆圓缘緣鼋黿辕轅橼櫞远遠愿願约約彟彠岳嶽悦悅钺鉞阅閱跃躍粤粵晕暈蒀蒕氲氳煴熅赟贇云雲匀勻沄澐纭紜郧鄖涢溳筼篔陨隕殒殞运運郓鄆恽惲酝醞愠慍缊縕韫韞韵韻緼縕蕴蘊醖醞藴蘊臜臢杂雜灾災载載傤儎攒攢趱趲暂暫赞贊錾鏨酂酇瓒瓚赃贓驵駔脏髒凿鑿枣棗灶竈皂皁则則择擇泽澤责責啧嘖帻幘箦簀赜賾贼賊鲗鰂谮譖缯繒锃鋥赠贈闸閘铡鍘鲊鮓鲝鮺诈詐咤吒栅柵斋齋债債毡氈谵譫鹯鸇鳣鱣斩斬飐颭盏盞崭嶄辗輾占佔战戰栈棧绽綻张張长長涨漲帐帳胀脹账賬钊釗诏詔赵趙辄輒蛰蟄詟讋谪謫辙轍锗鍺这這鹧鷓贞貞针針侦偵帧幀浈湞桢楨真眞祯禎诊診轸軫缜縝阵陣纼紖鸩鴆赈賑镇鎮争爭征徵峥崢挣掙狰猙钲鉦睁睜铮錚筝箏证證诤諍郑鄭织織栀梔执執职職絷縶跖蹠踯躑纸紙轵軹帜幟质質栉櫛挚摯贽贄轾輊掷擲铚銍鸷鷙滞滯骘騭锧鑕觯觶踬躓终終钟鍾锺鍾肿腫种種众眾诌謅诪譸辀輈鸼鵃赒賙轴軸纣紂㑇㑳㤘㥮绉縐昼晝荮葤皱皺骤驟诛誅诸諸猪豬铢銖槠櫧潴瀦橥櫫烛燭嘱囑瞩矚伫佇纻紵苎苧贮貯驻駐筑築铸鑄专專䏝膞砖磚颛顓转轉啭囀赚賺馔饌妆妝庄莊桩樁装裝壮壯状狀骓騅锥錐坠墜缀綴缒縋赘贅谆諄准準棁梲䦃鐯浊濁诼諑镯鐲兹茲咨諮赀貲资資缁緇谘諮辎輜锱錙镃鎡龇齜鲻鯔渍漬眦眥综綜骔騌踪蹤总總偬傯纵縱疭瘲粽糉邹鄒驺騶诹諏鲰鯫镞鏃诅詛组組钻鑽躜躦缵纘鳟鱒㐷傌㐹㑶㐽偑㑈倲㑔㑯㑩儸㓥劏㓰劃㔉劚㖊噚㖞喎㚯㜄㛀媰㛣㜏㛤孋㟆㠏㟥嵾㡎幓㤽懤㥪慺㧏掆㧰擽㨫㩜㭏椲㭤樢㭴樫㱩殰㱮殨㲿瀇㳔濧㳕灡㳠澾㳡濄㳽瀰㴋潚㶉鸂㶶燶㶽煱㺍獱㻅璯䀥䁻䂵碽䅉稏䇲筴䉤籔䌶䊷䌸縳䌷紬䌺䋙䌻䋚䌼綐䌽綵䌾䋻䌿䋹䍀繿䍁繸䍠䍦䎬䎱鿒鿓䓓薵䓕薳䙌䙡䙓襬䜤鿁䜧䜀䜩讌䞍䝼䞐賰䟢躎䥺釾䥾䥱鿔鎶䦂䥇䦅鐥䦆钁䦶䦛䦷䦟䩄靦䯄騧䯅䯀䲝䱽䲡鰌䲣䱷"
);
const T2S_PAIRS_EXTRA = (
  "錒锕噯嗳鎄锿捱挨皚皑藹蔼靄霭愛爱閡阂嬡嫒曖暧璦瑷礙碍靉叆菴庵諳谙鵪鹌銨铵闇暗骯肮鰲鳌媼媪襖袄奧奥驁骜鈀钯垻坝罷罢鮊鲌壩坝擺摆襬摆敗败頒颁鈑钣闆板絆绊辦办幫帮綁绑謗谤鎊镑齙龅飽饱鴇鸨寶宝報报鉋铇鮑鲍盃杯鵯鹎鉳锫貝贝狽狈備备輩辈鋇钡憊惫唄呗錛锛綳绷繃绷鏰镚鰏鲾筆笔畢毕閉闭詖诐賁贲嗶哔蓽荜鉍铋幣币潷滗篳筚斃毙蹕跸贔赑編编獱㺍邊边鯿鳊籩笾貶贬緶缏辮辫辯辩變变颮飑標标鏢镖飆飙飈飚驃骠鑣镳驫骉錶表鰾鳔鱉鳖別别癟瘪彆别賓宾儐傧濱滨檳槟璸瑸瀕濒繽缤鑌镔擯摈殯殡臏膑髕髌鬢鬓稟禀餅饼並并併并幷并剝剥缽钵鉢钵撥拨餑饽鮁鲅鈸钹鉑铂蔔卜駁驳襏袯鎛镈餺馎鵓鹁鈽钸補补佈布鈈钚財财纔才寀采採采綵彩埰采參参叄叁驂骖殘残慚惭蠶蚕慘惨穇䅟黲黪摻掺燦灿倉仓傖伧滄沧蒼苍艙舱鶬鸧冊册側侧厠厕廁厕惻恻測测萴荝筴䇲嵾㟥層层鍤锸餷馇鑔镲奼姹詫诧釵钗儕侪齜龇蠆虿覘觇鉆钻攙搀嬋婵禪禅蟬蝉纏缠讒谗鑱镵饞馋剗刬產产産产剷铲滻浐嘽啴蕆蒇諂谄鏟铲闡阐囅冁懺忏顫颤倀伥錩锠閶阊鯧鲳萇苌腸肠嘗尝償偿嚐尝鱨鲿場场廠厂悵怅瑒玚暢畅鈔钞鼂鼌車车俥伡硨砗徹彻縝缜陳陈塵尘諶谌磣碜齔龀櫬榇襯衬讖谶湞浈稱称撐撑赬赪檉柽蟶蛏棖枨誠诚鋮铖懲惩騁骋喫吃鴟鸱癡痴彲彨馳驰遲迟恥耻齒齿飭饬熾炽沖冲衝冲蟲虫寵宠銃铳紬䌷綢绸儔俦幬帱懤㤽薵䓓疇畴籌筹躊踌讎雠醜丑貙䝙齣出芻刍媰㛀廚厨鋤锄雛雏櫥橱躕蹰儲储礎础絀绌處处觸触傳传釧钏瘡疮牀床闖闯創创愴怆錘锤鎚锤鰆䲠純纯脣唇蒓莼蓴莼鶉鹑賰䞐綽绰輟辍齪龊詞词餈糍辭辞鶿鹚鷀鹚賜赐囪囱蓯苁蔥葱樅枞聰聪驄骢從从叢丛湊凑輳辏攛撺躥蹿鑹镩竄窜縗缞鹺鹾躦躜銼锉錯错噠哒達达薘荙躂跶韃鞑墶垯獃呆軑轪帶带紿绐貸贷靆叇單单鄲郸擔担殫殚癉瘅簞箪撣掸膽胆誕诞彈弹憚惮當当噹当璫珰襠裆簹筜鐺铛擋挡黨党讜谠碭砀蕩荡壋垱檔档盪荡魛鱽島岛搗捣導导隯陦擣捣禱祷盜盗燾焘鍀锝燈灯鄧邓鐙镫磾䃅滌涤敵敌鏑镝糴籴覿觌牴抵詆诋遞递締缔諦谛螮䗖顛颠巔巅癲癫點点電电墊垫澱淀彫雕琱雕鯛鲷鵰雕弔吊釣钓銱铞調调窵窎絰绖諜谍鰈鲽疊叠釘钉頂顶訂订飣饤鋌铤錠锭丟丢銩铥東东倲㑈崬岽鼕冬鶇鸫凍冻動动棟栋腖胨鈄钭鬥斗餖饾竇窦闍阇獨独瀆渎櫝椟殰㱩牘牍犢犊讀读黷黩賭赌篤笃鍍镀緞缎鍛锻斷断籪簖兌兑隊队綐䌼對对濧㳔懟怼鐓镦噸吨躉趸鈍钝頓顿燉炖敓敚奪夺鐸铎綞缍嚲亸飿饳墮堕痾疴訛讹鋨锇額额鵝鹅噁恶堊垩軛轭惡恶餓饿諤谔閼阏鍔锷顎颚鰐鳄鶚鹗齶腭鱷鳄誒诶兒儿鮞鲕鴯鸸爾尔餌饵邇迩貳贰鉺铒發发醱酦罰罚閥阀鍅钫琺珐髮发氾泛渢沨煩烦礬矾釩钒汎泛販贩飯饭範范鈁钫魴鲂鰟鳑紡纺訪访飛飞緋绯誹诽費费廢废鯡鲱鐨镄紛纷墳坟豶豮僨偾憤愤奮奋糞粪鱝鲼風风峯峰偑㐽楓枫瘋疯碸砜鋒锋豐丰灃沣馮冯諷讽鳳凤縫缝賵赗膚肤麩麸彿佛紱绂紼绋鳧凫韍韨輻辐鳬凫輔辅嘸呒撫抚訃讣負负婦妇復复複复賦赋駙驸縛缚鮒鲋賻赙鰒鳆釓钆該该賅赅鈣钙蓋盖尷尴桿杆稈秆趕赶鱤鳡紺绀幹干榦干贛赣岡冈剛刚掆㧏棡㭎綱纲鋼钢崗岗槓杠縞缟誥诰鋯锆擱搁鴿鸽鎶鿔閣阁閤合個个箇个鉻铬給给亙亘揯搄緪縆賡赓鶊鹒綆绠鯁鲠宮宫碽䂵龔龚鞏巩貢贡鈎钩溝沟鉤钩緱缑韝鞲夠够詬诟構构覯觏購购軲轱鴣鸪鶻鹘詁诂鈷钴穀谷轂毂餶馉蠱蛊僱雇錮锢鯝鲴顧顾煱㶽颳刮鴰鸹騧䯄剮剐掛挂詿诖摑掴枴拐柺拐關关鰥鳏觀观舘馆館馆貫贯慣惯摜掼鸛鹳廣广獷犷規规媯妫閨闺嬀妫槼椝鮭鲑龜龟歸归鬹鬶軌轨匭匦詭诡貴贵匱匮劊刽劌刿槶椢檜桧瞶瞆櫃柜鱖鳜袞衮滾滚緄绲輥辊鯀鲧咼呙堝埚嘓啯濄㳡鍋锅蟈蝈國国幗帼膕腘槨椁錁锞餜馃過过頦颏還还駭骇頇顸韓韩扞捍閈闬漢汉頷颔絎绗頏颃蠔蚝號号鎬镐顥颢灝灏訶诃紇纥頜颌魺鲄闔阖齕龁覈核鶡鹖賀贺鶴鹤恆恒橫横鴴鸻轟轰紅红紘纮葒荭閎闳鴻鸿黌黉嗊唝訌讧鬨哄餱糇後后鮜鲘鱟鲎軤轷壺壶衚胡餬糊鵠鹄鬍胡鶘鹕滸浒戶户滬沪護护鱯鳠鸌鹱嘩哗華华譁哗鏵铧驊骅畫画畵画話话劃划樺桦嫿婳懷怀壞坏歡欢環环鍰锾繯缳鐶镮闤阛緩缓奐奂喚唤換换渙涣煥焕瘓痪鯇鲩黃黄鍠锽鰉鳇謊谎揮挥暉晖詼诙褘袆撝㧑翬翚輝辉迴回毀毁燬毁譭毁匯汇彙汇會会滙汇賄贿誨诲噦哕殨㱮澮浍薈荟諱讳頮颒燴烩璯㻅穢秽繢缋繪绘翽翙闠阓葷荤閽阍渾浑琿珲餛馄諢诨鍃锪鈥钬夥伙貨货禍祸獲获穫获鑊镬飢饥跡迹嘰叽緝缉賫赍機机璣玑積积擊击磯矶績绩蹟迹雞鸡譏讥饑饥躋跻鷄鸡齎赍齏齑羈羁卽即級级極极輯辑鶺鹡幾几魢鱾擠挤蟣虮紀纪計计記记旣既際际劑剂薊蓟嚌哜濟济薺荠覬觊繼继霽霁鱭鲚驥骥夾夹浹浃傢家鉿铪鎵镓郟郏莢荚蛺蛱餄饸鋏铗頰颊賈贾鉀钾檟槚價价駕驾戔戋姦奸堅坚間间監监箋笺樫㭴緘缄縑缣艱艰鐧锏殲歼鶼鹣鰹鲣韉鞯梘枧揀拣減减筧笕戩戬儉俭撿捡檢检襇裥襉裥瞼睑簡简繭茧謭谫籛篯譾谫鹼碱見见漸渐劍剑澗涧賤贱踐践薦荐諫谏鍵键餞饯濺溅艦舰鑑鉴鑒鉴將将漿浆薑姜殭僵螿螀繮缰韁缰鱂鳉奬奖蔣蒋槳桨獎奖講讲絳绛醬酱嬌娇澆浇膠胶鮫鲛鵁䴔驕骄鷦鹪絞绞腳脚僥侥鉸铰餃饺撟挢矯矫繳缴攪搅敎教較较嶠峤轎轿階阶癤疖訐讦傑杰結结節节詰诘潔洁鮚鲒屆届誡诫釒钅巹卺僅仅盡尽緊紧儘尽錦锦謹谨饉馑勁劲晉晋進进璡琎縉缙濜浕藎荩燼烬覲觐贐赆荊荆涇泾莖茎經经鯨鲸鶄䴖驚惊剄刭頸颈凈净弳弪徑径逕径淨净脛胫痙痉靚靓靜静鏡镜競竞絅䌹熲颎糾纠鳩鸠鬮阄廄厩舊旧鷲鹫鋦锔駒驹侷局鶪䴗榘矩舉举櫸榉齟龃欅榉詎讵鉅巨劇剧據据窶窭鋸锯屨屦颶飓懼惧鎸镌鵑鹃鐫镌捲卷錈锩雋隽絹绢縳䌸決决訣诀絕绝絶绝譎谲覺觉鐝镢钁镢軍军鈞钧皸皲鮶鲪儁俊餕馂駿骏開开鐦锎凱凯剴剀塏垲愷恺鍇锴鎧铠闓闿愾忾龕龛檻槛闞阚鈧钪閌闶銬铐鮳鲓軻轲鈳钶顆颗殼壳緙缂課课騍骒剋克墾垦懇恳齦龈硜硁鏗铿摳抠瞘眍釦扣庫库絝绔褲裤嚳喾誇夸擓㧟塊块儈侩鄶郐噲哙獪狯膾脍鱠鲙寬宽髖髋誆诓誑诳況况貺贶鄺邝壙圹曠旷礦矿纊纩窺窥虧亏巋岿騤骙憒愦潰溃蕢蒉簣篑聵聩饋馈崑昆褌裈錕锟鯤鲲鵾鹍壼壸綑捆閫阃睏困擴扩闊阔臘腊蠟蜡鑞镴來来倈俫崍崃徠徕淶涞萊莱棶梾錸铼睞睐賚赉賴赖瀨濑癩癞籟籁嵐岚藍蓝闌阑襤褴攔拦瀾澜籃篮繿䍀蘭兰斕斓欄栏襴襕灡㳕讕谰懶懒覽览攬揽欖榄纜缆濫滥爛烂鑭镧鋃锒閬阆撈捞勞劳嘮唠嶗崂癆痨鐒铹銠铑澇涝耮耢樂乐鰳鳓餎饹縲缧纍累鐳镭虆蔂誄诔壘垒淚泪類类纇颣稜棱貍狸縭缡離离灕漓蘺蓠孋㛤籬篱驪骊鱺鲡鸝鹂裡里裏里鋰锂禮礼鯉鲤邐逦鱧鳢厤历慄栗蒞莅厲厉勵励曆历歷历癘疠隸隶鎘镉嚦呖壢坜櫟栎瀝沥礪砺藶苈麗丽櫪枥礫砾糲粝蠣蛎儷俪癧疬酈郦躒跞轢轹靂雳倆俩連连漣涟蓮莲奩奁槤梿憐怜褳裢聯联鎌镰簾帘鐮镰鰱鲢璉琏斂敛臉脸襝裣蘞蔹煉炼練练殮殓鍊炼鏈链瀲潋戀恋涼凉樑梁輬辌糧粮兩两啢唡魎魉諒谅輛辆遼辽療疗繚缭鐐镣鷯鹩釕钌鴷䴕獵猎鄰邻臨临轔辚鱗鳞凜凛廩廪懍懔檁檩賃赁藺蔺躪躏淩凌鈴铃綾绫鴒鸰鯪鲮齡龄靈灵欞棂領领嶺岭劉刘瀏浏鎦镏鏐镠飀飗騮骝鶹鹠綹绺鋶锍餾馏鷚鹨龍龙嚨咙瀧泷蘢茏曨昽朧胧櫳栊瓏珑矓眬礱砻籠笼聾聋隴陇壟垄壠垅攏拢瞜䁖婁娄僂偻嘍喽慺㥪漊溇蔞蒌樓楼耬耧螻蝼髏髅嶁嵝摟搂簍篓瘺瘘瘻瘘鏤镂盧卢壚垆廬庐瀘泸蘆芦櫨栌爐炉臚胪艫舻轤轳顱颅鱸鲈鸕鸬鹵卤虜虏滷卤魯鲁擄掳磠硵嚕噜擼撸瀂澛櫓橹氌氇鑥镥彔录陸陆淥渌祿禄賂赂輅辂錄录録录轆辘籙箓鷺鹭閭闾櫚榈驢驴呂吕侶侣屢屡鋁铝褸褛縷缕穭穞綠绿緑绿慮虑濾滤孌娈孿孪巒峦攣挛欒栾臠脔灤滦鑾銮鸞鸾亂乱鋝锊擽㧰掄抡侖仑倫伦圇囵崙仑淪沦綸纶輪轮論论囉啰腡脶羅罗鏍镙儸㑩騾骡玀猡蘿萝邏逻欏椤籮箩鑼锣絡络犖荦駱骆濼泺媽妈嬤嬷馬马瑪玛碼码螞蚂傌㐷獁犸嘜唛榪杩禡祃罵骂駡骂嗎吗買买蕒荬脈脉麥麦勱劢賣卖邁迈霢霡瞞瞒謾谩饅馒顢颟鰻鳗蠻蛮滿满蟎螨縵缦鏝镘鋩铓貓猫氂牦犛牦錨锚鉚铆貿贸麼么沒没鎇镅鶥鹛黴霉鎂镁門门捫扪鍆钔悶闷燜焖懣懑們们懞蒙濛蒙矇蒙鸏鹲錳锰夢梦謎谜彌弥禰祢瀰弥獼猕羋芈祕秘覓觅冪幂謐谧綿绵黽黾緬缅澠渑麪面麫面麵面鶓鹋緲缈廟庙滅灭衊蔑緡缗閔闵閩闽憫悯鰵鳘銘铭鳴鸣謬谬麽么謨谟饃馍歿殁鏌镆驀蓦謀谋繆缪畝亩鉬钼鎿镎吶呐納纳鈉钠錼镎難难饢馕撓挠蟯蛲鐃铙堖垴惱恼腦脑鬧闹訥讷餒馁內内鯢鲵鈮铌擬拟暱昵膩腻鮎鲇鯰鲶輦辇攆撵躎䟢唸念孃娘釀酿鳥鸟嫋袅裊袅蔦茑樢㭤隉陧嚙啮聶聂鎳镍櫱蘖囁嗫齧啮躡蹑鑷镊顳颞苧苎寧宁嚀咛擰拧獰狞薴苧檸柠聹聍濘泞紐纽鈕钮農农儂侬噥哝濃浓燶㶶膿脓穠秾駑驽釹钕瘧疟儺傩諾诺漚沤歐欧毆殴甌瓯謳讴鷗鸥嘔呕慪怄盤盘蹣蹒拚拼龎厐龐庞拋抛皰疱賠赔轡辔噴喷鵬鹏紕纰鈹铍鮍鲏羆罴闢辟鸊䴙駢骈諞谝騙骗飄飘縹缥貧贫頻频嬪嫔顰颦評评憑凭鮃鲆蘋苹鉕钷頗颇潑泼鏺䥽釙钋錇锫撲扑僕仆鏷镤樸朴譜谱鐠镨舖铺鋪铺悽凄淒凄棲栖榿桤慼戚旂旗棊棋碕埼頎颀齊齐錡锜臍脐騎骑騏骐蘄蕲鯕鲯蠐蛴鰭鳍豈岂啓启啟启綺绮氣气訖讫棄弃磧碛袷夹牽牵釺钎僉佥鉛铅慳悭遷迁謙谦簽签鵮鹐騫骞籤签韆千乾干鈐钤鉗钳潛潜蕁荨錢钱淺浅繾缱譴谴俔伣塹堑槧椠縴纤鰜鳒嗆呛戧戗槍枪瑲玱錆锖蹌跄鏘锵強强墻墙嬙嫱薔蔷檣樯牆墙搶抢羥羟鏹镪熗炝磽硗鍬锹蹺跷喬乔僑侨蕎荞橋桥礄硚鞽鞒殻壳誚诮竅窍翹翘譙谯愜惬篋箧鍥锲竊窃欽钦嶔嵚親亲駸骎寢寝鋟锓撳揿氫氢傾倾輕轻頃顷廎庼請请慶庆煢茕窮穷瓊琼藭䓖鞦秋鰌䲡鰍鳅鶖鹙虯虬巰巯賕赇區区詘诎嶇岖趨趋麯曲軀躯麴曲驅驱鴝鸲齲龋闃阒覷觑詮诠輇辁銓铨鰁鳈權权顴颧綣绻勸劝卻却愨悫慤悫確确闋阕闕阙鵲鹊羣群讓让嬈娆蕘荛橈桡饒饶擾扰遶绕繞绕熱热紉纫紝纴訒讱軔轫韌韧飪饪認认馹驲絨绒榮荣嶸嵘鎔镕蠑蝾銣铷顬颥縟缛軟软銳锐鋭锐閏闰潤润挱挲灑洒鈒钑颯飒薩萨鰓鳃賽赛毿毵傘伞糝糁饊馓顙颡喪丧繅缫騷骚鰠鳋掃扫嗇啬銫铯澀涩穡穑槮椮剎刹殺杀紗纱樧榝鎩铩鯊鲨廈厦篩筛釃酾曬晒刪删姍姗柵栅搧扇幓㡎羶膻陝陕閃闪訕讪釤钐樿椫繕缮贍赡鐥䦅騸骟鱔鳝傷伤殤殇觴觞賞赏緔绱鞝绱燒烧紹绍賒赊捨舍厙厍設设懾慑攝摄灄滠紳绅詵诜蔘参鰺鲹審审諗谂嬸婶瀋沈讅谉腎肾滲渗瘮瘆昇升陞升聲声繩绳勝胜聖圣屍尸師师溮浉溼湿獅狮詩诗鉈铊鳲鸤蝨虱鳾䴓濕湿鯴鲺飠饣時时塒埘蒔莳實实蝕蚀識识鰣鲥駛驶視视貰贳勢势弒弑試试軾轼鈰铈飾饰適适諡谥謚谥釋释壽寿綬绶獸兽書书紓纾樞枢輸输攄摅贖赎屬属朮术術术竪竖數数豎竖樹树帥帅閂闩雙双驦骦鸘鹴誰谁涗涚稅税順顺說说説说碩硕爍烁鑠铄糹纟俬私絲丝噝咝廝厮緦缌螄蛳颸飔鷥鸶飼饲駟驷鍶锶鬆松慫怂聳耸訟讼頌颂誦诵蒐搜鎪锼餿馊颼飕擻擞藪薮籔䉤穌稣蘇苏囌苏泝溯訴诉肅肃遡溯潚㴋謖谡驌骕鷫鹔痠酸綏绥雖虽隨随嵗岁歲岁誶谇繸䍁孫孙猻狲蓀荪飱飧筍笋損损簑蓑縮缩嗩唢瑣琐鎖锁獺獭鰨鳎撻挞澾㳠闒阘闥闼臺台颱台駘骀鮐鲐擡抬薹苔檯台鈦钛態态貪贪攤摊灘滩癱瘫墰坛談谈壇坛曇昙錟锬罈坛壜坛譚谭罎坛鉭钽嘆叹歎叹賧赕湯汤劏㓥鏜镗鐋铴醣糖餳饧鎲镋儻傥钂镋燙烫絛绦縧绦濤涛韜韬綯绹檮梼討讨鋱铽謄誊騰腾鰧䲢鷉䴘綈绨緹缇銻锑題题鵜鹈鯷鳀體体屜屉靝靔鈿钿闐阗覥觍鍩锘靦腼條条齠龆鰷鲦糶粜貼贴鐵铁烴烃聽听廳厅頲颋銅铜鮦鲖統统衕同慟恸頭头綉绣禿秃塗涂圖图釷钍團团摶抟糰团頹颓頽颓蛻蜕飩饨魨鲀挩捝託托脫脱飥饦馱驮駝驼鴕鸵鼉鼍橢椭蘀萚籜箨媧娲窪洼膃腽襪袜喎㖞彎弯壪塆灣湾紈纨頑顽翫玩綰绾輓挽萬万網网輞辋瀇㲿鰃鳂韋韦圍围幃帏溈沩違违維维潙沩潿涠磑硙濰潍闈闱偉伟偽伪葦苇椲㭏煒炜瑋玮僞伪緯纬諉诿鮪鲔韙韪為为爲为蝟猬衛卫謂谓餵喂溫温榲榅輼辒轀辒鰛鳁鰮鳁紋纹聞闻閿阌穩稳問问搵揾鶲鹟甕瓮渦涡萵莴窩窝撾挝蝸蜗臥卧齷龌汙污烏乌鄔邬嗚呜誣诬鎢钨吳吴無无蕪芜鵐鹀嫵妩廡庑憮怃鵡鹉務务悞悮塢坞誤误霧雾騖骛鶩鹜餏饻錫锡谿溪釐厘犧牺鸂㶉習习蓆席覡觋襲袭鰼鳛璽玺係系細细綌绤戱戯戲戏餼饩鬩阋繫系蝦虾俠侠峽峡狹狭硤硖轄辖嚇吓秈籼銛铦薟莶鍁锨鮮鲜躚跹纖纤絃弦閑闲閒闲銜衔嫺娴嫻娴撏挦賢贤癇痫鹹咸鷳鹇鷴鹇銑铣險险嶮崄獫猃獮狝蘚藓顯显峴岘莧苋現现羨羡蜆蚬綫线線线憲宪縣县餡馅獻献鄉乡廂厢薌芗緗缃鑲镶驤骧詳详餉饷曏向蠁蚃鮝鲞鯗鲞響响饗飨項项嚮向梟枭綃绡嘵哓銷销蕭萧鴞鸮瀟潇簫箫囂嚣蠨蟏驍骁曉晓篠筿嘯啸斆敩蠍蝎協协挾挟脅胁頡颉諧谐擷撷攜携纈缬寫写洩泄屓屃紲绁褻亵謝谢瀉泻訢䜣鋅锌鐔镡釁衅騂骍陘陉鈃钘滎荥鉶铏倖幸興兴兇凶洶汹訩讻詗诇脩修鵂鸺饈馐銹锈繡绣鏽锈虛虚須须頊顼噓嘘嬃媭諝谞鬚须許许詡诩卹恤敘叙漵溆緒绪續续軒轩諼谖璿璇懸悬選选癬癣絢绚鉉铉鏇旋學学嶨峃澩泶鷽鸴鱈鳕謔谑勛勋塤埙勳勋壎埙燻熏尋寻詢询馴驯噚㖊潯浔樳桪鱘鲟訊讯訓训遜逊埡垭椏桠鴉鸦錏铔鴨鸭壓压啞哑瘂痖亞亚軋轧婭娅掗挜訝讶氬氩稏䅉菸烟煙烟醃腌閹阉懨恹訁讠閆闫閻阎顏颜顔颜嚴严巖岩鹽盐兗兖厴厣龑䶮儼俨鼴鼹魘魇黶黡彥彦覎觃硯砚厭厌諺谚嚥咽贋赝贗赝讌䜩饜餍驗验艷艳釅酽灧滟讞谳豔艳灩滟鴦鸯陽阳揚扬暘旸楊杨煬炀瘍疡鍚钖颺飏養养癢痒樣样堯尧軺轺搖摇遙遥瑤瑶銚铫嶢峣窯窑餚肴謠谣謡谣颻飖鰩鳐葯药藥药鷂鹞鑰钥爺爷釾䥺鋣铘頁页葉叶業业曄晔燁烨鄴邺謁谒饁馌靨靥禕祎銥铱醫医鷖鹥詒诒貽贻飴饴儀仪遺遗頤颐釔钇艤舣蟻蚁異异軼轶義义詣诣勩勚億亿瘞瘗誼谊嶧峄憶忆懌怿縊缢藝艺鎰镒繹绎譯译議议囈呓鐿镱鷁鹢鷊鹝驛驿陰阴蔭荫銦铟駰骃銀银誾訚齗龂飲饮隱隐癮瘾廕荫憖慭鮣䲟緓绬罃䓨鍈锳嬰婴應应嚶嘤攖撄罌罂櫻樱瓔璎鶯莺纓缨鷹鹰鸚鹦塋茔熒荧瑩莹營营縈萦螢萤濚溁瀅滢鎣蓥瀠潆蠅蝇贏赢潁颍穎颖頴颕癭瘿喲哟傭佣擁拥鏞镛鱅鳙癰痈顒颙湧涌詠咏踴踊鯒鲬醟蒏憂忧優优郵邮猶犹遊游鈾铀蕕莸魷鱿鮋鲉銪铕誘诱紆纡於于娛娱魚鱼漁渔諛谀餘余覦觎踰逾歟欤璵玙輿舆俁俣傴伛與与語语鋙铻嶼屿齬龉飫饫馭驭鈺钰預预嫗妪獄狱慾欲澦滪蕷蓣諭谕閾阈禦御癒愈鵒鹆譽誉鷸鹬鬱郁籲吁淵渊鳶鸢鴛鸳鵷鹓貟贠員员園园圓圆緣缘轅辕黿鼋櫞橼遠远願愿約约彠彟悅悦鈅钥粵粤鉞钺閱阅閲阅嶽岳躍跃暈晕蒕蒀氳氲贇赟勻匀紜纭鄖郧雲云溳涢澐沄蕓芸篔筼隕陨殞殒鄆郓惲恽運运慍愠熅煴緼缊縕缊薀蕰醖酝醞酝藴蕴韞韫蘊蕴韻韵紮扎臢臜雜杂災灾載载儎傤攢攒趲趱暫暂贊赞鏨錾酇酂瓚瓒讚赞贓赃髒脏贜赃駔驵臟脏鑿凿棗枣繰缲皁皂譟噪竈灶則则責责嘖啧幘帻擇择澤泽簀箦賾赜賊贼鯽鲫鰂鲗譖谮繒缯鋥锃贈赠吒咤査查閘闸劄札箚札鍘铡鮓鲊鮺鲝詐诈齋斋債债霑沾氈毡譫谵鱣鳣鸇鹯斬斩盞盏嶄崭颭飐輾辗佔占棧栈綻绽戰战驏骣張张長长漲涨帳帐脹胀賬账釗钊詔诏趙赵摺折輒辄蟄蛰謫谪轍辙讋詟鍺锗這这鷓鹧貞贞眞真針针偵侦楨桢禎祯鍼针診诊軫轸陣阵紖纼賑赈鴆鸩鎭镇鎮镇爭争崢峥掙挣猙狰睜睁鉦钲箏筝錚铮鯖鲭癥症幀帧証证諍诤鄭郑證证隻只梔栀織织執执縶絷職职蹠跖躑踯紙纸軹轵徵征輊轾滯滞製制誌志銍铚幟帜摯挚質质緻致擲掷櫛栉贄贽觶觯騭骘躓踬鷙鸷鑕锧終终鈡钟鍾钟鐘钟塚冢腫肿種种眾众衆众週周輈辀賙赒謅诌鵃鸼譸诪軸轴冑胄紂纣晝昼葤荮皺皱縐绉驟骤硃朱誅诛銖铢諸诸豬猪瀦潴櫫橥櫧槠築筑燭烛劚㔉囑嘱矚瞩佇伫紵纻註注貯贮駐驻鑄铸專专膞䏝磚砖顓颛轉转賺赚饌馔囀啭妝妆莊庄裝装樁桩壯壮狀状戇戆錐锥騅骓墜坠綴缀縋缒贅赘諄谆準准梲棁諑诼濁浊鐯䦃鐲镯茲兹貲赀資资緇缁輜辎諮咨錙锱鎡镃鯔鲻眥眦漬渍綜综蹤踪騌骔傯偬總总糉粽瘲疭縱纵鄒邹諏诹鯫鲰騶驺鏃镞組组詛诅鑽钻纘缵鱒鳟㑯㑔㑳㑇㑶㐹㓨刾㘚㘎㜄㚯㜏㛣㠏㟆㥮㤘㩜㨫㩳㧐㩵擜䁻䀥䃮鿎䊷䌶䋙䌺䋚䌻䋹䌿䋻䌾䍦䍠䎱䎬鿓鿒䙡䙌鿁䜤䜀䜧䝼䞍䥇䦂䥑鿏䥱䥾䦛䦶䦟䦷䯀䯅䰾鲃䱷䲣䱽䲝䲁鳚䲘鳤䴉鹮"
);

const S2T_CHARS = {};
const T2S_CHARS = {};
for (let i = 0; i < S2T_PAIRS.length; i += 2) {
  S2T_CHARS[S2T_PAIRS[i]] = S2T_PAIRS[i + 1];
}
for (let i = 0; i < T2S_PAIRS_EXTRA.length; i += 2) {
  T2S_CHARS[T2S_PAIRS_EXTRA[i]] = T2S_PAIRS_EXTRA[i + 1];
}
// 異體字與現代標準繁體字形校正
S2T_CHARS["説"] = "說";
T2S_CHARS["説"] = "说";
S2T_CHARS["即"] = "即";
S2T_CHARS["既"] = "既";
S2T_CHARS["群"] = "群";
S2T_CHARS["真"] = "真";
S2T_CHARS["床"] = "床";
T2S_CHARS["即"] = "即";
T2S_CHARS["既"] = "既";

const LANG_CONVERT_CACHE = new Map();
const LANG_ENTRY_CACHE = new Map();
const LANG_CJK_RE = /[\u3400-\u9fff]/;

function getLangEntries(lang) {
  if (LANG_ENTRY_CACHE.has(lang)) return LANG_ENTRY_CACHE.get(lang);
  const entries = LANG_PHRASES
    .map((pair, i) => [pair[0], pair[1], lang === "zh-HK" ? pair[1] : pair[0], i])
    .sort((a, b) => Math.max(b[0].length, b[1].length) - Math.max(a[0].length, a[1].length));
  LANG_ENTRY_CACHE.set(lang, entries);
  return entries;
}

function convertText(text, lang) {
  if (text == null) return text;
  const source = String(text);
  if (lang === "en") return source;
  if (!source || !LANG_CJK_RE.test(source)) return source;
  const cacheKey = lang + "\u0000" + source;
  const cached = LANG_CONVERT_CACHE.get(cacheKey);
  if (cached !== undefined) return cached;
  let out = source;
  const charMap = lang === "zh-HK" ? S2T_CHARS : T2S_CHARS;
  const placeholders = [];
  const token = (i) => "\uE000" + i + "\uE001";
  // 長詞優先；兩側字形都先佔位，再還原為目標語言寫法
  getLangEntries(lang).forEach((entry) => {
    const fromS = entry[0];
    const fromT = entry[1];
    const to = entry[2];
    const i = placeholders.length;
    placeholders[i] = to;
    out = out.split(fromS).join(token(i));
    if (fromT !== fromS) out = out.split(fromT).join(token(i));
  });
  out = out.replace(/[\u3400-\u9fff]/g, (ch) => charMap[ch] || ch);
  out = out.replace(/\uE000(\d+)\uE001/g, (_, i) => placeholders[Number(i)]);
  if (LANG_CONVERT_CACHE.size > 7000) LANG_CONVERT_CACHE.clear();
  LANG_CONVERT_CACHE.set(cacheKey, out);
  return out;
}

const LANG_SKIP_TAGS = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT"]);
const LANG_ATTRS = ["placeholder", "title", "aria-label"];

function convertElementAttributes(element, lang) {
  if (!element || element.nodeType !== Node.ELEMENT_NODE) return;
  if (element.dataset && element.dataset.noLang !== undefined) return;
  LANG_ATTRS.forEach((attr) => {
    const value = element.getAttribute(attr);
    if (value && /[㐀-䶿一-鿿]/.test(value)) {
      const converted = convertText(value, lang);
      if (converted !== value) element.setAttribute(attr, converted);
    }
  });
  if ((element.tagName === "INPUT" || element.tagName === "TEXTAREA") && typeof element.value === "string") {
    if (/[㐀-䶿一-鿿]/.test(element.value)) {
      const convVal = convertText(element.value, lang);
      if (convVal !== element.value) element.value = convVal;
    }
  }
}

function applyLanguageToRoot(root) {
  if (state.lang === "en") {
    translateEnglishRoot(root);
    return;
  }
  const lang = (state.lang === "zh-CN") ? "zh-CN" : "zh-HK";
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) {
    if (root.nodeValue && /[㐀-䶿一-鿿]/.test(root.nodeValue)) {
      const converted = convertText(root.nodeValue, lang);
      if (converted !== root.nodeValue) root.nodeValue = converted;
    }
    return;
  }
  const scope = root.nodeType === Node.ELEMENT_NODE
    ? root
    : (root.nodeType === Node.DOCUMENT_NODE ? root.body : null);
  if (!scope) return;

  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => {
      if (!node.nodeValue || !/[㐀-䶿一-鿿]/.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
      let el = node.parentElement;
      while (el) {
        if (LANG_SKIP_TAGS.has(el.tagName)) return NodeFilter.FILTER_REJECT;
        if (el.dataset && el.dataset.noLang !== undefined) return NodeFilter.FILTER_REJECT;
        el = el.parentElement;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const textNodes = [];
  let current = walker.nextNode();
  while (current) {
    textNodes.push(current);
    current = walker.nextNode();
  }
  textNodes.forEach((node) => {
    const converted = convertText(node.nodeValue, lang);
    if (converted !== node.nodeValue) node.nodeValue = converted;
  });

  convertElementAttributes(scope, lang);
  const elementWalker = document.createTreeWalker(scope, NodeFilter.SHOW_ELEMENT);
  let el2 = elementWalker.nextNode();
  while (el2) {
    convertElementAttributes(el2, lang);
    el2 = elementWalker.nextNode();
  }
}

function applyLanguage(root = document.body) {
  if (!root || !root.nodeType) return;
  NBL = state.lang === "en" && window.NBL_EN ? window.NBL_EN : NBL_ZH;
  const scope = root.nodeType === Node.DOCUMENT_NODE ? root.body : root;
  const previous = document.documentElement.lang;
  if (languageObserver) languageObserver.disconnect();
  if (state.lang === "en") {
    document.documentElement.lang = "en";
    translateEnglishRoot(scope);
    document.querySelectorAll("[data-lang]").forEach((button) => {
      button.classList.toggle("active", button.dataset.lang === "en");
    });
    const meta = EN_VIEW_META?.[currentViewId];
    document.title = `${meta?.title || "Chord Dictionary"} · Nebula Music Theory`;
  } else {
    if (previous === "en") restoreLanguageOriginals(scope);
    const lang = (state.lang === "zh-CN") ? "zh-CN" : "zh-HK";
    document.documentElement.lang = lang === "zh-HK" ? "zh-Hant" : "zh-Hans";
    applyLanguageToRoot(scope);
    document.querySelectorAll("[data-lang]").forEach((button) => {
      button.classList.toggle("active", button.dataset.lang === lang);
    });
    const meta = VIEW_META[currentViewId] || VIEW_META.dictionary;
    document.title = convertText(`${meta.title} · Nebula 乐理与创作星图`, lang);
  }
  if (els.viewTitle) {
    const meta = VIEW_META[currentViewId] || VIEW_META.dictionary;
    els.viewTitle.textContent = isEnglish() ? EN_VIEW_META[currentViewId]?.title || meta.title : convertText(meta.title, state.lang);
  }
  renderLevelChrome();
  syncAudioToneUI();
  if (languageObserver && document.body) {
    languageObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: LANG_ATTRS,
    });
  }
}

// 動態內容（分頁、測驗、SVG、彈出資訊、屬性與純文字節點）渲染後自動套用語言
let languageObserver = null;
function initLanguageObserver() {
  if (languageObserver) return;
  languageObserver = new MutationObserver((mutations) => {
    const targets = new Set();
    for (const mutation of mutations) {
      if (mutation.type === "characterData" && mutation.target) {
        targets.add(mutation.target);
      } else if (mutation.type === "attributes" && mutation.target) {
        targets.add(mutation.target);
      } else if (mutation.type === "childList") {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.TEXT_NODE) {
            targets.add(node);
          }
        });
      }
    }
    if (!targets.size) return;
    languageObserver.disconnect();
    targets.forEach((node) => {
      const parentEl = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
      if (!parentEl || !parentEl.closest || !parentEl.closest("[data-no-lang]")) {
        applyLanguageToRoot(node);
      }
    });
    languageObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: LANG_ATTRS,
    });
  });
  languageObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: LANG_ATTRS,
  });
}

let audioContext = null;
let masterGain = null;

const state = {
  useFlats: false,
  mode: "major",
  root: 0,
  selectedChordId: "maj7",
  category: "all",
  chordSearch: "",
  phraseStyle: "all",
  styleMode: "jazz",
  lang: "zh-HK",
  darkMode: true,
  playbackMode: "block",
  audioTone: "piano",
  swing: false,
  humanize: true,
  theoryFocus: "chord",
  selectedModeId: "ionian",
  progression: ["I", "vi", "IV", "V"],
  voiceAdjustments: [0, 0, 0, 0],
  voiceExample: "good",
  voiceAValue: null,
  voiceBValue: null,
  voiceVoicingB: null,
  quiz: { total: 0, correct: 0, answer: "", type: "chord", answered: false, grade: 0 },
  quizGrade: 0,
  quizCategory: "all",
  abrsmGrade: 1,
  level: "learner",
  quizTimer: null,
  customPhrases: [],
  scores: [],
  tabBeats: 4,
  tabGrid: [],
  tabCursor: 0,
  theme: "pine",
  tabChordRoot: 0,
  tabChordQuality: "maj",
  tabChordPosition: 0,
  tabTuning: "standard",
  tabCapo: 0,
  tabCompact: false,
  tabDurations: ["q", "q", "q", "q"],
  activeTabDuration: "q",
  scoreTimeSig: "4/4",
  scoreKeySig: "C",
  scoreBpm: 100,
  scoreRepeat: "none",
  scoreMeasureFilter: "all",
  pianoChordRoot: 0,
  pianoChordQuality: "maj",
  pianoVoicingType: "close",
  pianoOctave: 4,
  pianoDuration: "h",
  editingScoreId: null,
};

/* ── 三档解说层级：文本适配与术语翻译 ───────────────────── */
const NBL_ZH = window.NBL;
let NBL = NBL_ZH;

function levelKey() {
  return NBL ? NBL.normalizeLevel(state.level) : "learner";
}

function levelMeta() {
  if (isEnglish()) return EN_LEVEL_META[levelKey()] || EN_LEVEL_META.learner;
  return NBL ? NBL.levelMeta(levelKey()) : { label: "学过乐理", short: "进阶", icon: "✦", tagline: "", desc: "" };
}

function isBeginnerLevel() {
  return levelKey() === "beginner";
}

function isProLevel() {
  return levelKey() === "pro";
}

function uiText(path, vars) {
  return NBL ? NBL.ui(path, levelKey(), vars) : "";
}

function chordLevelText(chord) {
  return NBL ? NBL.chordText(chord.id, levelKey()) : { summary: chord.theory || "", use: chord.function || "", tip: chord.guitar || "" };
}

function modeLevelText(mode) {
  return NBL ? NBL.modeText(mode.id, levelKey()) : { mood: mode.feature || "", use: mode.progression || "", improv: mode.improv || "" };
}

function intervalLevelText(code) {
  return NBL ? NBL.intervalText(code, levelKey()) : { sound: "", use: "" };
}

function levelBadge() {
  const meta = levelMeta();
  return `<span class="level-badge" data-level="${levelKey()}">${meta.icon} ${meta.label}</span>`;
}

const PLAIN_TERM_MAP = [
  ["导向音", "带路的音"],
  ["Guide Tone", "带路的音"],
  ["guide tone", "带路的音"],
  ["声部连接", "几个音怎么接"],
  ["平行五度", "两个声部同方向走五度"],
  ["平行八度", "两个声部同方向走八度"],
  ["三全音", "相差六个半音的两个音"],
  ["张力音", "让声音变紧的音"],
  ["张力", "紧绷感"],
  ["解决", "回到稳定"],
  ["转位", "把最低音换掉"],
  ["配属音阶", "可以配着弹的音阶"],
  ["声部", "每个音的方向"],
  ["功能", "作用"],
  ["级数", "第几级"],
  ["Voicing", "音的排列"],
  ["voicing", "音的排列"],
  ["高叠", "往上叠加"],
  ["延伸音", "往上加的音"],
  ["根音", "基准音"],
  ["省略", "不弹"],
];

function plainTerm(text) {
  let out = String(text == null ? "" : text);
  PLAIN_TERM_MAP.forEach(([from, to]) => {
    out = out.split(from).join(to);
  });
  return out;
}

function levelAware(text, plainText) {
  if (isBeginnerLevel() && plainText) return plainText;
  return text;
}

function refreshLanguage(...nodes) {
  nodes.forEach((node) => {
    if (!node) return;
    try {
      applyLanguageToRoot(node);
    } catch {
      // ignore transient nodes
    }
  });
}

const els = {
  viewTitle: document.getElementById("viewTitle"),
  currentRootLabel: document.getElementById("currentRootLabel"),
  currentRootHint: document.getElementById("currentRootHint"),
  notationToggle: document.getElementById("notationToggle"),
  // replaced by themeSwitch
  playbackModeSelect: document.getElementById("playbackModeSelect"),
  audioToneSelect: document.getElementById("audioToneSelect"),
  swingToggle: document.getElementById("swingToggle"),
  humanizeToggle: document.getElementById("humanizeToggle"),
  modeSelect: document.getElementById("modeSelect"),
  rootStrip: document.getElementById("rootStrip"),
  selectedChordName: document.getElementById("selectedChordName"),
  selectedChordTones: document.getElementById("selectedChordTones"),
  constructionStrip: document.getElementById("constructionStrip"),
  selectedChordAnalysis: document.getElementById("selectedChordAnalysis"),
  selectedChordDetails: document.getElementById("selectedChordDetails"),
  chordGrid: document.getElementById("chordGrid"),
  chordSearch: document.getElementById("chordSearch"),
  pianoVisual: document.getElementById("pianoVisual"),
  fretboardVisual: document.getElementById("fretboardVisual"),
  voicingStrip: document.getElementById("voicingStrip"),
  theoryPanel: document.getElementById("theoryPanel"),
  theoryTabs: document.getElementById("theoryTabs"),
  playChordBtn: document.getElementById("playChordBtn"),
  playArpBtn: document.getElementById("playArpBtn"),
  playScaleUpBtn: document.getElementById("playScaleUpBtn"),
  playScaleDownBtn: document.getElementById("playScaleDownBtn"),
  scaleTitle: document.getElementById("scaleTitle"),
  scaleTones: document.getElementById("scaleTones"),
  degreeTable: document.getElementById("degreeTable"),
  knowledgeGrid: document.getElementById("knowledgeGrid"),
  intervalNoteA: document.getElementById("intervalNoteA"),
  intervalNoteB: document.getElementById("intervalNoteB"),
  intervalOctaveB: document.getElementById("intervalOctaveB"),
  intervalResult: document.getElementById("intervalResult"),
  intervalReference: document.getElementById("intervalReference"),
  playIntervalBtn: document.getElementById("playIntervalBtn"),
  progressionLibrary: document.getElementById("progressionLibrary"),
  progressionPalette: document.getElementById("progressionPalette"),
  progressionLane: document.getElementById("progressionLane"),
  progressionAnalysis: document.getElementById("progressionAnalysis"),
  clearProgressionBtn: document.getElementById("clearProgressionBtn"),
  loadProgressionBtn: document.getElementById("loadProgressionBtn"),
  addCurrentChordBtn: document.getElementById("addCurrentChordBtn"),
  modeGallery: document.getElementById("modeGallery"),
  modeDetail: document.getElementById("modeDetail"),
  voiceChordA: document.getElementById("voiceChordA"),
  voiceChordB: document.getElementById("voiceChordB"),
  voiceWarnings: document.getElementById("voiceWarnings"),
  voiceVisual: document.getElementById("voiceVisual"),
  voiceAdjusters: document.getElementById("voiceAdjusters"),
  visualizeVoiceBtn: document.getElementById("visualizeVoiceBtn"),
  playVoiceBtn: document.getElementById("playVoiceBtn"),
  optimizeVoiceBtn: document.getElementById("optimizeVoiceBtn"),
  phraseFilters: document.getElementById("phraseFilters"),
  phraseList: document.getElementById("phraseList"),
  phraseGuide: document.getElementById("phraseGuide"),
  customPhraseList: document.getElementById("customPhraseList"),
  phraseForm: document.getElementById("phraseForm"),
  phraseTitle: document.getElementById("phraseTitle"),
  phraseStyle: document.getElementById("phraseStyle"),
  phraseProgression: document.getElementById("phraseProgression"),
  phraseNotes: document.getElementById("phraseNotes"),
  tabEditor: document.getElementById("tabEditor"),
  tabPreview: document.getElementById("tabPreview"),
  addTabBeatBtn: document.getElementById("addTabBeatBtn"),
  removeTabBeatBtn: document.getElementById("removeTabBeatBtn"),
  exportTabBtn: document.getElementById("exportTabBtn"),
  clearTabBtn: document.getElementById("clearTabBtn"),
  saveTabBtn: document.getElementById("saveTabBtn"),
  tabTitleInput: document.getElementById("tabTitleInput"),
  rightHandInput: document.getElementById("rightHandInput"),
  leftHandInput: document.getElementById("leftHandInput"),
  pianoTitleInput: document.getElementById("pianoTitleInput"),
  scoreMemoInput: document.getElementById("scoreMemoInput"),
  clearPianoBtn: document.getElementById("clearPianoBtn"),
  exportPianoBtn: document.getElementById("exportPianoBtn"),
  savePianoBtn: document.getElementById("savePianoBtn"),
  voiceCheck: document.getElementById("voiceCheck"),
  savedScores: document.getElementById("savedScores"),
  quizPrompt: document.getElementById("quizPrompt"),
  quizOptions: document.getElementById("quizOptions"),
  quizScore: document.getElementById("quizScore"),
  nextQuizBtn: document.getElementById("nextQuizBtn"),
  quizNotes: document.getElementById("quizNotes"),
  quizGradeTabs: document.getElementById("quizGradeTabs"),
  abrsmGradeTabs: document.getElementById("abrsmGradeTabs"),
  abrsmKnowledgePanel: document.getElementById("abrsmKnowledgePanel"),
  theoryHistoryTimeline: document.getElementById("theoryHistoryTimeline"),
  tabChordRoot: document.getElementById("tabChordRoot"),
  tabChordQuality: document.getElementById("tabChordQuality"),
  tabChordPreview: document.getElementById("tabChordPreview"),
  insertTabChordBtn: document.getElementById("insertTabChordBtn"),
  tabChordQuick: document.getElementById("tabChordQuick"),
  pianoChordRoot: document.getElementById("pianoChordRoot"),
  pianoChordQuality: document.getElementById("pianoChordQuality"),
  insertPianoRightBtn: document.getElementById("insertPianoRightBtn"),
  insertPianoLeftBtn: document.getElementById("insertPianoLeftBtn"),
  toastRegion: document.getElementById("toastRegion"),
  viewLeadText: document.getElementById("viewLeadText"),
  viewCoord: document.getElementById("viewCoord"),
  levelChip: document.getElementById("levelChip"),
  levelChipText: document.getElementById("levelChipText"),
  levelSwitch: document.getElementById("levelSwitch"),
  chordCount: document.getElementById("chordCount"),
  clearChordSearch: document.getElementById("clearChordSearch"),
  navToggle: document.getElementById("navToggle"),
  navClose: document.getElementById("navClose"),
  navOverlay: document.getElementById("navOverlay"),
  sidebar: document.getElementById("sidebar"),
  backToTop: document.getElementById("backToTop"),
  scrollProgress: document.getElementById("scrollProgress"),
  shortcutModal: document.getElementById("shortcutModal"),
  shortcutHelpBtn: document.getElementById("shortcutHelpBtn"),
  closeShortcutBtn: document.getElementById("closeShortcutBtn"),
  topbarEyebrow: document.getElementById("topbarEyebrow"),
};

function noteName(index, useFlats = state.useFlats) {
  return (useFlats ? NOTE_NAMES.flat : NOTE_NAMES.sharp)[mod(index, 12)];
}

function noteToPitch(note, octave = 4) {
  const cleaned = String(note).trim().replace(/[^A-Ga-g#b0-9]/g, "");
  if (!cleaned) return null;
  const match = cleaned.match(/^([A-Ga-g])([#b]?)(-?\d+)?$/);
  if (!match) return null;
  const letter = match[1].toUpperCase();
  const accidental = match[2] || "";
  const parsedOctave = match[3] !== undefined ? Number(match[3]) : octave;
  const name = `${letter}${accidental}${parsedOctave}`;
  if (AUDIO_REFERENCE[name] !== undefined) return AUDIO_REFERENCE[name];
  const pitchClassMap = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pc = pitchClassMap[letter] + (accidental === "#" ? 1 : accidental === "b" ? -1 : 0);
  return 12 * (parsedOctave + 1) + mod(pc, 12);
}

function pitchToFrequency(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showToast(message, tone = "success") {
  if (!els.toastRegion) return;
  while (els.toastRegion.children.length >= 3) {
    els.toastRegion.firstElementChild.remove();
  }
  const toast = document.createElement("div");
  toast.className = `toast ${tone}`;
  toast.setAttribute("role", "status");
  const icon = document.createElement("span");
  icon.className = "toast-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = tone === "success" ? "✦" : tone === "error" ? "⚠" : "✧";
  const text = document.createElement("span");
  text.className = "toast-text";
  text.textContent = convertText(message, state.lang);
  const close = document.createElement("button");
  close.className = "toast-close";
  close.type = "button";
  close.setAttribute("aria-label", "关闭提示");
  close.textContent = "✕";
  toast.append(icon, text, close);
  els.toastRegion.appendChild(toast);
  let timer = 0;
  const dismiss = () => {
    window.clearTimeout(timer);
    toast.classList.remove("visible");
    window.setTimeout(() => toast.remove(), 260);
  };
  close.addEventListener("click", dismiss);
  window.requestAnimationFrame(() => toast.classList.add("visible"));
  timer = window.setTimeout(dismiss, 2800);
}

function mod(n, m) {
  return ((n % m) + m) % m;
}

function safeFileName(name) {
  return String(name || "樂譜").replace(/[\\/:*?"<>|]/g, "_").trim().slice(0, 80) || "樂譜";
}

function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
