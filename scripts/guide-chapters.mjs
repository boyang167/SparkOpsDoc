export const CHAPTER_META = [
  { slug: '01-overview', icon: '◈', description: '多租户 Agent 控制面、三个控制台、角色权限与工作区开关。' },
  { slug: '02-quick-start', icon: '▸', description: '登录、注册、创建组织与工作区，以及十分钟跑通第一条链路。' },
  { slug: '03-workbench', icon: '⌂', description: '工作台指标条、主区面板、业务空间与 /dashboard 的区别。' },
  { slug: '04-projects', icon: '⌁', description: '项目生命周期、创建与审核、工作台、发布回滚、运行环境与配置。' },
  { slug: '05-agents-knowledge', icon: '◇', description: '智能体生命周期、新建配置、对话调试与知识库检索。' },
  { slug: '06-products-releases', icon: '▦', description: '产品、迭代与工作项、工作流、发布计划与兼容页面说明。' },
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
