/**
 * Shared form card wrapper used by both Homepage calculator and Dashboard setup.
 * Recycles the exact same visual container from the homepage.
 * @param {React.ReactNode} children - Child content
 * @param {string} [className] - Additional CSS classes
 * @param {React.CSSProperties} [style] - Inline styles
 */
export default function FormCard({ children, className = '', style }) {
  return (
    <div
      className={`bg-canvas border border-hairline rounded-md p-lg sm:p-xl shadow-sm animate-fade-in-up ${className}`}
      style={style}
    >
      {children}
    </div>
  )
}