"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Check, CheckCircle2, Copy, CreditCard, Loader2, Search } from "lucide-react";
import { getBookingAction } from "@/app/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PageBackdrop, SiteFooter, SiteNav } from "@/components/SiteChrome";
import { cn } from "@/lib/utils";

type Booking = {
  reference: string;
  status: string;
  guest_name: string;
  room_type: string;
  arrival_date: string;
  checkout_date: string;
  total_cost: number | string;
  amount_paid: number | string;
};

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });
const fmtDate = (v: string) => {
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : dateFmt.format(d);
};
const money = (v: number | string) => (Number.isFinite(Number(v)) ? gbp.format(Number(v)) : String(v));

const STATUS: Record<string, string> = {
  BOOKED: "border-emerald-400/40 bg-emerald-400/15 text-emerald-200",
  LOCKED: "border-gold/50 bg-gold/15 text-gold-soft",
};

export default function GuestPortal() {
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErr, setFieldErr] = useState<{ ref?: string; name?: string }>({});
  const [copied, setCopied] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleCopy = async () => {
    if (!booking?.reference) return;
    try {
      await navigator.clipboard.writeText(booking.reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copy is blocked in this browser. Select the reference and copy it manually.");
    }
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const ref = String(formData.get("ref") ?? "").trim();
    const name = String(formData.get("name") ?? "").trim();
    const found = {
      ref: ref ? undefined : "Enter the reference from your confirmation, for example CCL1A2BSTR.",
      name: name ? undefined : "Enter the full name the booking was made under.",
    };
    setFieldErr(found);
    setError(null);
    if (found.ref || found.name) {
      formRef.current?.querySelector<HTMLElement>(found.ref ? "#g-ref" : "#g-name")?.focus();
      return;
    }
    setLoading(true);
    setBooking(null);
    const res = await getBookingAction(ref, name);
    const responseData = res.data as (Booking & { error?: string })[] | undefined;
    if (res.success && responseData && responseData[0]) {
      if (responseData[0].error) setError(responseData[0].error + " Check the reference and name, then try again.");
      else setBooking(responseData[0]);
    } else {
      setError(res.error || "We could not reach the booking service. Check your connection and try again.");
    }
    setLoading(false);
  }

  const label = "mb-1.5 block text-sm font-medium text-zinc-200";

  return (
    <>
      <PageBackdrop />
      <SiteNav />
      <main id="main" className="px-4 pb-20 pt-28 text-ivory sm:px-6 sm:pt-32">
        <div className="mx-auto max-w-xl">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 rounded-full text-zinc-300 transition-colors hover:text-gold-soft">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to home
          </Link>
          <div className="mb-8">
            <div className="gold-rule mb-6 w-24 [background:linear-gradient(90deg,var(--color-gold),transparent)]" />
            <h1 className="display text-5xl text-ivory md:text-6xl">Guest Portal</h1>
          </div>

          <Card className="mb-8 rounded-[2rem] p-2 sm:p-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-xl text-ivory">
                <Search className="h-5 w-5 text-gold" aria-hidden="true" /> Find your booking
              </CardTitle>
              <CardDescription className="text-zinc-300">Use the reference from your confirmation and the full name on the booking.</CardDescription>
            </CardHeader>
            <CardContent>
              <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-2">
                <div>
                  <label htmlFor="g-ref" className={label}>Reference number</label>
                  <Input id="g-ref" name="ref" autoComplete="off" spellCheck={false} autoCapitalize="characters" required aria-invalid={!!fieldErr.ref} aria-describedby="g-ref-e" className="font-mono uppercase" placeholder="CCL1A2BSTR…" />
                  <p id="g-ref-e" aria-live="polite" className="min-h-5 text-sm text-red-300">{fieldErr.ref}</p>
                </div>
                <div>
                  <label htmlFor="g-name" className={label}>Full name</label>
                  <Input id="g-name" name="name" autoComplete="name" required aria-invalid={!!fieldErr.name} aria-describedby="g-name-e" placeholder="Eleanor Hart…" />
                  <p id="g-name-e" aria-live="polite" className="min-h-5 text-sm text-red-300">{fieldErr.name}</p>
                </div>
                <div aria-live="polite">
                  {error && <div role="alert" className="rounded-2xl border border-red-400/40 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>}
                </div>
                <Button type="submit" variant="gold" size="xl" disabled={loading} className="mt-2 w-full">
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Searching…</> : "Find booking"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {!booking && !loading && !error && (
            <p className="text-center text-zinc-300">Your booking details will appear here once you search.</p>
          )}
          {loading && (
            <div role="status" className="glass animate-pulse rounded-[2rem] p-8">
              <div className="mb-4 h-6 w-1/2 rounded bg-white/10" />
              <div className="mb-2 h-4 w-full rounded bg-white/10" />
              <div className="h-4 w-2/3 rounded bg-white/10" />
              <span className="sr-only">Loading your booking…</span>
            </div>
          )}

          {booking && (
            <Card className="rounded-[2rem]">
              <CardHeader className="border-b border-white/10 pb-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="mb-1 text-sm text-zinc-300">Booking reference</p>
                    <div className="flex items-center gap-2">
                      <CardTitle className="break-all font-mono text-2xl text-ivory">{booking.reference}</CardTitle>
                      <button type="button" onClick={handleCopy} aria-label="Copy reference" className="rounded-lg p-2 text-zinc-300 transition-colors hover:bg-white/10 hover:text-gold-soft">
                        {copied ? <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                      </button>
                      <span aria-live="polite" className="sr-only">{copied ? "Reference copied" : ""}</span>
                    </div>
                  </div>
                  <span className={cn("rounded-full border px-4 py-1.5 text-sm font-semibold", STATUS[booking.status] ?? "border-red-400/40 bg-red-400/15 text-red-200")}>
                    {booking.status.charAt(0) + booking.status.slice(1).toLowerCase()}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <dl className="grid grid-cols-2 gap-6">
                  <Item k="Guest" v={booking.guest_name} />
                  <Item k="Room" v={booking.room_type.replace(/_/g, " ")} cap />
                  <Item k="Check-in" v={fmtDate(booking.arrival_date)} icon />
                  <Item k="Check-out" v={fmtDate(booking.checkout_date)} icon />
                  <Item k="Total cost" v={money(booking.total_cost)} />
                  <Item k="Amount paid" v={money(booking.amount_paid)} />
                </dl>
              </CardContent>
              {booking.status === "LOCKED" && (
                <CardFooter className="flex-col gap-4 border-t border-white/10 bg-white/[0.03] pt-6">
                  <p className="text-center text-sm text-gold-soft">Your room is locked but unpaid. Complete payment to secure it.</p>
                  <a href={`https://akhil-008-olivia-hotel-receptionist.hf.space/?pay=${booking.reference}`} target="_blank" rel="noreferrer" className={cn(buttonVariants({ variant: "gold", size: "xl" }), "w-full")}>
                    <CreditCard className="h-5 w-5" aria-hidden="true" /> Pay {money(booking.total_cost)} now
                  </a>
                </CardFooter>
              )}
              {booking.status === "BOOKED" && (
                <CardFooter className="justify-center gap-2 border-t border-white/10 bg-white/[0.03] pt-6 text-emerald-200">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> <span>Paid in full and confirmed</span>
                </CardFooter>
              )}
            </Card>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function Item({ k, v, cap, icon }: { k: string; v: string; cap?: boolean; icon?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1 text-sm text-zinc-400">{icon && <Calendar className="h-3 w-3" aria-hidden="true" />}{k}</dt>
      <dd className={cn("break-words font-medium text-ivory", cap && "capitalize")}>{v}</dd>
    </div>
  );
}
