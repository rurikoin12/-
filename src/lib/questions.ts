import { Question } from '@/types'

// 书里价值观维度5个核心问题
const valuesCoreQuestions: Question[] = [
  {
    id: 'values-core-1',
    dimension: 'values',
    angle: '尊敬/钦佩角度',
    text: '你最尊敬的人（真实或虚构）是谁？他身上哪一点最打动你，让你觉得"我希望自己也能这样活"？',
    isCore: true,
  },
  {
    id: 'values-core-2',
    dimension: 'values',
    angle: '童年经历角度',
    text: '在你小时候和青春期，对现在的你影响最大的经历是什么？那段经历在你身上留下了什么？',
    isCore: true,
  },
  {
    id: 'values-core-3',
    dimension: 'values',
    angle: '社会不满角度',
    text: '你觉得现在的社会有什么不足？有什么现象让你忍不了，哪怕别人觉得无所谓？',
    isCore: true,
  },
  {
    id: 'values-core-4',
    dimension: 'values',
    angle: '他人镜子角度',
    text: '如果问身边最了解你的人："你觉得他在人生中最看重什么？"——你觉得他们会怎么回答？他们说过什么让你觉得"对，就是这个"的话吗？',
    isCore: true,
  },
  {
    id: 'values-core-5',
    dimension: 'values',
    angle: '传承角度',
    text: '如果你要给一个你在意的年轻人最重要的建议，你会说什么？反过来，你绝对不想告诉他的是什么？',
    isCore: true,
  },
]

// 才能维度5个核心问题
const talentsCoreQuestions: Question[] = [
  {
    id: 'talents-core-1',
    dimension: 'talents',
    angle: '充实体验角度',
    text: '在你迄今为止的人生中，最让你感到充实的体验是什么？做那件事的时候，你具体在做什么动作？',
    isCore: true,
  },
  {
    id: 'talents-core-2',
    dimension: 'talents',
    angle: '烦躁信号角度',
    text: '最近让你感到烦躁或心慌的是什么事？别人做不到但你觉得理所当然的事是什么？',
    isCore: true,
  },
  {
    id: 'talents-core-3',
    dimension: 'talents',
    angle: '他人反馈角度',
    text: '身边的人说过你哪些让你觉得"这对我来说很简单，没什么了不起"的夸奖？朋友遇到问题最常找你帮什么？',
    isCore: true,
  },
  {
    id: 'talents-core-4',
    dimension: 'talents',
    angle: '留恋工作角度',
    text: '如果明天你要离开现在的工作或角色，你最舍不得放手的是哪个部分？做什么事情时你会忘记时间、越做越有劲？',
    isCore: true,
  },
  {
    id: 'talents-core-5',
    dimension: 'talents',
    angle: '成果复盘角度',
    text: '你取得过什么让自己真正满意的成果？当时你是怎么做到的——具体采取了什么行动、经过了什么思考？',
    isCore: true,
  },
]

// 热情维度5个核心问题
const passionCoreQuestions: Question[] = [
  {
    id: 'passion-core-1',
    dimension: 'passion',
    angle: '花钱学习角度',
    text: '你现在即使花钱也想学习或体验的事情是什么？那个领域里有什么让你觉得"我想把这个弄明白"？',
    isCore: true,
  },
  {
    id: 'passion-core-2',
    dimension: 'passion',
    angle: '书架/收藏角度',
    text: '你的书架上（或收藏夹、截图里）反复出现的是什么类型的内容？不知为何就是会被吸引的领域是什么？',
    isCore: true,
  },
  {
    id: 'passion-core-3',
    dimension: 'passion',
    angle: '被拯救角度',
    text: '在你的人生里，有没有让你产生"遇到它真是太好了"感觉的领域或事物？那个东西如何改变了你？',
    isCore: true,
  },
  {
    id: 'passion-core-4',
    dimension: 'passion',
    angle: '感谢工作角度',
    text: '迄今为止，你最想向哪种工作或哪类人道谢？是什么让你觉得"有他们真好"？',
    isCore: true,
  },
  {
    id: 'passion-core-5',
    dimension: 'passion',
    angle: '社会愤怒角度',
    text: '你会对社会中的什么事情感到愤怒或忍不了？如果那个问题能被解决，你会有什么感受？',
    isCore: true,
  },
]

// 扩展池：从设计文档的49道题转化（价值观维度）
const valuesExtendedQuestions: Question[] = [
  {
    id: 'values-ext-1',
    dimension: 'values',
    angle: '愤怒/不满角度',
    text: '你最近一次真正感到愤怒或强烈不满是什么时候？发生了什么？',
    isCore: false,
  },
  {
    id: 'values-ext-2',
    dimension: 'values',
    angle: '愤怒/不满角度',
    text: '你见过最让你不舒服的人是什么样的？他做了什么让你反感？',
    isCore: false,
  },
  {
    id: 'values-ext-3',
    dimension: 'values',
    angle: '感动角度',
    text: '你什么时候会突然被感动，甚至眼眶发热？最近一次是什么情境？',
    isCore: false,
  },
  {
    id: 'values-ext-4',
    dimension: 'values',
    angle: '感动角度',
    text: '你看过或听过的故事里，哪个角色让你觉得"我希望自己也能这样活"？',
    isCore: false,
  },
  {
    id: 'values-ext-5',
    dimension: 'values',
    angle: '人生回顾角度',
    text: '假设你80岁回顾一生，什么样的经历会让你觉得这辈子没白活？',
    isCore: false,
  },
  {
    id: 'values-ext-6',
    dimension: 'values',
    angle: '人生回顾角度',
    text: '你最害怕在临死前后悔哪件事没做，或哪种生活没过上？',
    isCore: false,
  },
  {
    id: 'values-ext-7',
    dimension: 'values',
    angle: '人生回顾角度',
    text: '如果你的葬礼上，最亲近的人用一句话描述你，你希望那句话是什么？',
    isCore: false,
  },
  {
    id: 'values-ext-8',
    dimension: 'values',
    angle: '价值取舍角度',
    text: '金钱、自由、认可、安全感、影响力——如果只能选两个，你选哪两个？为什么？',
    isCore: false,
  },
  {
    id: 'values-ext-9',
    dimension: 'values',
    angle: '价值取舍角度',
    text: '你做过哪个决定，事后回想觉得"当时这么选是对的"？当时你依据的是什么？',
    isCore: false,
  },
  {
    id: 'values-ext-10',
    dimension: 'values',
    angle: '价值取舍角度',
    text: '你曾经为了坚持某个原则，付出过什么代价？',
    isCore: false,
  },
  {
    id: 'values-ext-11',
    dimension: 'values',
    angle: '身份认同角度',
    text: '你最不能接受别人怎么看你？（比如：懒惰、没用、不诚实……）',
    isCore: false,
  },
  {
    id: 'values-ext-12',
    dimension: 'values',
    angle: '身份认同角度',
    text: '什么样的生活状态，让你觉得自己活得最像自己？',
    isCore: false,
  },
  {
    id: 'values-ext-13',
    dimension: 'values',
    angle: '身份认同角度',
    text: '如果有人完全复制了你的外貌和能力，但有一样东西复制不了，那一样是什么？',
    isCore: false,
  },
  {
    id: 'values-ext-14',
    dimension: 'values',
    angle: '嫉妒指向角度',
    text: '你刷到别人的什么成就或生活状态时，会有一种"凭什么是他"的感觉？那个让你心里不舒服的东西，是什么？',
    isCore: false,
  },
]

// 扩展池：才能维度
const talentsExtendedQuestions: Question[] = [
  {
    id: 'talents-ext-1',
    dimension: 'talents',
    angle: '轻松完成角度',
    text: '别人觉得费劲，但你觉得理所当然、轻松就能做到的事是什么？',
    isCore: false,
  },
  {
    id: 'talents-ext-2',
    dimension: 'talents',
    angle: '轻松完成角度',
    text: '你小时候不需要人教，自然就会的事情是什么？',
    isCore: false,
  },
  {
    id: 'talents-ext-3',
    dimension: 'talents',
    angle: '被感谢角度',
    text: '在工作或生活中，你被感谢最多的是什么？对方说你帮了他什么？',
    isCore: false,
  },
  {
    id: 'talents-ext-4',
    dimension: 'talents',
    angle: '被感谢角度',
    text: '你在团队里通常承担什么角色？是因为别人主动交给你，还是你主动揽过来的？',
    isCore: false,
  },
  {
    id: 'talents-ext-5',
    dimension: 'talents',
    angle: '本能反应角度',
    text: '进入一个新环境，你第一个注意到的是什么？（氛围、逻辑、人际关系、问题……）',
    isCore: false,
  },
  {
    id: 'talents-ext-6',
    dimension: 'talents',
    angle: '本能反应角度',
    text: '遇到混乱或危机时，你的第一反应是什么？',
    isCore: false,
  },
  {
    id: 'talents-ext-7',
    dimension: 'talents',
    angle: '本能反应角度',
    text: '你和别人合作时，最容易产生摩擦的点是什么？（往往是你的标准比别人高的地方）',
    isCore: false,
  },
  {
    id: 'talents-ext-8',
    dimension: 'talents',
    angle: '时间投入角度',
    text: '你花了大量时间在什么技能或知识上，已经积累得比大多数人深？',
    isCore: false,
  },
  {
    id: 'talents-ext-9',
    dimension: 'talents',
    angle: '时间投入角度',
    text: '你在哪种工作节奏下最有效率？（独立深度思考、协调多方、快速行动……）',
    isCore: false,
  },
  {
    id: 'talents-ext-10',
    dimension: 'talents',
    angle: '反向挖掘角度',
    text: '你最大的一次失败或挫折是什么？从那件事里，你学到了什么关于自己的东西？',
    isCore: false,
  },
  {
    id: 'talents-ext-11',
    dimension: 'talents',
    angle: '反向挖掘角度',
    text: '你最不擅长什么？从它的对立面，能看到你擅长什么吗？',
    isCore: false,
  },
  {
    id: 'talents-ext-12',
    dimension: 'talents',
    angle: '能量增减角度',
    text: '做完哪类事情之后，你会感到精力更充沛、而不是被掏空？哪类事情做完让你精疲力竭，哪怕你做得不错？',
    isCore: false,
  },
]

// 扩展池：热情维度
const passionExtendedQuestions: Question[] = [
  {
    id: 'passion-ext-1',
    dimension: 'passion',
    angle: '时间流逝角度',
    text: '你做什么事情时最容易忘记时间？能描述一次具体的经历吗？',
    isCore: false,
  },
  {
    id: 'passion-ext-2',
    dimension: 'passion',
    angle: '时间流逝角度',
    text: '你愿意在没有任何报酬的情况下，花几个小时研究的是什么？',
    isCore: false,
  },
  {
    id: 'passion-ext-3',
    dimension: 'passion',
    angle: '金钱流向角度',
    text: '你的钱自然而然流向了什么地方？（不是"应该花"，是"忍不住花"）',
    isCore: false,
  },
  {
    id: 'passion-ext-4',
    dimension: 'passion',
    angle: '金钱流向角度',
    text: '如果给你一笔自由资金，不能存起来必须用掉，你会花在哪里？',
    isCore: false,
  },
  {
    id: 'passion-ext-5',
    dimension: 'passion',
    angle: '好奇心角度',
    text: '你会主动去深挖、研究的话题是什么？即使没人要求你？',
    isCore: false,
  },
  {
    id: 'passion-ext-6',
    dimension: 'passion',
    angle: '好奇心角度',
    text: '和朋友聊天时，你最容易停不下来、越说越起劲的话题是什么？',
    isCore: false,
  },
  {
    id: 'passion-ext-7',
    dimension: 'passion',
    angle: '童年沉迷角度',
    text: '你小时候最沉迷的游戏或活动是什么？吸引你的是哪个部分？',
    isCore: false,
  },
  {
    id: 'passion-ext-8',
    dimension: 'passion',
    angle: '童年沉迷角度',
    text: '你有没有某个爱好或兴趣，坚持了很多年，哪怕中间有过放弃又捡起来？',
    isCore: false,
  },
  {
    id: 'passion-ext-9',
    dimension: 'passion',
    angle: '问题意识角度',
    text: '你看到生活里什么问题时，会忍不住想"要是能解决这个就好了"？',
    isCore: false,
  },
  {
    id: 'passion-ext-10',
    dimension: 'passion',
    angle: '问题意识角度',
    text: '如果可以用余生专注研究一个问题，你会选什么？',
    isCore: false,
  },
  {
    id: 'passion-ext-11',
    dimension: 'passion',
    angle: '嫉妒指向角度',
    text: '你最羡慕哪种人的工作或生活方式？具体羡慕的是哪个部分——是他做的事本身，还是他的状态和自由度？',
    isCore: false,
  },
]

export const allQuestions: Question[] = [
  ...valuesCoreQuestions,
  ...talentsCoreQuestions,
  ...passionCoreQuestions,
  ...valuesExtendedQuestions,
  ...talentsExtendedQuestions,
  ...passionExtendedQuestions,
]

export const getCoreQuestions = (dimension: string): Question[] =>
  allQuestions.filter((q) => q.dimension === dimension && q.isCore)

export const getExtendedQuestions = (dimension: string): Question[] =>
  allQuestions.filter((q) => q.dimension === dimension && !q.isCore)

export const getQuestionById = (id: string): Question | undefined =>
  allQuestions.find((q) => q.id === id)

export const DIMENSION_LABELS: Record<string, string> = {
  values: '价值观',
  talents: '才能',
  passion: '热情',
}
