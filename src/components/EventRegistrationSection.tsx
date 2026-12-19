import TicketSelector from "@/components/TicketSelector";
import { isEventCompleted, type Event } from "@/lib/data/events";

export default function EventRegistrationSection({ event }: { event: Event }) {
  const completed = isEventCompleted(event);

  return (
    <section
      id="tickets"
      className="scroll-mt-24 border-t border-[#E5E7EB] bg-[#FAF9F6] py-16"
      aria-labelledby="tickets-heading"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8F6B22]">
            Registration &amp; Fees
          </p>
          <h2
            id="tickets-heading"
            className="flourish mt-2 font-display text-3xl font-bold text-[#071B33]"
          >
            Delegate Registration &amp; Pricing
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
            Select your attendance category below. Eligible GIRSD members receive an automatic 10% reduction at secure checkout.
          </p>
        </div>

        <div className="mt-8">
          {completed ? (
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center shadow-card">
              <p className="font-display text-xl font-bold text-[#071B33]">
                Event Completed
              </p>
              <p className="mt-2 text-sm text-slate-600">
                This event has concluded and delegate registration is closed.
              </p>
            </div>
          ) : (
            <TicketSelector event={event} tiers={event.tickets ?? []} />
          )}
        </div>
      </div>
    </section>
  );
}
