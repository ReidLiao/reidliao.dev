'use client'

import React from 'react'

export function CategoryScrollFade({
  children,
}: {
  children: React.ReactNode
}) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [edges, setEdges] = React.useState({ left: false, right: false })

  const updateFade = React.useCallback(() => {
    const element = scrollRef.current
    if (!element) return

    const maxScrollLeft = element.scrollWidth - element.clientWidth
    const left = element.scrollLeft > 2
    const right = maxScrollLeft - element.scrollLeft > 2
    setEdges((prev) =>
      prev.left === left && prev.right === right ? prev : { left, right }
    )
  }, [])

  React.useEffect(() => {
    const element = scrollRef.current
    if (!element) return

    updateFade()
    window.addEventListener('resize', updateFade)

    if (typeof ResizeObserver === 'undefined') {
      return () => window.removeEventListener('resize', updateFade)
    }

    const resizeObserver = new ResizeObserver(updateFade)
    resizeObserver.observe(element)
    if (element.firstElementChild) {
      resizeObserver.observe(element.firstElementChild)
    }

    return () => {
      window.removeEventListener('resize', updateFade)
      resizeObserver.disconnect()
    }
  }, [updateFade])

  const maskImage =
    edges.left && edges.right
      ? 'linear-gradient(to right, transparent, black 20px, black calc(100% - 20px), transparent)'
      : edges.right
        ? 'linear-gradient(to right, black 0, black calc(100% - 20px), transparent)'
        : edges.left
          ? 'linear-gradient(to right, transparent, black 20px, black 100%)'
          : undefined

  return (
    <div className="relative min-w-0 flex-1">
      <div
        ref={scrollRef}
        onScroll={updateFade}
        style={
          maskImage
            ? { maskImage, WebkitMaskImage: maskImage }
            : undefined
        }
        className="flex min-w-0 scroll-px-6 gap-2 overflow-x-auto overscroll-x-contain px-1.5 py-1.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
    </div>
  )
}
