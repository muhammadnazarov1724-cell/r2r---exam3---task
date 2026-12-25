import { Check, Maximize2, MousePointer2, Search, Sparkles, WandSparkles } from "lucide-react";

function AiPreview() {
  return (
    <div aria-hidden="true" className="relative hidden h-[216px] overflow-hidden rounded-lg bg-[#191a1a] sm:block">
      <div className="absolute top-12 left-[18%] h-[120px] w-full rounded-xl border border-[#242526] bg-[#1e1f20] p-2 text-[10px] text-[#d5d6d7]">
        <span className="inline-flex items-center gap-1 rounded-md border border-[#333536] px-1 text-[9px]">
          <Sparkles size={9} /> Acme Corp
        </span>
        <p className="mt-1.5 text-[#a4a7aa]">Ask Plane AI</p>
        <div className="absolute top-9 left-2 w-[128px] rounded-md border border-[#2c2e2f] bg-[#222425] p-0.5 shadow-xl">
          <div className="flex h-6 items-center gap-1.5 px-1.5"><Search size={12} /> Ask <Check size={12} className="ml-auto" /></div>
          <div className="flex h-6 items-center gap-1.5 rounded bg-[#2c2e2f] px-1.5"><WandSparkles size={12} /> Build</div>
          <MousePointer2 size={22} className="absolute top-[44px] left-[49px] -rotate-12 fill-black text-white" />
        </div>
        <span className="absolute bottom-2 flex items-center gap-1 rounded-md border border-[#333536] px-1 py-0.5">
          <Search size={11} /> Ask
        </span>
      </div>
    </div>
  );
}

export function AiWidget() {
  return (
    <section>
      <div className="mb-[18px] flex h-6 items-center justify-between">
        <h2 className="font-semibold text-[#afb2b3]">Ask Plane AI</h2>
        <Maximize2 size={16} className="mr-1.5 text-[#c8cbcc]" />
      </div>
      <div className="grid items-center gap-5 rounded-lg border border-[#1b1c1d] p-4 sm:grid-cols-[37.6%_1fr] md:gap-8">
        <AiPreview />
        <div>
          <h3 className="text-lg font-medium">Plane AI can now take actions for you.</h3>
          <p className="mt-2 mb-4 leading-[22px] text-[#c8cbcc]">
            Use Build mode to create work items, cycles and more.<br />
            Activate now to start Plane AI actions.
          </p>
          <button disabled className="h-7 rounded-md bg-[#2994c9] px-2.5 text-[13px] font-medium text-[#061622]">
            Activate Plane AI
          </button>
        </div>
      </div>
    </section>
  );
}
