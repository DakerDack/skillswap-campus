import type { Listing } from '../../contracts';

const categoryThemes = [
  { art: 'photo', categories: ['摄影', 'photography'], title: /摄影|拍摄|相机|构图|镜头|photo/i },
  {
    art: 'code',
    categories: ['编程', 'coding', 'programming'],
    title: /编程|代码|程序|python|java|typescript|c\+\+|c#|coding/i,
  },
  { art: 'design', categories: ['视觉设计'], title: /设计|海报|排版|配色|figma|原型|绘图|字体/i },
  {
    art: 'language',
    categories: ['语言交流'],
    title: /语言|英语|日语|口语|发音|五十音|对话|交流/i,
  },
  { art: 'music', categories: ['音乐'], title: /音乐|吉他|钢琴|乐器|识谱|和弦|节奏|音符|唱歌/i },
  { art: 'sports', categories: ['运动'], title: /运动|球|跑步|健身|步法|游泳|瑜伽/i },
  { art: 'office', categories: ['办公效率'], title: /办公|excel|ppt|表格|汇报|文档|公式|演示/i },
  { art: 'study', categories: ['学习方法'], title: /学习|课程|复习|错题|文献|检索|笔记|计划/i },
  { art: 'craft', categories: ['手作'], title: /手作|折纸|纸艺|钩针|针法|编织|毛线|手工/i },
  { art: 'life', categories: ['生活技能'], title: /生活|衣物|缝扣|修补|宿舍|收纳|整理|纽扣/i },
] as const;

export type PosterArt = (typeof categoryThemes)[number]['art'];

export function listingArtwork(listing: Listing): PosterArt | 'type' {
  const category = listing.category.trim().toLowerCase();
  // 分类和题名同时匹配才使用具象主题；未知或不相符的内容保持通用品牌封面。
  return (
    categoryThemes.find(
      (theme) =>
        theme.categories.some((name) => name === category) && theme.title.test(listing.title),
    )?.art ?? 'type'
  );
}
