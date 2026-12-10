export const resourceCategories = [
  { title: '软件与工具', value: 'software' },
  { title: '文档与素材', value: 'materials' },
  { title: '教程', value: 'tutorials' },
] as const

export type ResourceCategory = (typeof resourceCategories)[number]['value']
