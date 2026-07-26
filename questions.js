/*
 * 题目数据与评分权重。
 * scores 控制八种人格的倾向，metrics 用于生成报告中的三项动态数据。
 */
const LOVE_QUESTIONS = [
  {
    chapter: '靠近',
    text: '当你发现自己开始在意一个人，你更可能？',
    options: [
      { text: '制造自然相处的机会，让关系慢慢发生', scores: { moon: 3, butterfly: 1 }, metrics: [45, 72, 58] },
      { text: '直接释放好感，看看对方是否愿意回应', scores: { sun: 3, fire: 1 }, metrics: [92, 54, 66] },
      { text: '先记住对方的偏好，用行动表达在意', scores: { leaf: 3, blossom: 1 }, metrics: [48, 78, 42] },
      { text: '保持原本的生活节奏，确认彼此是否契合', scores: { sparkle: 2, diamond: 2 }, metrics: [58, 45, 92] }
    ]
  },
  {
    chapter: '靠近',
    text: '一段关系最让你心动的开场是？',
    options: [
      { text: '从默契的日常里，逐渐读懂彼此', scores: { moon: 2, leaf: 2 }, metrics: [42, 75, 52] },
      { text: '毫不掩饰的偏爱，热烈而真诚', scores: { sun: 3, blossom: 1 }, metrics: [95, 62, 38] },
      { text: '一次很深的对话，感到灵魂被看见', scores: { butterfly: 3, blossom: 1 }, metrics: [60, 96, 45] },
      { text: '各自闪耀，却对彼此持续好奇', scores: { sparkle: 2, fire: 2 }, metrics: [65, 53, 96] }
    ]
  },
  {
    chapter: '确认',
    text: '当关系从暧昧走向确定，你最看重什么？',
    options: [
      { text: '对方的承诺与行动能否保持一致', scores: { diamond: 3, leaf: 1 }, metrics: [58, 55, 68] },
      { text: '我们是否愿意坦率表达真实感受', scores: { sun: 2, butterfly: 2 }, metrics: [88, 86, 38] },
      { text: '彼此在一起时，能不能真正放松', scores: { blossom: 3, moon: 1 }, metrics: [50, 82, 45] },
      { text: '亲密之外，是否仍尊重各自的边界', scores: { fire: 2, sparkle: 2 }, metrics: [62, 48, 96] }
    ]
  },
  {
    chapter: '安全感',
    text: '哪一个瞬间最容易让你感到被爱？',
    options: [
      { text: '对方记得我随口提过的小事', scores: { butterfly: 2, leaf: 2 }, metrics: [48, 94, 38] },
      { text: '需要时，对方总是及时出现在身边', scores: { blossom: 2, sun: 2 }, metrics: [78, 80, 32] },
      { text: '我们认真讨论未来，也把彼此写进计划', scores: { diamond: 3, moon: 1 }, metrics: [61, 48, 65] },
      { text: '对方欣赏我的独立，也不试图改变我', scores: { fire: 3, sparkle: 1 }, metrics: [64, 46, 98] }
    ]
  },
  {
    chapter: '表达',
    text: '你更习惯用哪种方式表达喜欢？',
    options: [
      { text: '把喜欢说出来，给对方明确的回应', scores: { sun: 3, fire: 1 }, metrics: [98, 58, 62] },
      { text: '照顾细节，让对方在日常里感受到', scores: { leaf: 3, blossom: 1 }, metrics: [52, 80, 42] },
      { text: '分享内心世界，建立只属于彼此的连接', scores: { butterfly: 3, moon: 1 }, metrics: [64, 96, 46] },
      { text: '支持对方成为自己，给爱留下呼吸感', scores: { sparkle: 2, diamond: 1, fire: 1 }, metrics: [55, 49, 94] }
    ]
  },
  {
    chapter: '日常',
    text: '理想的恋爱日常，更接近哪一种画面？',
    options: [
      { text: '常常见面，把生活里的小事都分享给彼此', scores: { sun: 2, blossom: 2 }, metrics: [86, 76, 30] },
      { text: '安静地待在一起，各做各的也很安心', scores: { moon: 2, leaf: 2 }, metrics: [38, 66, 68] },
      { text: '一起规划目标，在成长中成为更好的搭档', scores: { diamond: 3, fire: 1 }, metrics: [62, 45, 82] },
      { text: '保留新鲜感，持续探索不一样的体验', scores: { sparkle: 3, butterfly: 1 }, metrics: [70, 68, 90] }
    ]
  },
  {
    chapter: '分歧',
    text: '发生分歧后，你通常需要什么？',
    options: [
      { text: '先独处整理情绪，再把问题讲清楚', scores: { moon: 2, diamond: 2 }, metrics: [48, 70, 88] },
      { text: '尽快沟通，不喜欢让误会停留太久', scores: { sun: 3, blossom: 1 }, metrics: [94, 75, 38] },
      { text: '确认彼此仍然相爱，再讨论谁对谁错', scores: { butterfly: 2, blossom: 2 }, metrics: [62, 98, 32] },
      { text: '尊重不同，不把每个分歧都变成输赢', scores: { fire: 2, sparkle: 2 }, metrics: [66, 52, 94] }
    ]
  },
  {
    chapter: '边界',
    text: '如果对方需要很多个人空间，你的第一反应是？',
    options: [
      { text: '理解，每个人都需要自己的世界', scores: { sparkle: 2, fire: 2 }, metrics: [52, 45, 99] },
      { text: '尊重，但希望对方提前说明而不是消失', scores: { diamond: 3, moon: 1 }, metrics: [65, 58, 78] },
      { text: '会有些不安，需要一个明确的情感确认', scores: { butterfly: 2, blossom: 2 }, metrics: [68, 97, 32] },
      { text: '主动陪伴，试着了解对方正在经历什么', scores: { sun: 2, leaf: 2 }, metrics: [86, 81, 36] }
    ]
  },
  {
    chapter: '需要',
    text: '关系里你最难开口说出的需要是？',
    options: [
      { text: '希望你主动一点，让我确定自己很重要', scores: { moon: 2, butterfly: 2 }, metrics: [40, 91, 45] },
      { text: '希望我的付出被看见，也被认真回应', scores: { leaf: 2, blossom: 2 }, metrics: [55, 82, 38] },
      { text: '希望我们保持热度，不把爱变成理所当然', scores: { sun: 3, sparkle: 1 }, metrics: [90, 70, 42] },
      { text: '希望亲密不会吞没我的自由与自我', scores: { fire: 3, diamond: 1 }, metrics: [61, 48, 98] }
    ]
  },
  {
    chapter: '陪伴',
    text: '对方情绪低落时，你更自然的做法是？',
    options: [
      { text: '先听懂对方真正的感受，不急着给答案', scores: { butterfly: 3, blossom: 1 }, metrics: [50, 99, 38] },
      { text: '默默做些实际的事，让对方轻松一点', scores: { leaf: 3, diamond: 1 }, metrics: [46, 75, 52] },
      { text: '陪着对方，用拥抱和肯定传递力量', scores: { blossom: 2, sun: 2 }, metrics: [82, 88, 30] },
      { text: '给对方空间，相信TA有恢复自己的能力', scores: { fire: 2, sparkle: 2 }, metrics: [48, 48, 96] }
    ]
  },
  {
    chapter: '心动',
    text: '你最容易被一个人的哪种特质吸引？',
    options: [
      { text: '真诚热烈，对生活有清晰的热爱', scores: { sun: 2, sparkle: 2 }, metrics: [86, 60, 66] },
      { text: '温柔可靠，能接住细微的情绪', scores: { blossom: 2, butterfly: 2 }, metrics: [55, 96, 35] },
      { text: '沉稳有担当，让人愿意放心依靠', scores: { leaf: 2, diamond: 2 }, metrics: [54, 56, 65] },
      { text: '自洽有边界，不需要用关系证明自己', scores: { fire: 3, moon: 1 }, metrics: [60, 45, 99] }
    ]
  },
  {
    chapter: '未来',
    text: '想到“长久”时，你认为更重要的是？',
    options: [
      { text: '持续选择彼此，把喜欢落实成稳定行动', scores: { leaf: 2, moon: 2 }, metrics: [47, 65, 58] },
      { text: '保持表达，让关系始终有真实的温度', scores: { sun: 2, blossom: 2 }, metrics: [93, 79, 36] },
      { text: '共同成长，对未来拥有相近的方向', scores: { diamond: 3, sparkle: 1 }, metrics: [63, 48, 84] },
      { text: '允许变化，在不同阶段重新认识彼此', scores: { sparkle: 2, butterfly: 1, fire: 1 }, metrics: [60, 77, 91] }
    ]
  },
  {
    chapter: '真实',
    text: '在亲密关系里，你更像哪一种自己？',
    options: [
      { text: '比平时柔软，也更容易感受到情绪变化', scores: { butterfly: 3, moon: 1 }, metrics: [52, 99, 42] },
      { text: '会很认真地照顾两个人的生活与未来', scores: { leaf: 2, diamond: 2 }, metrics: [54, 64, 58] },
      { text: '愿意主动创造快乐，让爱保持鲜活', scores: { sun: 2, blossom: 1, sparkle: 1 }, metrics: [95, 75, 45] },
      { text: '仍然完整独立，也更愿意分享自己的世界', scores: { fire: 3, sparkle: 1 }, metrics: [70, 52, 98] }
    ]
  },
  {
    chapter: '修复',
    text: '一段关系出现疲惫感时，你更倾向于？',
    options: [
      { text: '回看彼此的需求，找到问题真正的起点', scores: { diamond: 2, butterfly: 2 }, metrics: [62, 90, 68] },
      { text: '创造新的共同体验，重新找回心动', scores: { sparkle: 2, sun: 2 }, metrics: [90, 70, 72] },
      { text: '用更稳定的陪伴，慢慢修复信任', scores: { leaf: 2, blossom: 2 }, metrics: [48, 82, 42] },
      { text: '诚实判断是否仍适合，不勉强维持形式', scores: { fire: 3, moon: 1 }, metrics: [65, 50, 99] }
    ]
  },
  {
    chapter: '答案',
    text: '如果爱是一封信，你希望它最后写着？',
    options: [
      { text: '谢谢你让我相信，慢一点也会抵达', scores: { moon: 3, leaf: 1 }, metrics: [42, 72, 60] },
      { text: '遇见你以后，我更勇敢地表达真心', scores: { sun: 3, butterfly: 1 }, metrics: [98, 82, 42] },
      { text: '我们照亮彼此，也始终拥有自己的光', scores: { fire: 2, sparkle: 2 }, metrics: [68, 58, 98] },
      { text: '爱不是答案，是我们一起成长的过程', scores: { diamond: 2, blossom: 2 }, metrics: [62, 71, 75] }
    ]
  }
];
