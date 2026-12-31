import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'product',
  title: '产品',
  type: 'document',
  validation: (rule) =>
    rule.custom((doc) =>
      /^paid\.[\w-]+$/.test(String(doc?._id).replace(/^drafts\./, ''))
        ? true
        : '请使用内容管理中的「新建产品」创建受保护的文档。'
    ),
  fields: [
    defineField({
      name: 'name',
      title: '名称',
      type: 'string',
      validation: (r) => r.required().max(100),
    }),
    defineField({
      name: 'price',
      title: '价格（元）',
      type: 'number',
      validation: (r) => r.required().positive().precision(2),
    }),
    defineField({
      name: 'kind',
      title: '交付方式',
      type: 'string',
      options: {
        list: [
          { title: '文章全文', value: 'article' },
          { title: '夸克下载', value: 'download' },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'quarkUrl',
      title: '夸克链接',
      type: 'url',
      hidden: ({ document }) => document?.kind !== 'download',
      validation: (r) =>
        r.custom((value, { document }) => {
          if (document?.kind !== 'download') return true
          return typeof value === 'string' &&
            /^https:\/\/pan\.quark\.cn\/s\/[^\s]+$/.test(value)
            ? true
            : '请填写 https://pan.quark.cn/s/ 开头的分享链接'
        }),
    }),
    defineField({
      name: 'body',
      title: '付费全文',
      type: 'blockContent',
      hidden: ({ document }) => document?.kind !== 'article',
      validation: (r) =>
        r.custom((value, { document }) => {
          if (document?.kind !== 'article') return true
          if (!Array.isArray(value) || !value.length) return '请填写付费全文'
          return value.some(
            (block: { _type: string }) => block._type === 'purchase'
          )
            ? '全文里不能嵌套购买块'
            : true
        }),
    }),
  ],
  preview: {
    select: { title: 'name', price: 'price', kind: 'kind' },
    prepare: ({ title, price, kind }) => ({
      title,
      subtitle: (kind === 'article' ? '付费阅读' : '付费下载') + ' · ¥' + price,
    }),
  },
})
