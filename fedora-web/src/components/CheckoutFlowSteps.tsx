import { Icons } from './Icons';

const steps = [
  {
    icon: Icons.Shop,
    title: 'Choose product',
    text: 'Script Hub, External, or the bundle.',
  },
  {
    icon: Icons.Shield,
    title: 'Secure checkout',
    text: 'Pay on Fedora.vip with card or crypto.',
  },
  {
    icon: Icons.Zap,
    title: 'Instant key',
    text: 'Delivered to your email and dashboard.',
  },
  {
    icon: Icons.Code,
    title: 'Activate',
    text: 'Load up and you are ready to go.',
  },
];

interface CheckoutFlowStepsProps {
  activeStep?: number;
}

export function CheckoutFlowSteps({ activeStep = 2 }: CheckoutFlowStepsProps) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map(({ icon: Icon, title, text }, i) => {
        const step = i + 1;
        const active = step === activeStep;
        const done = step < activeStep;

        return (
          <li
            key={title}
            className={`rounded-xl border px-4 py-3.5 ${
              active
                ? 'border-brand/30 bg-brand/10'
                : done
                  ? 'border-white/[0.08] bg-white/[0.03]'
                  : 'border-white/[0.06] bg-white/[0.02]'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className={`icon-box-sm ${active ? 'border-brand/30 bg-brand/15' : ''}`}>
                <Icon size={14} className={active || done ? 'text-brand' : 'text-zinc-500'} />
              </span>
              <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                Step {step}
              </span>
            </div>
            <p className="mt-2 text-sm font-medium text-zinc-200">{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">{text}</p>
          </li>
        );
      })}
    </ol>
  );
}
