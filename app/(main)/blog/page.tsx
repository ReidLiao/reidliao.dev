import { BlogListing } from './BlogListing'

export { metadata } from './BlogListing'

export const revalidate = 600

export default function BlogPage() {
  return <BlogListing />
}
