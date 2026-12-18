/* Proofeed · 内容数据。事实均附来源；ev 为证据等级。演示性质的数据在 demo 字段或说明里标注。 */
(function (root) {
var D = {};

D.meta = { name: "Proofeed", note: "", issue: "第 1 期", today: "2026-12-10" };

D.ev = {
  official: "官方",
  report: "报道",
  vendor: "厂商自述",
  tested: "平台实测",
  pending: "待核",
  opinion: "观点"
};

D.roles = [
  { id: "it", name: "企业 IT / 数字化负责人" },
  { id: "biz", name: "工厂或业务负责人" },
  { id: "dev", name: "开发者 / 创业者" },
  { id: "creator", name: "自媒体 / 内容创作者" },
  { id: "investor", name: "投资人" },
  { id: "student", name: "学生 / 求职者" }
];
D.inds = [
  { id: "mfg", name: "制造业" },
  { id: "soe", name: "能源与央国企" },
  { id: "internet", name: "互联网" },
  { id: "media", name: "内容与传媒" },
  { id: "finance", name: "金融" },
  { id: "other", name: "其他" }
];
D.interests = [
  { id: "pick", name: "挑工具" },
  { id: "trend", name: "看趋势" },
  { id: "grow", name: "找曝光和客户" },
  { id: "comply", name: "合规与安全" },
  { id: "invest", name: "找项目" }
];
D.cats = ["政策", "行业", "应用", "技术", "趋势", "成果", "投资", "合规", "人才"];

D.news = [
  {
    id: "n01", date: "2026-12-04", cat: "成果",
    title: "阿里开源 Qwen4-35B-A3B：总参数 350 亿，每次只激活约 30 亿，量化后单卡能跑",
    hype: "1/6 成本更强性能，比肩千亿旗舰",
    facts: [
      "Apache 2.0 许可，可下载、修改、商用；权重已上 Hugging Face 和魔搭。",
      "原生多模态（文本、图像、视频输入），原生上下文约 100 万 token。",
      "4-bit 量化约需 20–25 GB 显存，24 GB 显卡或 Mac 可跑。",
      "“比肩千亿”指部分评测超过 Qwen3.8-Flash，属官方自评；也有评测落后。"
    ],
    why: "内网知识库、端侧部署多了一个能商用的底座。先拿自己的文档测，再决定换不换。",
    aud: ["it", "dev", "mfg", "soe"], interest: ["pick", "trend"], ev: "official",
    tags: ["开源模型", "本地部署", "知识库", "千问", "私有化"],
    src: [["IT之家（凤凰网转载）", "https://tech.ifeng.com/c/8yZpguUnu4T"], ["MarkTechPost", "https://www.marktechpost.com/2026/12/04/alibaba-qwen4-35b-a3b-open-weight-moe-1m-context/"], ["TechNode", "https://technode.com/2026/12/04/alibaba-opens-qwen4-35b-a3b-with-multimodal-input-and-million-token-context/"]],
    views: [
      { role: "企业 IT 视角", stance: "支持", text: "一张 24 GB 显卡就能跑，内网问答的硬件门槛又降了一截。许可证是 Apache 2.0，法务那关好过。" },
      { role: "编辑部判断", stance: "保留", text: "评测分数是官方自己公布的。中文制度文档、扫描件、表格这类企业材料上表现如何，没人替你测过，先用 50 道自己的问题试一轮。" }
    ]
  },
  {
    id: "n02", date: "2026-12-02", cat: "应用",
    title: "Kimi 发布与 16 家互联网企业的 Agent 落地观察",
    facts: ["总结 Agent 规模化应用的做法，覆盖任务试点、模型评测、工程化落地和组织协作。"],
    why: "和驻场落地的路子一致：先挑一个任务试点，建评测，再工程化，最后才是组织推广。",
    aud: ["it", "dev", "biz"], interest: ["trend", "pick"], ev: "official",
    tags: ["Agent", "落地", "评测", "Kimi"],
    src: [["Kimi 资讯", "https://www.kimi.com/news/"]]
  },
  {
    id: "n03", date: "2026-11-05", cat: "应用",
    title: "Kimi Hosted Agents 发布：把智能体的运行框架做成云服务",
    facts: ["面向企业和开发者，支持长程任务执行和多智能体协作。", "公开页面没有给出定价和接入方式。"],
    why: "大模型厂商开始直接卖“托管的 Agent 运行环境”，自建 Agent 平台的团队要想清楚自己的差异。",
    aud: ["dev", "it"], interest: ["trend"], ev: "official",
    tags: ["Agent", "托管", "Kimi", "云服务"],
    src: [["Kimi 资讯", "https://www.kimi.com/news/"]]
  },
  {
    id: "n04", date: "2026-11-06", cat: "应用",
    title: "Meta 给 Muse 加上“空间”：一句话生成追踪器、计划表和小游戏",
    facts: ["生成的小应用可以钉在侧栏或主标签，由连接的应用在后台更新。", "分享功能还在探索，尚未上线。"],
    why: "待办、记账、打卡这类单一功能小工具会被助手顺手做掉；带行业流程、多人协作和合规要求的工具不在此列。",
    aud: ["dev", "creator", "investor"], interest: ["trend"], ev: "report",
    tags: ["Muse", "小应用", "个人助手", "空间"],
    src: [["ToolNavs", "https://toolnavs.com/article/3228-muse-launches-spaces-describe-an-idea-get-your-own-mini-app-sharing-still-on-the"], ["FourWeekMBA", "https://fourweekmba.com/ai-metas-muse-now-builds-custom-mini-apps-called-spaces/"]],
    views: [
      { role: "创业者视角", stance: "悲观", text: "一句话就能生成小工具，做单一功能 App 的人基本没有空间了。" },
      { role: "企业 IT 视角", stance: "保留", text: "个人追踪器和企业系统是两回事。权限、审批、跟现有系统对接，一个按钮替代不了。" },
      { role: "编辑部判断", stance: "中立", text: "被挤压的是“功能”，不是“流程”。还能做的是巨头进不去的地方：行业数据、线下信任、驻场交付。" }
    ]
  },
  {
    id: "n05", date: "2026-11-05", cat: "趋势",
    title: "Claude Code 产品负责人 Cat Wu 加入 OpenAI，负责 Core Products",
    hype: "硅谷大地震！",
    facts: ["10 月 30 日是她在 Anthropic 的最后一天。", "11 月 5 日宣布加入 OpenAI，负责 Core Products 产品管理，范围包括 ChatGPT、API、Codex。"],
    why: "竞争重心从“模型更强”转到“把模型做成好用的产品”。报道提到她主张产品经理亲手用 AI 做原型和评测。",
    aud: ["dev", "student", "investor"], interest: ["trend"], ev: "report",
    tags: ["人才", "OpenAI", "Anthropic", "产品经理"],
    src: [["AI Weekly", "https://aiweekly.co/alerts/openai-hires-anthropics-claude-code-product-lead-cat-wu"], ["凤凰网科技", "https://tech.ifeng.com/c/8xnsuNjG6J8"]]
  },
  {
    id: "n06", date: "2026-11-20", cat: "行业",
    title: "黑湖科技：工业智能体单次推理约 0.3–1 元，约 2000 家客户在用",
    hype: "智能体推理成本降至 0.3 元",
    facts: ["在 2026 中国 5G+工业互联网大会上的公司自述。", "举例称原本几小时的流程，用智能体 9–12 分钟完成。"],
    why: "单次成本已经低于人工几分钟的工资，工厂上不上智能体，卡点转到了数据质量和场景选择。",
    aud: ["biz", "it", "mfg"], interest: ["pick", "trend"], ev: "vendor",
    tags: ["工业智能体", "制造", "排产", "成本"],
    src: [["科创板日报（东方财富转载）", "https://wap.eastmoney.com/a/202611203935953633.html"]],
    views: [
      { role: "工厂负责人视角", stance: "支持", text: "一次几毛钱，比请人加班便宜，值得在一个流程上先试。" },
      { role: "编辑部判断", stance: "保留", text: "“0.3 元”和“2000 家”都是公司自述。真正要算的是：数据整理和流程改造花多少人天。" }
    ]
  },
  {
    id: "n07", date: "2026-10-22", cat: "行业",
    title: "制造业智能体的突破口可能在“泛办公”，不在产线",
    facts: [
      "腾讯研究院专家认为研发、采购、财务、售后等场景需求普遍、规则清晰、见效快。",
      "珠海天威飞马办了约 6 个月的训练营，28 名业务骨干自己搭提效流程，IT 只陪跑不代劳。"
    ],
    why: "业务主导、技术陪跑，和驻场工程师（FDE）的做法同源。先从规则清楚的办公流程入手，成功率更高。",
    aud: ["biz", "it", "mfg", "soe"], interest: ["trend", "pick"], ev: "report",
    tags: ["制造", "泛办公", "FDE", "智能体"],
    src: [["中国经济时报（新浪转载）", "https://cj.sina.com.cn/articles/view/1749604875/6848da0b01901nnaw"]]
  },
  {
    id: "n08", date: "2026-11-13", cat: "行业",
    title: "传化把工程师经验做成 7×24 小时在线的“AI 工程师”",
    facts: ["企业介绍称覆盖产品选型、工艺方案生成、生产问题诊断、国际技术服务和经验沉淀。"],
    why: "把老师傅脑子里的经验变成可查询的知识，是制造业最容易算清收益的 AI 场景之一。",
    aud: ["biz", "mfg"], interest: ["trend"], ev: "report",
    tags: ["制造", "知识库", "专家经验"],
    src: [["新华财经", "https://www.cnfin.com/hg-lb/detail/20261113/4495324_1.html"]]
  },
  {
    id: "n09", date: "2026-01-07", cat: "政策",
    title: "八部门《“人工智能+制造”专项行动实施意见》：到 2027 年推出 1000 个高水平工业智能体",
    facts: ["推动 3–5 个通用大模型在制造业深度应用，打造 100 个工业高质量数据集，推广 500 个典型应用场景，选树 1000 家标杆企业。"],
    why: "工业智能体进了有数字、有期限的考核，制造企业会有明确的预算动机。",
    aud: ["it", "biz", "mfg", "soe", "investor"], interest: ["trend", "comply"], ev: "official",
    tags: ["政策", "制造", "工业智能体"],
    src: [["中国政府网", "https://www.gov.cn/zhengce/202601/content_7054423.htm"], ["36氪解读", "https://www.36kr.com/p/3636211364824325"]]
  },
  {
    id: "n10", date: "2026-12-08", cat: "趋势",
    title: "年度盘点：大模型进入“Flash 时代”，轻量快速模型成为落地主力",
    facts: ["盘点提到智谱、MiniMax 在 2026 年上市。", "文中举例：Uber 鼓励员工用编码工具，4 个月用完全年 AI 预算，之后改为复杂任务用强模型、简单任务用便宜模型。"],
    why: "企业选型要做“模型分级”，不是只挑最强的那个。",
    aud: ["it", "dev", "investor"], interest: ["trend", "pick"], ev: "report",
    tags: ["模型", "成本", "选型"],
    src: [["36氪（锌刻度）", "https://eu.36kr.com/zh/p/4103375617082883"]]
  },
  {
    id: "n11", date: "2026-05-05", cat: "应用",
    title: "ChatGPT 开放自助广告后台：不设最低消费，可按点击出价",
    facts: ["2 月起在美国对 Free、Go 用户试点广告。", "报道称点击单价约 3–5 美元，目前主要面向美国广告主。"],
    why: "小开发者可以直接向大厂买曝光。“帮小团队做分发”的平台，要面对这个对手。",
    aud: ["dev", "creator", "investor"], interest: ["grow", "trend"], ev: "official",
    tags: ["分发", "广告", "ChatGPT", "曝光"],
    src: [["OpenAI", "https://openai.com/index/new-ways-to-buy-chatgpt-ads"], ["Pulse（CPC 报道）", "https://www.pulse.bot/marketing/news/openai-unveils-selfserve-ads-manager-for-chatgpt-with-cpc-bidding-badfa27e-e368-4a80-bb01-1eeef6e7d636/"]],
    views: [
      { role: "创业者视角", stance: "支持", text: "以前买不到的入口现在能按点击买了，小预算也能测一次。" },
      { role: "编辑部判断", stance: "保留", text: "入口值钱，是因为它手里有用户。新平台从零起步时没有入口可卖，得先回答“用户为什么来”。" }
    ]
  },
  {
    id: "n12", date: "2026-06-17", cat: "应用",
    title: "ChatGPT 的主动日报 Pulse 下线，并入定时任务",
    facts: ["Pulse 于 2025 年 9 月推出，每天主动推送简报。", "下线消息来自个人博客转述 OpenAI 发布说明，尚待官方页面复核。"],
    why: "主动推送不是加个开关就行，难在推得准。推得不准，用户会把它当噪音。",
    aud: ["dev", "creator"], interest: ["trend"], ev: "pending",
    tags: ["主动推送", "ChatGPT", "个性化"],
    src: [["个人博客转述", "https://www.lilachbullock.com/?p=164335"]]
  },
  {
    id: "n13", date: "2025-09-05", dateText: "2025 年 9 月", cat: "合规",
    title: "Anthropic 不向中资直接或间接控股超过 50% 的实体提供服务，不论注册在哪",
    facts: ["报道称这一条款也针对设在新加坡等地的子公司。", "现行条款以官网为准；OpenAI 等其他厂商的类似限制需逐家核对。"],
    why: "打算在海外设主体、接入海外模型的平台，注册前先查清股权结构和各家条款。",
    aud: ["dev", "investor", "it"], interest: ["comply"], ev: "report",
    tags: ["合规", "海外主体", "模型接入"],
    src: [["CRN Asia", "https://www.crnasia.com/news/2025/artificial-intelligence/anthropic-tightens-ai-access-rules"], ["Mugglehead", "https://mugglehead.com/anthropic-blocks-chinese-owned-firms-from-ai-services-over-security-concerns/"]]
  },
  {
    id: "n14", date: "2026-10-01", dateText: "2026 年 7 月、10 月", cat: "成果",
    title: "蓝沃开源工艺大模型“沃土”：7 月开源 LevelField-1，10 月工博会开源 2.0",
    facts: ["模型卡写明基于 Qwen3.5-9B，9B 参数，Apache 2.0 可商用，用 16 家工厂约 10 万张图纸训练。", "开源的是模型本身，不含报价主数据、检索库和界面。"],
    why: "机加工厂第一次有了能下载到本地的“懂图纸”的模型，可以拿来做内网的工艺和读图试验。",
    aud: ["mfg", "biz", "it", "dev"], interest: ["pick", "trend"], ev: "official",
    tags: ["制造", "开源模型", "图纸", "报价", "工艺"],
    src: [["凤凰网科技：LevelField-1", "https://tech.ifeng.com/c/8uoBRXUcSTj"], ["凤凰网科技：沃土 2.0", "https://tech.ifeng.com/c/8xKAvoIsbjj"], ["Hugging Face 文件页", "https://huggingface.co/level-ai/LevelField/tree/main"]]
  },
  {
    id: "n15", date: "2026-10-28", dateText: "2026-10-28 开班", cat: "人才",
    title: "上海徐汇首期 FDE（驻场工程师）市场化培训班开班，中级课 5 天 40 学时",
    facts: ["由徐汇区人社局等单位指导和主办。"],
    why: "“驻场工程师”正在被当成一种独立岗位来培养，企业侧的需求已经出现。",
    aud: ["student", "it", "dev"], interest: ["trend"], ev: "report",
    tags: ["FDE", "人才", "培训"],
    src: [["上观新闻", "https://www.shobserver.cn/sgh/detail?id=4084112"]]
  },
  {
    id: "n16", date: "2026-11-03", cat: "趋势",
    title: "YC 掌门人 Garry Tan：大科技公司权力过大，解药是“小科技”",
    hype: "分发被巨头卡死，AI 创业都在给巨头打工",
    facts: ["来自《The Builders》访谈的报道摘要：他称赞欧盟数字市场法，呼吁开放应用市场。"],
    why: "他的落点是政策和开放市场，不是“再造一个分发平台”。转述帖常把两件事混在一起。",
    aud: ["dev", "investor"], interest: ["trend", "grow"], ev: "report",
    tags: ["分发", "小科技", "创业"],
    src: [["Dealroom 摘要", "https://dealroom.co/news/169465-garry-tan-personal-ai-agents-are-2-to-3-years-from-mainstream-and-the-fi/"]],
    views: [
      { role: "创业者视角", stance: "支持", text: "分发确实是小团队最大的难题，做出来没人知道。" },
      { role: "投资人视角", stance: "保留", text: "分发是巨头的主场。新平台想做分发，先得有一批留得住的用户。" },
      { role: "编辑部判断", stance: "中立", text: "常见路径是先有一个能独立活下来的产品，再长出生态。生态更像结果，不是起点。" }
    ]
  },
  {
    id: "n17", date: "2026-11-26", cat: "成果",
    title: "Kimi for Science 开放申请：科研项目最高可获 15 万元 API 额度",
    facts: ["面向自然科学、工程学及交叉学科，提供 API 额度、技术资源与合作机会。"],
    why: "高校和研究所的项目，可以先用这类额度把原型跑起来，再谈企业合作。",
    aud: ["student", "dev"], interest: ["trend"], ev: "official",
    tags: ["科研", "额度", "Kimi"],
    src: [["Kimi 资讯", "https://www.kimi.com/news/"]]
  },
  {
    id: "n18", date: "2026-04-01", dateText: "2026 年 4 月", cat: "投资",
    title: "FastGPT 背后的环界云完成 A 轮，深信服参投",
    facts: ["2025 年 1 月 Pre-A 轮 3,750 万元由阿里云独投；2026 年 4 月 A 轮投资方含启赋资本、深信服、琥珀资本，金额未披露。", "深信服另推出“FastGPT 深信服商业版”。"],
    why: "企业知识库赛道的开源产品，正在靠渠道商和云厂商进入政企市场。",
    aud: ["investor", "it", "dev"], interest: ["invest", "trend"], ev: "report",
    tags: ["投资", "知识库", "开源", "FastGPT"],
    src: [["36氪创投平台", "https://pitchhub.36kr.com/project/2011596850841345"], ["中国日报网", "https://cn.chinadaily.com.cn/a/202604/17/WS69e1d814a310942cc49a81cc.html"]]
  }
];

D.teardowns = [
  {
    id: "t1", when: "2026-11-06 上线", name: "Meta Muse “空间”", maker: "Meta",
    one: "一句话让 AI 生成一个能长期使用的小应用。",
    who: "想把零散事务管起来、又不想学工具的个人用户。",
    how: ["描述一个想法，Muse 生成追踪器、计划表、看板或小游戏。", "小应用可以钉在侧栏或主标签。", "连接的应用在后台更新它的内容。"],
    good: ["把“生成”变成“长期在用”：结果留在侧栏，不是聊完就没了。", "门槛极低，一句话就够。"],
    gap: ["分享和协作尚未上线（报道）。", "适合个人，企业场景需要的权限、审批、和现有系统对接都没有。"],
    lesson: "单一功能的小工具会被助手吸收。独立开发者更值得做的，是带行业流程、要多人协作的东西。",
    scores: { lazy: [5, "一句话生成，几乎零操作"], emo: [4, "做出来就能用，有成就感"], cog: [3, "新鲜感强，但看懂之后就是常见工具"] },
    ev: "report",
    src: [["ToolNavs", "https://toolnavs.com/article/3228-muse-launches-spaces-describe-an-idea-get-your-own-mini-app-sharing-still-on-the"], ["FourWeekMBA", "https://fourweekmba.com/ai-metas-muse-now-builds-custom-mini-apps-called-spaces/"]]
  },
  {
    id: "t2", when: "2026-05-05 开放自助后台", name: "ChatGPT 自助广告后台", maker: "OpenAI",
    one: "在 ChatGPT 的回答下方投放带“广告”标签的内容，自己开户、按点击出价。",
    who: "想在 AI 对话里被看到的广告主，目前主要是美国广告主。",
    how: ["自助后台测试版，不设最低消费。", "可按点击出价，报道称点击单价约 3–5 美元。", "投放对象是 Free 和 Go 用户。"],
    good: ["把 AI 对话变成可以买的入口，小预算也能测试。", "按点击计费，效果好算。"],
    gap: ["非美国主体能否开户，公开资料未说明。", "广告出现在回答旁，用户对“回答是否被广告影响”的信任需要时间。"],
    lesson: "入口的价值来自手里的用户。新平台想做分发，得先有一批留得住的人；否则小开发者会直接去买大厂的广告。",
    scores: { lazy: [4, "自助开户、系统自动生成广告"], emo: [2, "对广告主是工具，对用户是打扰"], cog: [4, "让人第一次意识到 AI 回答也是广告位"] },
    ev: "official",
    src: [["OpenAI", "https://openai.com/index/new-ways-to-buy-chatgpt-ads"], ["Pulse（CPC 报道）", "https://www.pulse.bot/marketing/news/openai-unveils-selfserve-ads-manager-for-chatgpt-with-cpc-bidding-badfa27e-e368-4a80-bb01-1eeef6e7d636/"]]
  },
  {
    id: "t3", when: "持续运营中", name: "Poe 共享点数", maker: "Quora",
    one: "一份订阅换一池点数，在多家模型和创作者做的机器人之间混着用。",
    who: "不想给好几家 AI 分别付费的重度用户；想靠机器人赚钱的创作者。",
    how: ["订阅后得到共享点数，跨多家模型和创作者机器人消耗。", "创作者按用量分成。"],
    good: ["解决“订了好几家、每家都用不完或不够用”的痛点。", "给创作者一个按用量变现的渠道。"],
    gap: ["有了先例，但并没有成为大厂必须入驻的入口（编辑判断）。", "跨厂商转售和聚合计费受各家条款约束。"],
    lesson: "“充一次钱、所有 AI 混用”已有成熟样本。新平台如果做，要先查清各模型商的转售条款，不宜放在首期。",
    scores: { lazy: [4, "一个账户用多家模型"], emo: [3, "不再心疼订阅浪费"], cog: [3, "第一次用会觉得方便，之后习以为常"] },
    ev: "report",
    src: [["usagepricing：Poe 计费模式", "https://www.usagepricing.com/blueprint/poe"]]
  },
  {
    id: "t4", when: "依据 2026-12 官网页面", name: "Kimi 企业版", maker: "月之暗面",
    one: "给团队用的 Kimi：独立企业空间，接办公工具，能定时跑任务、按目标交付结果。",
    who: "按中国区帮助页，年付 2 席起，单次最多 150 席。",
    how: [
      "独立企业空间，个人与企业工作空间隔离；默认不将内容用于模型训练。",
      "插件接 WPS、飞书、钉钉、Notion、百度网盘、可画、Cloudflare 等。",
      "定时任务、目标模式（给目标和验收标准，自动规划执行）、Agent 集群并行、浏览器 Agent。",
      "对接同花顺、天眼查、华宇元典等专业数据库。",
      "中国区每席每年 4,200 元，2 席起。"
    ],
    good: ["从“对话”走到“交付结果”：目标模式自带验收标准。", "办公插件覆盖国内主流平台，落地阻力小。"],
    gap: ["公开页面未见私有化部署选项；要求数据不出内网的央国企和工厂，需要另谈。", "公开资料未提审计日志和细粒度权限，企业管理员能管到什么程度要实测。"],
    lesson: "企业版的分水岭不在模型，在账号、权限、治理和对接。中小团队要开箱即用，大客户要私有化和审计，这两条路的产品形态不同。",
    scores: { lazy: [5, "定时任务和目标模式，把重复工作交出去"], emo: [3, "产出 PPT、报告这类看得见的成果"], cog: [4, "Agent 集群并行调研，第一次用很有冲击"] },
    ev: "official",
    src: [["Kimi 企业版官网", "https://www.kimi.com/zh-cn/business"], ["Kimi Business 介绍", "https://www.kimi.com/zh-hans/help/kimi-business/kimi-business"], ["Kimi 资讯", "https://www.kimi.com/news/"]]
  }
];

D.weekly = {
  title: "制造业 AI 落地周报", issue: "第 1 期", range: "2026 年 12 月第 2 周",
  lead: {
    news: "n01",
    angle: "对工厂意味着：一张 24 GB 显卡就能跑一个可商用的底座。内网的制度问答、图纸问答，可以先用它做试点，不必等大预算。"
  },
  items: [
    { news: "n06", angle: "算账时别只看单次 0.3 元，数据整理和流程改造的人天才是大头。" },
    { news: "n07", angle: "先从规则清楚的采购、财务、售后流程试点，比直接上产线稳。" },
    { news: "n08", angle: "老师傅经验做成知识库，收益最容易讲清。" },
    { news: "n14", angle: "能下载到本地的工艺模型，适合在不出厂的前提下做读图试验。注意开源的只是模型。" },
    { news: "n09", angle: "政策回看：1000 个工业智能体的目标还在执行期，预算动机明确。" }
  ],
  tools: [
    { task: "quote", ids: ["km_3ddfc", "apriori", "sw_costing", "levelai"] },
    { task: "tolerance", ids: ["dtas", "dcs3d", "inventor_ta"] },
    { task: "drawing", ids: ["km_3ddfm", "own_drawing"] }
  ],
  tested: [
    { id: "own_quote", text: "把一家机加工厂的 Excel 报价规则（33 个计算字段）复现成引擎：13 组脱敏用例共 429 格与原表重算结果全部一致。发现外协表处按毛坯面积计价，比零件实际表面积高约 78%。" },
    { id: "own_drawing", text: "来图核对：真实样例 54 个字段全部抽取正确，12 个脱敏用例中埋入的 16 个问题全部检出。规则照这一套来图写，属于样本内成绩，还需要更多图纸验证。" }
  ],
  next: "下周计划：用 50 道中文制度问答实测 Qwen4-35B-A3B，结果在这里公布。"
};

D.tasks = {
  kb: "知识库问答", meeting: "会议转写与纪要", asr: "语音识别底座", agent: "智能体搭建平台",
  quote: "报价与成本估算", drawing: "图纸读取与审查", tolerance: "公差与尺寸链分析",
  assistant: "团队 AI 助手", video: "视频识别", model: "开源模型底座", mfgagent: "工业智能体", geo: "AI 可见性诊断"
};

D.cons = {
  private: "私有化 / 内网", opensource: "开源", free: "免费可用", domestic: "国产",
  dingtalk: "对接钉钉", feishu: "对接飞书", wecom: "对接企业微信",
  hotword: "自定义热词 / 术语", audit: "审计日志", notrain: "不拿数据训练"
};

/* a: 属性 -> [值(1 是 / 0 否 / null 未核实), 证据等级, 说明] */
D.apps = [
  { id: "fastgpt", name: "FastGPT", maker: "珠海环界云计算", tasks: ["kb", "agent"],
    one: "开源的知识库问答与智能体平台，可私有化部署。",
    a: { opensource: [1, "official", "Apache 2.0 加附加条件：不得用源码运营多租户 SaaS，不得去掉控制台 logo"], private: [1, "official", "可在自有服务器部署"], free: [1, "official", "开源版免费"], domestic: [1, "report", ""] },
    price: ["全托管每月 1 万元起（3 个月起）或每年 12 万元起；私有化商业版询价；技术服务 2,000–3,000 元/人/天", "official"],
    note: "开源版没有 SSO、文件级权限、图片知识库，这些在商业版。",
    fit: "要在内网搭知识库、愿意自己运维的团队。", notfit: "需要按文件控制权限、又只打算用开源版。",
    src: [["商业版说明", "https://doc.fastgpt.cn/introduction/commercial"], ["开源协议", "https://doc.fastgpt.cn/en/guide/version/opensource/license"]] },
  { id: "dify", name: "Dify", maker: "Dify", tasks: ["agent", "kb"],
    one: "开源的 LLM 应用与工作流搭建平台，社区版可免费自托管。",
    a: { opensource: [1, "official", "修改版 Apache 2.0：未经授权不得用源码运营多租户环境，不得去掉前端 logo"], private: [1, "official", "社区版自托管，数据留在自己的基础设施"], free: [1, "official", "社区版免费"], audit: [1, "official", "企业版提供 SSO、操作审计、多租户工作区（需商业许可证）"] },
    price: ["社区版免费；企业版需许可证，询价", "official"],
    note: "企业功能要买许可证；开源版做多租户 SaaS 需要书面授权。",
    fit: "要快速搭原型、内部做多个 AI 应用的团队。", notfit: "想拿源码直接做多租户 SaaS 卖给别人。",
    src: [["开源协议", "https://raw.githubusercontent.com/langgenius/dify/main/LICENSE"], ["企业版价格页", "https://dify.ai/zh/pricing/dify-enterprise"], ["阿里云：Dify 企业版", "https://help.aliyun.com/en/aidbs/user-guide/dify-enterprise-edition"]] },
  { id: "maxkb", name: "MaxKB", maker: "飞致云", tasks: ["kb", "agent"],
    one: "开源的企业级智能体与知识库平台，专业版可接入企业微信、钉钉、飞书。",
    a: { opensource: [1, "official", "GPL v3"], private: [1, "official", "一键部署"], free: [1, "official", "社区版免费，2026 版介绍称用户、知识库、应用不限数量"], domestic: [1, "official", ""],
         dingtalk: [1, "official", "专业版（X-Pack）"], feishu: [1, "official", "专业版（X-Pack），并支持飞书知识库同步"], wecom: [1, "official", "专业版（X-Pack）"], audit: [1, "official", "专业版与企业版有系统操作日志，留存和导出需另核"] },
    price: ["社区版免费，专业版单套 48,000 元，企业版询价", "official"],
    note: "办公平台对接、自定义外观在专业版；GPL v3 对二次分发有开源要求。",
    fit: "已在用钉钉、飞书或企业微信，想把问答机器人直接放进去。", notfit: "要闭源二次开发后再分发。",
    src: [["MaxKB 官方版本对照与定价","https://www.maxkb.cn/price"], ["MaxKB 2026 介绍", "https://fit2cloud.com/maxkb/download/introduce-maxkb_2026.pdf"], ["MaxKB 2025 介绍", "https://maxkb.cn/download/introduce-maxkb_202505.pdf"]] },
  { id: "ragflow", name: "RAGFlow", maker: "InfiniFlow", tasks: ["kb"],
    one: "以深度文档解析见长的开源 RAG 引擎，回答带原文段落引用。",
    a: { opensource: [1, "official", "Apache 2.0（早期版本曾带附加限制）"], private: [1, "official", "Docker Compose 部署，CPU 可跑文档解析"], free: [1, "report", "无付费服务器版本"] },
    price: ["开源免费", "report"],
    note: "强项是扫描件、表格、幻灯片的解析，每个答案能追到原文段落。",
    fit: "文档格式杂、扫描件和表格多、需要答案可追溯。", notfit: "需要开箱即用的办公平台对接。",
    src: [["RAGFlow README", "https://cdn.jsdelivr.net/gh/infiniflow/ragflow@main/README.md"], ["DataCamp 教程", "https://www.datacamp.com/th/tutorial/ragflow"]] },
  { id: "coze", name: "Coze Studio（扣子开源版）", maker: "字节跳动", tasks: ["agent", "kb"],
    one: "扣子的开源实现，可视化搭智能体、工作流、知识库。",
    a: { opensource: [1, "report", "Apache 2.0，2025-07-26 开源"], private: [1, "report", "Docker Compose，最低 2 核 4G"], free: [1, "report", ""], domestic: [1, "report", ""], audit: [1, "report", "团队空间、审批流、审计日志在扣子企业版（字节托管 SaaS）"] },
    price: ["开源版免费；企业版按资源和功能订阅", "report"],
    note: "开源版和企业版功能有差别：审计、审批流在托管的企业版。",
    fit: "想零代码搭智能体、又想保留自部署的选项。", notfit: "要在自部署环境里拿到审计日志。",
    src: [["少数派", "https://sspai.com/post/101357"], ["开源版与企业版对比", "https://adg.csdn.net/696f39b8437a6b403369d94f.html"], ["GitHub", "https://github.com/coze-dev/coze-studio"]] },
  { id: "txmeet", name: "腾讯会议 AI 小助手", maker: "腾讯", tasks: ["meeting"],
    one: "腾讯会议内置的大模型助手：会中实时纪要，会后整理议题和待办。",
    a: { private: [null, "pending", "公开资料未见私有化"], domestic: [1, "report", ""] },
    price: ["未核实", "pending"],
    note: "基于混元；可设关键词提醒，会后自动整理待跟进事项、跟进人和时间。",
    fit: "会议本来就在腾讯会议上开。", notfit: "要求会议数据不出内网。",
    src: [["快科技（凤凰网转载）", "https://tech.ifeng.com/c/8XNZFk4mxCO"], ["36氪", "https://www.36kr.com/p/2667975955959304"]] },
  { id: "feishu_mj", name: "飞书妙记", maker: "飞书", tasks: ["meeting"],
    one: "飞书内置的会议转写与纪要，能把任务 @ 给相关人。",
    a: { feishu: [1, "report", "飞书内置"], private: [null, "pending", ""], domestic: [1, "report", ""] },
    price: ["企业免费版每月 20 小时（教程文章口径，待核）", "pending"],
    note: "和飞书文档联动，适合飞书用户。",
    fit: "团队已经在用飞书。", notfit: "不用飞书，或要求离线。",
    src: [["使用教程", "https://www.tixiaolu.com/v2/posts/v2-c861730d.html"]] },
  { id: "tingwu", name: "通义听悟", maker: "阿里云", tasks: ["meeting", "asr"],
    one: "上传音视频，生成全文、摘要、关键词。",
    a: { free: [null, "pending", "教程称免费用户每天 2 小时，待核"], private: [null, "pending", ""], domestic: [1, "report", ""] },
    price: ["有免费额度（待核）", "pending"],
    note: "适合个人和小团队整理录音。",
    fit: "个人整理访谈、课程录音。", notfit: "涉密或要求离线。",
    src: [["使用教程", "https://www.tixiaolu.com/v2/posts/v2-c861730d.html"]] },
  { id: "iflyrec", name: "讯飞听见", maker: "科大讯飞", tasks: ["meeting", "asr"],
    one: "专业转写与会议纪要，有面向政企的私有化方案。",
    a: { private: [1, "report", "智慧办公解决方案 3.0 支持私有化部署与涉密场景，适配麒麟、鲲鹏"], hotword: [null, "pending", "行业热词优化未证明企业用户可自行维护热词表"], domestic: [1, "report", ""] },
    price: ["按套餐或时长，政企方案询价", "report"],
    note: "支持声纹记忆、离线录音，纪要能定位回原文。",
    fit: "政企、涉密会议，术语多。", notfit: "只想零成本试用。",
    src: [["快科技：智慧办公方案 3.0", "https://news.mydrivers.com/1/1042/1042313.htm"], ["品玩：热词与声纹升级", "https://www.pingwest.com/a/308848"], ["App Store 介绍", "https://apps.apple.com/cn/app/id1538527959"]] },
  { id: "funasr", name: "FunASR", maker: "ModelScope（阿里）", tasks: ["asr", "meeting"],
    one: "开源语音识别工具包，支持离线、流式和边缘部署，可加热词。",
    a: { opensource: [1, "official", "工具包 MIT 许可；各模型许可不同"], private: [1, "official", "可离线部署，可起 OpenAI 兼容服务"], free: [1, "official", ""], hotword: [1, "official", "识别时可传热词参数"], domestic: [1, "official", ""] },
    price: ["开源免费，自备算力", "official"],
    note: "要自己部署和调；模型许可要逐个看。",
    fit: "要离线、要控成本、有人能部署。", notfit: "没有技术人员、想开箱即用。",
    src: [["GitHub", "https://github.com/modelscope/FunASR"], ["热词用法（PyPI）", "https://pypi.org/project/funasr/1.3.30/"]] },
  { id: "bailian_asr", name: "阿里云百炼 Fun-ASR", maker: "阿里云", tasks: ["asr", "meeting"],
    one: "云端语音识别 API，支持自定义热词列表。",
    a: { hotword: [1, "official", "每账号 10 个热词列表、每表 500 个热词，热词功能免费"], private: [null, "pending", "云端 API"], domestic: [1, "official", ""] },
    price: ["识别按量计费（未逐项核对），热词免费", "official"],
    note: "适合愿意用云的场景，热词能明显改善专有名词。",
    fit: "能用云、想快速提升术语识别。", notfit: "要求音频不出内网。",
    src: [["热词使用指南", "https://help.aliyun.com/zh/model-studio/custom-hot-words-user-guide"]] },
  { id: "kimi_biz", name: "Kimi 企业版", maker: "月之暗面", tasks: ["assistant"],
    one: "团队用的 Kimi：独立企业空间，接办公工具，定时任务和目标模式。",
    a: { feishu: [1, "official", "插件"], dingtalk: [1, "official", "插件"], notrain: [1, "official", "默认不将内容用于模型训练"], domestic: [1, "official", ""], private: [null, "pending", "公开页面未见私有化部署"] },
    price: ["中国区年付每席 4,200 元，2 席起，单次最多 150 席", "official"],
    note: "插件还包括 WPS、Notion、百度网盘、可画、Cloudflare；可对接同花顺、天眼查等专业库。",
    fit: "中小团队要开箱即用的 AI 助手。", notfit: "要求私有化部署的央国企、工厂。",
    src: [["Kimi 企业版官网", "https://www.kimi.com/zh-cn/business"], ["Kimi Business 介绍", "https://www.kimi.com/zh-hans/help/kimi-business/kimi-business"]] },
  { id: "km_3ddfc", name: "开目 3DDFC", maker: "开目软件", tasks: ["quote"],
    one: "基于 MBD 模型和工艺知识库的三维制造成本估算软件。",
    a: { domestic: [1, "official", ""] },
    price: ["未公开", "pending"],
    note: "不依赖详细工艺路线，按零件几何和精度信息一键估算成本，用于对外报价或外协件核价。",
    fit: "有 3D 模型、要给外协件核价或报价。", notfit: "只有 2D 扫描图纸。",
    src: [["开目三维软件", "https://www.kmsoft.com.cn/3d-software"]] },
  { id: "km_3ddfm", name: "开目 3DDFM", maker: "开目软件", tasks: ["drawing"],
    one: "三维可制造性分析：按国标、行标、企标定规则，一键审查模型。",
    a: { domestic: [1, "official", ""] },
    price: ["未公开", "pending"],
    note: "规则知识库可按企业自己的标准配置。",
    fit: "要按企标自动审查设计。", notfit: "只有 PDF 扫描图。",
    src: [["开目三维软件", "https://www.kmsoft.com.cn/3d-software"]] },
  { id: "apriori", name: "aPriori", maker: "aPriori（美国）", tasks: ["quote"],
    one: "直接分析 3D CAD 模型，自动给出应有成本、可制造性和碳足迹。",
    a: { domestic: [0, "official", ""], private: [null, "pending", ""] },
    price: ["未公开", "pending"],
    note: "改设计、换材料或换工厂后秒级重算；有云平台。",
    fit: "设计和采购团队要做应有成本分析。", notfit: "要求国产或纯内网。",
    src: [["达索合作伙伴页", "https://www.3ds.com/partners/partner-details/200000000009520_APRIORI_TECHNOLOGIES_INC"], ["SOLIDWORKS 合作伙伴页", "https://www.solidworks.com/partner-product/apriori-cloud-platform"]] },
  { id: "sw_costing", name: "SOLIDWORKS Costing", maker: "达索系统", tasks: ["quote"],
    one: "SOLIDWORKS 内置的成本估算工具。",
    a: { private: [1, "official", "桌面软件内的工具"], domestic: [0, "official", ""] },
    price: ["随 SOLIDWORKS 版本", "official"],
    note: "覆盖钣金、机加工、注塑、铸造、3D 打印零件和装配；模板可改材料和费率。",
    fit: "设计团队已在用 SOLIDWORKS。", notfit: "不用 SOLIDWORKS。",
    src: [["SOLIDWORKS 帮助", "https://help.solidworks.com/2024/english/SolidWorks/sldworks/c_costing_overview.htm"]] },
  { id: "levelai", name: "蓝沃 AI · 沃土 LevelField", maker: "蓝沃（上海精智全资子公司）", tasks: ["quote", "drawing", "model"],
    one: "面向机加工的工艺大模型，权重开源；公司另有报价、工艺、气泡图产品。",
    a: { opensource: [1, "official", "开源的是模型（Apache 2.0），不含报价主数据、检索库和界面"], private: [1, "official", "模型权重可下载到本地"], free: [1, "official", "模型免费可商用；产品另收费"], domestic: [1, "official", ""] },
    price: ["模型免费；产品价格未公开", "official"],
    note: "模型卡：基于 Qwen3.5-9B，9B 参数，16 家工厂约 10 万张图纸训练。",
    fit: "机加工厂想在本地做读图、工艺试验。", notfit: "期待下载即得完整报价系统。",
    src: [["凤凰网科技：LevelField-1", "https://tech.ifeng.com/c/8uoBRXUcSTj"], ["Hugging Face", "https://huggingface.co/level-ai/LevelField/tree/main"]] },
  { id: "dtas", name: "DTAS 3D", maker: "棣拓（上海）", tasks: ["tolerance"],
    one: "国产三维公差仿真分析软件，基于蒙特卡洛方法。",
    a: { domestic: [1, "vendor", ""] },
    price: ["未公开", "pending"],
    note: "称与 CATIA、NX、Creo、SolidWorks 集成，AI 自动建模约 40%（厂商自述）。",
    fit: "装配偏差、尺寸链问题，要国产软件。", notfit: "只需要简单的一维尺寸链手算。",
    src: [["技术解析（官方博客）", "https://gitcode.csdn.net/6a030b5a54b52172bc738146.html"], ["官方博客", "https://blog.csdn.net/dtas1103"]] },
  { id: "dcs3d", name: "3DCS Variation Analyst", maker: "Dimensional Control Systems", tasks: ["tolerance"],
    one: "与 CAD 集成的三维公差分析与仿真工具。",
    a: { domestic: [0, "official", ""] },
    price: ["未公开", "pending"],
    note: "可利用有限元数据模拟刚性件和柔性件。",
    fit: "汽车、航空等复杂装配。", notfit: "要求国产软件。",
    src: [["Ansys 合作伙伴页", "https://ansys.com/zh-tw/partner-ecosystem/software-partners/dimensional-control-systems"]] },
  { id: "inventor_ta", name: "Inventor Tolerance Analysis", maker: "Autodesk", tasks: ["tolerance"],
    one: "计算最坏情况、RSS 和统计结果的公差分析工具。",
    a: { domestic: [0, "official", ""] },
    price: ["未公开", "pending"],
    note: "报告 Cpk、Σ、DPMO、合格率等指标。",
    fit: "已在用 Inventor 的设计团队。", notfit: "要求国产软件。",
    src: [["Autodesk 产品页", "https://www.autodesk.com/jp/products/inventor-tolerance-analysis/overview"]] },
  { id: "blacklake", name: "黑湖科技 工业智能体", maker: "黑湖科技", tasks: ["mfgagent"],
    one: "面向生产经营环节的工业智能体。",
    a: { domestic: [1, "report", ""] },
    price: ["称单次推理约 0.3–1 元（公司自述）", "vendor"],
    note: "称约 2000 家客户在用，原本几小时的流程 9–12 分钟完成（公司自述）。",
    fit: "想在排产、齐套等流程上试智能体。", notfit: "数据基础还没打好。",
    src: [["科创板日报（东方财富转载）", "https://wap.eastmoney.com/a/202611203935953633.html"]] },
  { id: "extremevision", name: "极视角 算法商城", maker: "极视角", tasks: ["video"],
    one: "视频 AI 算法商城，走大小模型协同路线。",
    a: { domestic: [1, "report", ""] },
    price: ["未公开", "pending"],
    note: "自称 1,500 余种算法、覆盖 100 多个行业。",
    fit: "要找现成的安全帽、抽烟等识别算法。", notfit: "场景极其特殊、没有现成算法。",
    src: [["凤凰网财经", "https://finance.ifeng.com/c/8x7VooZ0Jhg"]] },
  { id: "qwen4", name: "Qwen4-35B-A3B", maker: "阿里千问", tasks: ["model"],
    one: "开源的混合专家模型，每次激活约 3B，原生百万上下文。",
    a: { opensource: [1, "official", "Apache 2.0"], private: [1, "official", "量化后单张 24 GB 显卡可跑"], free: [1, "official", ""], domestic: [1, "official", ""] },
    price: ["开源免费，自备算力", "official"],
    note: "适合内网知识库、长文档分析、端侧部署；评测为官方自评。",
    fit: "要可商用的本地底座。", notfit: "没有 GPU、也不打算用云。",
    src: [["TechNode", "https://technode.com/2026/12/04/alibaba-opens-qwen4-35b-a3b-with-multimodal-input-and-million-token-context/"], ["MarkTechPost", "https://www.marktechpost.com/2026/12/04/alibaba-qwen4-35b-a3b-open-weight-moe-1m-context/"]] },

  /* 平台入驻的原型（作者自研，带实测） */
  { id: "own_quote", poc: true, name: "报价计算引擎", maker: "入驻开发者", tasks: ["quote"],
    one: "把一家机加工厂的 Excel 报价规则复现成可测试的引擎，每个数字能追溯到原表列号。",
    a: { private: [1, "tested", "单文件网页，计算在浏览器内完成"] },
    test: "13 组脱敏用例 × 33 字段，429/429 与原表重算一致；真实样例 33/33（本机核对）。",
    price: ["原型", "tested"], note: "不含 AI 读图，只解决“规则算得对不对”。",
    fit: "报价规则要先搬进系统、再谈智能化。", notfit: "期待自动读图报价。", src: [] },
  { id: "own_drawing", poc: true, name: "来图核对助手", maker: "入驻开发者", tasks: ["drawing"],
    one: "把客户来图、数模、报价表拖进网页，自动抽字段、交叉比对，输出给客户的确认问题。",
    a: { private: [1, "tested", "文件只在浏览器内解析，有离线版"] },
    test: "真实样例 54/54 字段；12 个脱敏用例埋入的 16 个问题全部检出（样本内）。",
    price: ["原型", "tested"], note: "规则照一套来图写成，要更多图纸验证能否推广。",
    fit: "接单后要人工二次读图录 ERP。", notfit: "扫描件为主的图纸。", src: [] },
  { id: "own_kb", poc: true, name: "权限知识库问答", maker: "入驻开发者", tasks: ["kb"],
    one: "同一个问题，员工、主管、安全员得到不同答案；权限在检索阶段生效。",
    a: { private: [1, "tested", "纯静态网页，生产环境需放到服务端"], audit: [1, "tested", "修改审批与审计日志"] },
    test: "51 题评测：测试集答对率 95.7%，越权泄露 0 次（不做过滤的基线 10 次）。",
    price: ["原型", "tested"], note: "用公开法规和虚构企业资料演示机制。",
    fit: "评估知识库产品时做对照基线。", notfit: "直接上生产。", src: [] },
  { id: "own_meeting", poc: true, name: "会议转写术语纠错台", maker: "入驻开发者", tasks: ["meeting"],
    one: "按术语表和拼音近似自动改转写错词，拿不准的交给 Claude 复核，再生成纪要。",
    a: { hotword: [1, "tested", "术语表＋拼音近似"] },
    test: "5 场会议 860 处术语：错误 128 → 81，术语准确率 85.1% → 90.6%。",
    price: ["原型", "tested"], note: "剩下的错误多是英文名被听成中文、错成常用词。",
    fit: "已有转写稿、术语多。", notfit: "需要从录音开始的完整转写。", src: [] }
];

D.personas = [
  { id: "p_it", name: "制造业 IT 主管", lens: "关心能不能内网部署、权限怎么管、谁来维护；对新工具谨慎，先问能不能落地。", tags: ["私有化", "知识库", "制造", "权限", "落地"] },
  { id: "p_creator", name: "自媒体博主", lens: "关心能不能省时间、有没有选题、流量怎么来；爱尝鲜，也怕被平台替代。", tags: ["小应用", "Muse", "分发", "效率"] },
  { id: "p_dev", name: "独立开发者", lens: "关心分发、成本和 API；做出来没人知道是最大的痛。", tags: ["分发", "广告", "开源", "Agent"] },
  { id: "p_inv", name: "早期投资人", lens: "关心留存、壁垒和团队；对“生态”“平台”的说法要看第一批真实用户。", tags: ["投资", "生态", "平台", "分发"] }
];

D.wallet = {
  credit: 100, fee: 0.15,
  services: [
    { id: "m1", name: "旗舰对话模型 A", unit: "每百万 token", price: 6.0, sub: 20 },
    { id: "m2", name: "旗舰对话模型 B", unit: "每百万 token", price: 8.0, sub: 20 },
    { id: "m3", name: "开源模型托管", unit: "每百万 token", price: 0.4, sub: 5 },
    { id: "a1", name: "会议转写纠错", unit: "每小时音频", price: 0.3, sub: 9 },
    { id: "a2", name: "来图核对", unit: "每套图纸", price: 0.5, sub: 15 },
    { id: "a3", name: "知识库问答", unit: "每百次问答", price: 1.0, sub: 12 },
    { id: "a4", name: "AI 可见性诊断", unit: "每次诊断", price: 2.0, sub: 29 }
  ],
  month: { m1: 3, m2: 1.5, m3: 10, a1: 12, a2: 8, a3: 6, a4: 2 }
};

D.geoSample = {
  company: "恒岳精工", aliases: "恒岳精工, Hengyue Precision", category: "航空铝合金精密机加工",
  categoryEn: "aerospace aluminum CNC machining", market: "海外采购商",
  facts: "AS9100D\n五轴\n小批量",
  answers: [
    { label: "回答样例 1", text: "在中国做航空铝合金精密机加工的供应商不少，常被提到的有：\n1. 某某航空零部件有限公司：规模大，长期为主机厂配套。\n2. 某某精密：擅长钛合金。\n3. 恒岳精工：有 AS9100D 认证，五轴设备多，接受小批量打样。\n选择时建议核对认证和首件检验能力。" },
    { label: "回答样例 2", text: "推荐关注以下几类企业：大型国有航空制造集团下属的机加工厂；长三角、珠三角的民营精密加工企业，例如某某科技、某某精工。建议通过行业展会和认证机构名录核实资质。" },
    { label: "回答样例 3", text: "Hengyue Precision is a Chinese machining company. It mainly produces injection molds for consumer electronics. Source: https://example.com/directory" }
  ]
};

/* 顾问会谈里提到的功能，及在本原型中的位置 */
D.features = [
  { name: "AI 时代的门户首页，按类目组织资讯", ts: "00:00–01:18", where: "home", status: "已做" },
  { name: "精选资讯：引用权威来源，去掉营销夸张", ts: "06:04–06:53", where: "news", status: "已做" },
  { name: "独家观点、多方观点，可以针锋相对", ts: "08:18–10:15", where: "news", status: "已做" },
  { name: "平台自己的判断和评测", ts: "06:53", where: "teardown", status: "已做" },
  { name: "按行业、身份分类目和子类目，个性化", ts: "10:15–11:16", where: "news", status: "已做" },
  { name: "工作台：把资讯用到工作里", ts: "11:16–11:48", where: "desk", status: "已做" },
  { name: "个人 Agent：讲清诉求，替你去问同行，Agent 之间碰撞", ts: "11:48–12:50", where: "desk", status: "已做" },
  { name: "应用的展示、评测与分发渠道", ts: "13:32–15:54", where: "apps", status: "已做" },
  { name: "企业和研究所的成果发布", ts: "16:17–17:13", where: "match", status: "已做" },
  { name: "产品与需求对接（央国企需求 ↔ 好产品）", ts: "19:21–20:16", where: "match", status: "已做" },
  { name: "投资对接", ts: "20:16", where: "match", status: "演示" },
  { name: "生态共建，股份开放给各类机构", ts: "20:18–21:18", where: "about", status: "仅说明" },
  { name: "产品哲学：省力、情绪价值、认知", ts: "39:48–42:29", where: "teardown", status: "已做" },
  { name: "面向全球华人", ts: "46:42–47:30", where: "home", status: "已做" },
  { name: "统一计费：一笔钱混用多家 AI，按用量分账", ts: "49:09–52:43", where: "wallet", status: "演示" },
  { name: "个性化服务，而不是一个工具给所有人", ts: "56:32–57:50", where: "home", status: "已做" },
  { name: "界面也要给 Agent 读", ts: "38:43", where: "home", status: "已做" },
  { name: "主动交互：一打开先问你；做过的事主动汇报", ts: "01:01:21–01:03:33", where: "home", status: "已做" },
  { name: "高阶鉴赏力：资讯、产品、服务、投资一体", ts: "群聊 11-10", where: "teardown", status: "已做" }
];

if (typeof module !== "undefined" && module.exports) module.exports = D; else root.DATA = D;
})(this);
