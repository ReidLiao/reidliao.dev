import { defineField, defineType } from 'sanity'
import { z } from 'zod'

import { Layers3Icon } from '~/assets'

export const Project = z.object({
  _id: z.string(),
  name: z.string(),
  url: z.string().url(),
  description: z.string().optional().nullable(),
  group: z.string().optional().nullable(),
  badge: z.string().optional().nullable(),
  usage: z.string().optional().nullable(),
  region: z.string().optional().nullable(),
  highlight: z.string().optional().nullable(),
  icon: z
    .object({
      _ref: z.string().optional(),
      asset: z.any().optional(),
    })
    .optional()
    .nullable(),
})
export type Project = z.infer<typeof Project>

export default defineType({
  name: 'project',
  title: '机房',
  type: 'document',
  icon: Layers3Icon,
  fields: [
    defineField({
      name: 'name',
      title: '名字',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'url',
      title: '链接',
      type: 'url',
      validation: (Rule) =>
        Rule.required().uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'description',
      title: '简介',
      type: 'text',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'group',
      title: '分组',
      type: 'string',
      description:
        '推荐填写标准分组名：本站在用、云厂商长效优惠、对象存储；也可填写任意新分组名（前台会自动新建对应分区）；留空时按徽章归类或归入“其他服务”。',
    }),
    defineField({
      name: 'badge',
      title: '徽章',
      type: 'string',
      description:
        '可选；填「本站在用」会自动置顶至顶部重点区（墨绿徽章），填「优惠 / 长效优惠 / 限时」显示琥珀徽章，其他文字显示中性徽章；留空不显示。',
      validation: (Rule) => Rule.max(20),
    }),
    defineField({
      name: 'usage',
      title: '适用场景',
      type: 'string',
      description: '可选；卡片规格条展示的适用场景，例如：主站轻量建站、全线新购折扣、图片与备份存储。',
      validation: (Rule) => Rule.max(40),
    }),
    defineField({
      name: 'region',
      title: '区域 / 线路',
      type: 'string',
      description: '可选；卡片规格条展示的区域或线路，例如：香港节点、洛杉矶 CN2 GIA、同地域内网免流。',
      validation: (Rule) => Rule.max(40),
    }),
    defineField({
      name: 'highlight',
      title: '核心特点 / 参考价位',
      type: 'string',
      description: '可选；卡片规格条展示的核心配置或参考价，例如：2 核 2G 轻量、年付 38 元起、约 0.12 元/GB/月。',
      validation: (Rule) => Rule.max(40),
    }),
    defineField({
      name: 'icon',
      title: '图片',
      type: 'image',
      options: {
        hotspot: true,
      },
      validation: (Rule) => Rule.required(),
    }),
  ],
})
