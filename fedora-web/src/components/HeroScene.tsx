export function HeroScene() {
  const heights = ['h-full', 'h-[calc(100%-90px)] mt-[90px]', 'h-[calc(100%-170px)] mt-[170px]', 'h-[calc(100%-250px)] mt-[250px] opacity-45'];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute -left-4 top-0 flex h-full gap-3.5"
        style={{ transform: 'perspective(560px) rotateY(20deg)', transformOrigin: 'left center' }}
      >
        {heights.map((h, i) => (
          <div key={`l-${i}`} className={`hero-pillar ${h}`} />
        ))}
      </div>
      <div
        className="absolute -right-4 top-0 flex h-full flex-row-reverse gap-3.5"
        style={{ transform: 'perspective(560px) rotateY(-20deg)', transformOrigin: 'right center' }}
      >
        {heights.map((h, i) => (
          <div key={`r-${i}`} className={`hero-pillar ${h}`} />
        ))}
      </div>
      <div
        className="absolute left-1/2 top-[-100px] h-[700px] w-[1100px] -translate-x-1/2 opacity-80 blur-[55px]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 22%, rgba(56,189,248,0.18) 0%, rgba(14,165,233,0.08) 36%, transparent 66%)',
        }}
      />
    </div>
  );
}
