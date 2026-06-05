export interface Activity {
  time: string;
  title: string;
  description: string;
  location?: string;
  tips?: string;
  type: 'transport' | 'food' | 'activity' | 'view';
  attractionId?: string;
}

export interface DayItinerary {
  day: number;
  theme: string;
  subtitle: string;
  morning: Activity[];
  afternoon: Activity[];
  evening: Activity[];
}

export interface Attraction {
  id: string;
  name: string;
  x: number;
  y: number;
  description: string;
  day?: number;
  timeSlot?: 'morning' | 'afternoon' | 'evening';
}

export const itineraryData: DayItinerary[] = [
  {
    day: 1,
    theme: '漂流与山巅日落',
    subtitle: '在激流与晚霞之间，遇见安吉的夏天',
    morning: [
      {
        time: '08:00',
        title: '杭州出发',
        description: '从杭州沿杭长高速出发，经百丈/报福方向，约 1.5 小时抵达安吉报福镇。沿途从城市天际线渐渐过渡到连绵竹海。',
        location: '杭州 → 安吉报福镇',
        tips: '出发前加满油；高速服务区较少，可提前在百丈服务区补给',
        type: 'transport'
      },
      {
        time: '10:00',
        title: '抵达将军关漂流',
        description: '报福镇将军关漂流景区，海拔较高，入口需换乘景交上山。将军关以"激流 + 原始次森林"闻名，是安吉最经典的峡谷漂流之一。',
        location: '将军关漂流景区',
        tips: '山路弯多，晕车朋友坐前排；抵达后先去寄存贵重物品',
        type: 'activity',
        attractionId: 'jiangjun'
      },
      {
        time: '10:30–12:30',
        title: '将军关漂流',
        description: '漂流全程约 2.5 公里，落差 130 余米，单次约 2 小时。河道两侧是遮天蔽日的次森林，水流湍急、跌宕起伏，被誉为"浙北第一漂"。',
        location: '将军关漂流',
        tips: '必带：换洗衣物、手机防水袋、防滑溯溪鞋；不要带首饰与拖鞋；务必全程穿好救生衣；上午漂完可避开下午的山地雷阵雨',
        type: 'activity',
        attractionId: 'jiangjun'
      }
    ],
    afternoon: [
      {
        time: '13:00',
        title: '农家午餐',
        description: '漂流终点附近用餐，推荐"将军关土菜馆"或"报福老街"沿线农家乐。必点：石鸡煲、石耳炖土鸡、笋干烧肉。',
        location: '将军关漂流终点 / 报福镇',
        tips: '漂流后体力消耗大，建议加一锅土鸡汤补一补；提前让店家留菜',
        type: 'food',
        attractionId: 'baofu'
      },
      {
        time: '14:00',
        title: '入住民宿',
        description: '推荐报福 / 上墅沿线的"竹海民宿"或"318 沿线景观房"，多为木结构山景房。推窗可见竹海与远山，入夜后安静得只剩虫鸣。',
        location: '报福 / 上墅沿线民宿',
        tips: '选带浴缸或大窗的房型，方便洗去漂流后的疲惫；提前订好含早房型',
        type: 'activity',
        attractionId: 'minsu'
      },
      {
        time: '15:00–17:00',
        title: '午休',
        description: '漂流 + 早起双重消耗，踏实在民宿睡 2 小时。醒来烧一壶安吉白茶，看窗外的光影在竹叶间缓慢移动。',
        tips: '山里下午光线柔和，是发呆的最好时间',
        type: 'activity',
        attractionId: 'minsu'
      }
    ],
    evening: [
      {
        time: '17:30',
        title: '318 观景台',
        description: '沿 G235 国道（人称"江南 318"）行驶约 30 分钟，抵达山顶观景台。这里视野开阔，竹海与群山在脚下铺展，是安吉日落的最佳地标之一。',
        location: 'G235 国道 318 观景台',
        tips: '日落前 1 小时出发最稳；山顶风大，温差 5–8℃，记得带件外套',
        type: 'view',
        attractionId: 'g318'
      },
      {
        time: '19:00',
        title: '静候日落',
        description: '在观景台静候太阳落入竹海。夕阳把整片山谷染成金红色，再渐渐转为蓝紫色——这是山里最温柔的一小时。',
        tips: '提前 15 分钟占位；逆光人像记得开 HDR；三脚架可拍延时',
        type: 'view',
        attractionId: 'g318'
      },
      {
        time: '20:00',
        title: '农家乐晚餐',
        description: '下山后回镇上或就近农家乐，推荐"百笋宴"或"安吉土鸡煲"——一桌全是笋的不同做法：油焖、咸肉烧、煲汤、做馅。',
        location: '报福镇 / 民宿周边',
        tips: '晚饭后散散步，体会小村夜景；夜里气温下降，注意添衣',
        type: 'food',
        attractionId: 'farm'
      }
    ]
  },
  {
    day: 2,
    theme: '小杭坑与深蓝计划',
    subtitle: '原始次森林里轻徒步，文创园区里慢出片',
    morning: [
      {
        time: '07:30',
        title: '起床洗漱',
        description: '山中清晨凉，体感 18–22℃。推开窗能看见竹尖挂着露水，云雾在远山游走。',
        location: '民宿',
        tips: '含早房型更省心；前一天晚上备好第二天的水和零食',
        type: 'activity',
        attractionId: 'minsu'
      },
      {
        time: '08:00',
        title: '出发小杭坑',
        description: '自驾约 1 小时抵达孝丰镇小杭坑营地，海拔 600 米。这里是安吉版"小瑞士"——原始次生林、清澈溪流、连片茶园，被户外圈称为"浙北后花园"。',
        location: '安吉 → 小杭坑',
        tips: '营地多为石子路，建议穿运动鞋；带驱蚊水；车上备点面包水充饥',
        type: 'transport'
      },
      {
        time: '08:30–11:00',
        title: '小杭坑轻徒步',
        description: '沿溪流走环线约 5 公里，2.5 小时即可完成。可溯溪、野餐、拍溪石与茶园。清晨的光穿过树冠洒在水面，安静得只听见水声。',
        location: '小杭坑营地',
        tips: '带把野餐垫，溪边拍照非常出片；不要单独走野岔道，认准彩色丝带标记',
        type: 'activity',
        attractionId: 'xiaohang'
      }
    ],
    afternoon: [
      {
        time: '11:00',
        title: '离开小杭坑',
        description: '沿乡道返回安吉主城区方向，车程约 1 小时。中点可顺路补给或简餐。',
        location: '小杭坑 → 安吉城区',
        type: 'transport'
      },
      {
        time: '11:30',
        title: '深蓝计划',
        description: '安吉灵峰街道知名文创园区，由蓝色集装箱 + 巨型水池构成，被网友戏称为"安吉小马代"。园区内集合咖啡馆、买手店、艺术装置，是文艺青年和摄影爱好者的打卡圣地。',
        location: '深蓝计划·XCAFE',
        tips: '周中人流较少，拍照无需排队；自带相机而非手机广角畸变更可控；园内可简餐',
        type: 'activity',
        attractionId: 'shenlan'
      },
      {
        time: '13:30',
        title: '正式返程',
        description: '沿杭长高速返回杭州，结束两天的安吉漂流与山野之旅。',
        location: '安吉 → 杭州',
        tips: '提前查路况（周日下午 G2504 常堵）；备些提神饮料；如时间充裕，可绕道余村（"两山理论"发源地）顺道打卡',
        type: 'transport'
      },
      {
        time: '16:00',
        title: '抵达杭州',
        description: '回到杭州，带着山里的凉意和满手机照片，结束本次行程。可在车上整理素材，趁热发朋友圈。',
        location: '杭州',
        type: 'transport'
      }
    ],
    evening: []
  }
];

export const attractions: Attraction[] = [
  { id: 'jiangjun', name: '将军关漂流', x: 42, y: 46, description: '浙北第一漂，落差130米，全程2.5公里', day: 1, timeSlot: 'morning' },
  { id: 'baofu', name: '报福农家午餐', x: 44, y: 48, description: '石鸡煲、笋干烧肉，漂流后补给站', day: 1, timeSlot: 'afternoon' },
  { id: 'minsu', name: '竹海民宿', x: 46, y: 44, description: '报福/上墅沿线，推窗见竹、听风入眠', day: 1, timeSlot: 'afternoon' },
  { id: 'g318', name: '318 观景台', x: 38, y: 38, description: 'G235 国道山顶，竹海日落地标', day: 1, timeSlot: 'evening' },
  { id: 'farm', name: '农家乐晚餐', x: 45, y: 46, description: '百笋宴 / 安吉土鸡煲，安吉招牌', day: 1, timeSlot: 'evening' },
  { id: 'xiaohang', name: '小杭坑营地', x: 32, y: 50, description: '浙北小瑞士，海拔600米轻徒步', day: 2, timeSlot: 'morning' },
  { id: 'shenlan', name: '深蓝计划', x: 55, y: 55, description: '蓝色集装箱文创园区，文艺打卡地标', day: 2, timeSlot: 'afternoon' }
];
