// Small Sillu for avatars and the logo: the Blender render, no WebGL.
export default function SilluAvatar({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/sillu-avatar.webp"
      alt=""
      width={size}
      height={size}
      className={`shrink-0 select-none object-contain ${className}`}
      style={{ width: size, height: size }}
      draggable={false}
    />
  );
}
