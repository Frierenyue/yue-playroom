const PF_TURNS=[
 [
  [
   "想找一个知识库，必须能在内网用。",
   "kb",
   "private",
   "",
   "fastgpt dify maxkb ragflow coze"
  ],
  [
   "加一项，务必对接飞书，开源只作为加分项。",
   "kb",
   "private feishu",
   "opensource",
   "maxkb"
  ],
  [
   "撤掉飞书这一条，其他不变。",
   "kb",
   "private",
   "opensource",
   "fastgpt dify maxkb ragflow coze"
  ]
 ],
 [
  [
   "做会议纪要，离线是硬要求。",
   "meeting",
   "private",
   "",
   "iflyrec funasr"
  ],
  [
   "热词可以有就更好了，不是必需。",
   "meeting",
   "private",
   "hotword",
   "iflyrec funasr"
  ],
  [
   "热词改成必选，免费也得满足。",
   "meeting",
   "private hotword free",
   "",
   "funasr"
  ]
 ],
 [
  [
   "选一个办公助手，飞书是必选。",
   "assistant",
   "feishu",
   "",
   "kimi_biz"
  ],
  [
   "飞书改成企业微信，两个不用都接。",
   "assistant",
   "wecom",
   "",
   ""
  ],
  [
   "企业微信不用了，不能拿我们的内容用于训练。",
   "assistant",
   "notrain",
   "",
   "kimi_biz"
  ]
 ],
 [
  [
   "想找报价工具，只要国产的。",
   "quote",
   "domestic",
   "",
   "km_3ddfc levelai"
  ],
  [
   "现在国产只作优先项，必须能本地部署。",
   "quote",
   "private",
   "domestic",
   "sw_costing levelai"
  ],
  [
   "还得开源。",
   "quote",
   "private opensource",
   "domestic",
   "levelai"
  ]
 ],
 [
  [
   "语音识别，字典里得能配热词。",
   "asr",
   "hotword",
   "",
   "iflyrec funasr bailian_asr"
  ],
  [
   "部署地点加个限制，必须内网运行。",
   "asr",
   "hotword private",
   "",
   "iflyrec funasr"
  ],
  [
   "全新任务，清空前面要求。现在找能接钉钉的知识库。",
   "kb",
   "dingtalk",
   "",
   "maxkb"
  ]
 ],
 [
  [
   "需要一个接企业微信的知识库。",
   "kb",
   "wecom",
   "",
   "maxkb"
  ],
  [
   "企微从必选变成优先，开源仍然是硬要求。",
   "kb",
   "opensource",
   "wecom",
   "fastgpt dify maxkb ragflow coze"
  ],
  [
   "别管企微了，开源和接入飞书都得有。",
   "kb",
   "opensource feishu",
   "",
   "maxkb"
  ]
 ],
 [
  [
   "想挑知识库，开源的优先，必须接钉钉。",
   "kb",
   "dingtalk",
   "opensource",
   "maxkb"
  ],
  [
   "把钉钉换为飞书。",
   "kb",
   "feishu",
   "opensource",
   "maxkb"
  ],
  [
   "取消接入飞书的限制。",
   "kb",
   "",
   "opensource",
   "fastgpt dify maxkb ragflow coze"
  ]
 ],
 [
  [
   "会议纪要要支持热词。",
   "meeting",
   "hotword",
   "",
   "iflyrec funasr bailian_asr"
  ],
  [
   "再加上私有化。",
   "meeting",
   "hotword private",
   "",
   "iflyrec funasr"
  ],
  [
   "私有化降为加分项。",
   "meeting",
   "hotword",
   "private",
   "iflyrec funasr bailian_asr"
  ]
 ],
 [
  [
   "找报价软件，私有化、开源都必须满足。",
   "quote",
   "private opensource",
   "",
   "levelai"
  ],
  [
   "另起一个需求，之前全作废。选一款支持飞书的办公助手。",
   "assistant",
   "feishu",
   "",
   "kimi_biz"
  ],
  [
   "不要强制飞书了，钉钉要接。",
   "assistant",
   "dingtalk",
   "",
   "kimi_biz"
  ]
 ],
 [
  [
   "请找国产的知识库。",
   "kb",
   "domestic",
   "",
   "fastgpt maxkb coze"
  ],
  [
   "开源就更好。",
   "kb",
   "domestic",
   "opensource",
   "fastgpt maxkb coze"
  ],
  [
   "国产不作要求，改为必须支持审计。",
   "kb",
   "audit",
   "opensource",
   "dify coze"
  ]
 ]
];
if(typeof module!=='undefined')module.exports=PF_TURNS;
