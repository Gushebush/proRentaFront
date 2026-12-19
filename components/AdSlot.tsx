export default function AdSlot({ className = "" }: { className?: string }) {
  return (
    <aside className={`card ad ${className}`} aria-label="Реклама">
      <p className="pixel">здесь может быть ваша реклама</p>
    </aside>
  );
}
