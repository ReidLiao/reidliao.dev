import { defineField, defineType } from 'sanity'

import { resourceTitleColors } from '~/config/resources'

export default defineType({
  name: 'resource',
  title: '资源',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: '名称',
      type: 'string',
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: 'summary',
      title: '一句话介绍',
      type: 'string',
      description: '选填，显示在资源名称下方。',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'titleColor',
      title: '标题颜色',
      type: 'string',
      initialValue: 'default',
      options: {
        list: Object.entries(resourceTitleColors).map(([value, { title }]) => ({ title, value })),
      },
    }),
    defineField({
      name: 'paid', title: '是否付费', type: 'boolean', initialValue: false,
      description: '付费前请清空公开网盘链接，已公开的链接请先在网盘更换。',
      validation: (rule) => rule.custom((paid, { document }) =>
        paid && (document?.url || (Array.isArray(document?.downloadLinks) && document.downloadLinks.length))
          ? '请先删除免费链接和旧夸克链接，付费地址只存入产品。' : true),
    }),
    defineField({
      name: 'product', title: '下载产品', type: 'reference', to: [{ type: 'product' }],
      options: { disableNew: true, filter: 'kind == "download" && _id in path("paid.*")' },
      hidden: ({ document }) => !document?.paid,
      validation: (rule) => rule.custom((ref, { document }) => document?.paid && !ref ? '请选择下载产品' : true),
    }),
    defineField({
      name: 'price', title: '价格（元）', type: 'number',
      description: '留空沿用产品价格，填写后仅用于本资源入口。相同产品只需购买一次。',
      hidden: ({ document }) => !document?.paid,
      validation: (rule) => rule.positive().precision(2),
    }),
    defineField({
      name: 'downloadLinks',
      title: '下载链接',
      type: 'array',
      of: [{
        type: 'object',
        name: 'downloadLink',
        fields: [
          defineField({
            name: 'name', title: '网盘名称', type: 'string', initialValue: '夸克网盘',
            validation: (rule) => rule.required().regex(/\S/, { name: '非空名称' }),
          }),
          defineField({
            name: 'url', title: '链接', type: 'url',
            validation: (rule) => rule.required().uri({ scheme: ['http', 'https'] }),
          }),
        ],
        preview: { select: { title: 'name', subtitle: 'url' } },
      }],
      validation: (rule) => rule.custom((links, { document }) =>
        document?.paid || links?.length || document?.url ? true : '请至少添加一个下载链接。'
      ),
    }),
    defineField({ name: 'url', title: '旧夸克链接', type: 'url', hidden: ({ value }) => !value }),
    defineField({
      name: 'publishedAt',
      title: '发布时间',
      type: 'date',
      options: { dateFormat: 'YYYY-MM-DD' },
    }),
    defineField({
      name: 'uploaderAvatar',
      title: '上传者头像',
      type: 'image',
      description: '选填，留空时使用网站头像。',
      options: { hotspot: true },
    }),
    defineField({
      name: 'formats',
      title: '格式',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      description: '可添加多个，按此处顺序显示；每项填写一个 Badge 文案。',
    }),
    defineField({ name: 'format', title: '旧格式', type: 'string', hidden: true }),
    defineField({
      name: 'size',
      title: '大小',
      type: 'string',
      description: '例如：1.2 GB',
      validation: (Rule) => Rule.max(80),
    }),
    defineField({ name: 'storage', title: '旧网盘标签', type: 'string', hidden: true }),
  ],
  preview: { select: { title: 'name' } },
})
