export const CHAPTER_META = [
  { slug: '01-overview', icon: '◈', description: '从平台能力、控制台边界到角色权限与工作区状态，快速建立完整认知。' },
  { slug: '02-quick-start', icon: '▸', description: '从首次登录、组织初始化到成功部署，用一条任务路径完成平台入门。' },
  { slug: '03-workbench', icon: '⌂', description: '用一分钟完成日常巡检：看指标、处理待办、跟进迭代并确认业务空间。' },
  { slug: '04-projects', icon: '⌁', description: '按项目状态完成创建、审核、发布、运维与归档的全生命周期操作。' },
  { slug: '05-agents-knowledge', icon: '◇', description: '智能体生命周期、新建配置、对话调试与知识库检索。' },
  { slug: '06-products-releases', icon: '▦', description: '从产品建模、迭代与工作项到工作流、发布计划和交付版本的完整协作路径。' },
  { slug: '07-delivery-runtime', icon: '⬢', description: '构建中心、定时构建、运行实例与 Kubernetes 插件入口。' },
  { slug: '08-kubernetes-plugin', icon: '⎈', description: 'Kubernetes 集群、工作负载、网络、存储、安全、运维与扩展能力。' },
  { slug: '09-file-center', icon: '▤', description: '文件浏览、回收站、传输中心、统一检索与治理面。' },
  { slug: '10-config-integration', icon: '⚙', description: '密钥管理、Webhook 触发构建与 MCP 集成（Cursor 等 AI 客户端）。' },
  { slug: '11-observability', icon: '◎', description: '监控概览、日志查看器、操作日志、审计、服务器状态与站内信。' },
  { slug: '12-admin-console', icon: '⌗', description: '成员、角色、API Token、菜单/接口/数据策略与插件管理。' },
  { slug: '13-platform-ops', icon: '⬡', description: '平台配置要点与接入新集群的标准流程。' },
  { slug: '14-faq', icon: '?', description: '使用过程中最常见的疑问与排查路径。' },
  { slug: '15-glossary', icon: '≡', description: '平台术语与概念速查。' },
  { slug: '16-appendix', icon: '⊞', description: '路由索引、状态枚举中文对照与需要管理员确认的提示。' },
];

const LOCAL_CHAPTERS = [
  {
    kind: 'local',
    sourceNumber: null,
    number: 8,
    title: 'Kubernetes 插件',
    lines: [],
  },
];

export function buildChapterPlan(sourceChapters) {
  const sourcePlan = sourceChapters.map((chapter) => {
    const number = chapter.sourceNumber > 7 ? chapter.sourceNumber + 1 : chapter.sourceNumber;
    return {
      ...chapter,
      kind: 'source',
      number,
    };
  });

  return [...sourcePlan, ...LOCAL_CHAPTERS]
    .sort((a, b) => a.number - b.number)
    .map((chapter) => {
      const meta = CHAPTER_META[chapter.number - 1];
      if (!meta) throw new Error(`缺少第 ${chapter.number} 章的元数据`);
      return { ...chapter, ...meta };
    });
}
