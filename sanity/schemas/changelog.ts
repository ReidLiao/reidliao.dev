import { defineField, defineType } from 'sanity'

const kindTitles: Record<string, string> = {
  update: '近期迭代',
  release: '正式版本',
  milestone: '早期里程碑',
}

export default defineType({
  name: 'changelog',
  title: '更新记录',
  type: 'document',
  fields: [
    defineField({
      name: 'date',
      title: '日期',
      type: 'string',
      description: '必填，格式为 YYYY-MM-DD（如 2026-12-31）；早期记录兼容 YYYY-MM。',
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (Rule) =>
        Rule.required().regex(/^\d{4}-\d{2}(?:-\d{2})?$/, {
          name: 'YYYY-MM-DD 或 YYYY-MM',
        }),
    }),
    defineField({
      name: 'kind',
      title: '类型',
      type: 'string',
      initialValue: 'update',
      options: {
        layout: 'radio',
        list: [
          { title: '近期迭代', value: 'update' },
          { title: '正式版本', value: 'release' },
          { title: '早期里程碑（折叠归档）', value: 'milestone' },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'title',
      title: '标题',
      type: 'string',
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: 'version',
      title: '版本号',
      type: 'string',
      description: '正式版本填写，如 v1.5.0；近期迭代留空。',
      hidden: ({ document }) => document?.kind !== 'release',
      validation: (Rule) =>
        Rule.custom((value, { document }) => {
          if (document?.kind === 'release' && !value?.trim()) {
            return '正式版本请填写版本号（如 v1.5.0）'
          }
          if (document?.kind !== 'release' && value?.trim()) {
            return '非正式版本请将版本号留空'
          }
          return true
        }),
    }),
    defineField({
      name: 'detail',
      title: '描述',
      type: 'text',
      rows: 4,
      description: '纯文本描述本次改动内容。',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'highlights',
      title: '标签',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      description: '选填，最多 3 个关键词标签。',
      validation: (Rule) => Rule.max(3),
    }),
    defineField({
      name: 'sortOrder',
      title: '同日期排序权重',
      type: 'number',
      hidden: true,
    }),
  ],
  orderings: [
    {
      title: '日期倒序（最新在前）',
      name: 'dateDesc',
      by: [
        { field: 'date', direction: 'desc' },
        { field: 'sortOrder', direction: 'desc' },
      ],
    },
    {
      title: '日期正序（最早在前）',
      name: 'dateAsc',
      by: [
        { field: 'date', direction: 'asc' },
        { field: 'sortOrder', direction: 'asc' },
      ],
    },
  ],
  preview: {
    select: {
      title: 'title',
      date: 'date',
      version: 'version',
      kind: 'kind',
    },
    prepare({ title, date, version, kind }) {
      const kindLabel = kindTitles[kind ?? ''] ?? ''
      const meta = [date, version, kindLabel].filter(Boolean).join(' · ')
      return {
        title: title || '未命名更新记录',
        subtitle: meta,
      }
    },
  },
})
