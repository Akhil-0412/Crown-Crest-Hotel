"use client";

import { Suspense, useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { createBookingAction } from "@/app/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Info, Loader2, ShieldCheck } from "lucide-react";
import { PageBackdrop, SiteFooter, SiteNav } from "@/components/SiteChrome";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const BRANCH_LABELS: Record<string, string> = {
  london: "London (Mayfair)",
  manchester: "Manchester (Deansgate)",
  edinburgh: "Edinburgh (New Town)",
};

const ROOM_LABELS: Record<string, string> = {
  standard_twin: "Standard Twin",
  deluxe_double: "Deluxe Double",
  executive_suite: "Executive Suite",
};

export default function BookPage() {
  return (
    <Suspense fallback={<p role="status" className="grid min-h-screen place-items-center text-zinc-300">Loading booking form…</p>}>
      <BookForm />
    </Suspense>
  );
}

const ROOM_PRICES: Record<string, Record<string, number>> = {
  london: { standard_twin: 120, deluxe_double: 180, executive_suite: 350 },
  manchester: { standard_twin: 95, deluxe_double: 155, executive_suite: 290 },
  edinburgh: { standard_twin: 105, deluxe_double: 165, executive_suite: 310 },
};

type Field = "name" | "email" | "phone" | "arrival" | "checkout" | "branch" | "room";
type Booking = { reference: string };

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });
const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const isoDay = (d: Date) => d.toISOString().split("T")[0];

function FieldError({ id, msg }: { id: string; msg?: string }) {
  return (
    <p id={id} aria-live="polite" className="min-h-5 text-sm text-red-300">
      {msg}
    </p>
  );
}

function BookForm() {
  const params = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState<Booking | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMode, setAlertMode] = useState<"confirm" | "error_90_days">("confirm");
  const [pendingFormData, setPendingFormData] = useState<FormData | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [branch, setBranch] = useState<string>(() => {
    const q = params.get("branch") ?? "";
    return q in BRANCH_LABELS ? q : "";
  });
  const [room, setRoom] = useState<string>(() => {
    const q = params.get("room") ?? "";
    return q in ROOM_LABELS ? q : "";
  });
  const [arrival, setArrival] = useState<string>(params.get("arrival") ?? "");
  const [checkout, setCheckout] = useState<string>(params.get("checkout") ?? "");
  // Today-based limits are computed after mount so server HTML and client agree.
  const [minCheckIn, setMinCheckIn] = useState("");
  useEffect(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only date
    setMinCheckIn(isoDay(d));
  }, []);
  const minCheckOut = arrival ? isoDay(new Date(new Date(arrival).getTime() + 86400000)) : minCheckIn;

  const nights = arrival && checkout ? Math.ceil((new Date(checkout).getTime() - new Date(arrival).getTime()) / 86400000) : 0;
  const rate = branch && room ? ROOM_PRICES[branch]?.[room] : undefined;
  const getPrice = (type: string) => (branch ? `(£${ROOM_PRICES[branch]?.[type] ?? "---"})` : "");

  // Inline date validation as the user types
  const dateError =
    nights > 90
      ? "Online bookings are limited to 90 nights. Call reception on +44 20 7946 0958 for a longer stay."
      : arrival && checkout && nights < 1
        ? "Check-out must be after check-in. Pick a later check-out date."
        : arrival && minCheckIn && arrival < minCheckIn
          ? `Check-in must be on or after ${dateFmt.format(new Date(minCheckIn))}.`
          : undefined;

  function validate(fd: FormData) {
    const e: Partial<Record<Field, string>> = {};
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    if (!v("name")) e.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(v("email"))) e.email = "Enter a valid email, for example name@example.com.";
    if (v("phone").replace(/\D/g, "").length < 7) e.phone = "Enter a phone number with at least 7 digits.";
    if (!v("arrival")) e.arrival = "Choose a check-in date.";
    if (!v("checkout")) e.checkout = "Choose a check-out date.";
    if (dateError) e[v("checkout") ? "checkout" : "arrival"] = dateError;
    if (!branch) e.branch = "Select a resort.";
    if (!room) e.room = branch ? "Select a room type." : "Select a resort first.";
    return e;
  }

  async function executeBooking(formData: FormData, redirect: boolean) {
    setLoading(true);
    setFormError(null);
    const res = await createBookingAction(formData);
    const responseData = res.data as { reference?: string; error?: string }[] | undefined;
    if (res.success && responseData && responseData[0]?.reference) {
      if (redirect) {
        window.location.href = `https://akhil-008-olivia-hotel-receptionist.hf.space/?pay=${responseData[0].reference}`;
        return;
      }
      setSuccessData({ reference: responseData[0].reference });
    } else if (res.success && responseData && responseData[0]?.error) {
      setFormError(responseData[0].error);
    } else {
      setFormError(res.error || "We could not reach the booking service. Check your connection and try again.");
    }
    setLoading(false);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const action = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    const formData = new FormData(e.currentTarget);
    formData.set("branch", branch);
    formData.set("room", room);

    if (nights > 90) {
      setAlertMode("error_90_days");
      setAlertOpen(true);
      return;
    }
    const found = validate(formData);
    setErrors(found);
    const first = (["name", "email", "phone", "arrival", "checkout", "branch", "room"] as Field[]).find((k) => found[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#f-${first}`)?.focus();
      return;
    }
    if (action === "paynow") {
      setPendingFormData(formData);
      setAlertMode("confirm");
      setAlertOpen(true);
      return;
    }
    executeBooking(formData, false);
  }

  const handleConfirmPayNow = () => {
    setAlertOpen(false);
    if (pendingFormData) executeBooking(pendingFormData, true);
  };

  const err = (k: Field) => (k === "arrival" || k === "checkout" ? errors[k] ?? (k === "checkout" ? dateError : undefined) : errors[k]);
  const label = "mb-1.5 block text-sm font-medium text-zinc-200";

  if (successData) {
    return (
      <>
        <PageBackdrop />
        <SiteNav />
        <main id="main" className="grid min-h-screen place-items-center px-6 pb-16 pt-28 text-ivory">
          <Card className="w-full max-w-md py-10 text-center">
            <CardHeader>
              <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-gold" aria-hidden="true" />
              <h1 className="display text-4xl text-ivory">Room locked</h1>
              <CardDescription className="text-zinc-300">We are holding your room while you complete payment.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6 rounded-2xl border border-gold/30 bg-black/30 p-6">
                <p className="mb-1 text-sm text-zinc-300">Your reference number</p>
                <p className="select-all font-mono text-2xl tracking-wider text-gold-soft">{successData.reference}</p>
              </div>
              <p className="mb-8 text-sm text-zinc-300">Open the Guest Portal with this reference and your name to pay and confirm the booking.</p>
              <div className="space-y-3">
                <Link href="/guest" className={cn(buttonVariants({ variant: "gold", size: "xl" }), "w-full")}>Go to Guest Portal</Link>
                <Link href="/" className={cn(buttonVariants({ variant: "glass", size: "xl" }), "w-full")}>Return home</Link>
              </div>
            </CardContent>
          </Card>
        </main>
      </>
    );
  }

  return (
    <>
      <PageBackdrop />
      <SiteNav />
      <main id="main" className="px-4 pb-20 pt-28 text-ivory sm:px-6 sm:pt-32">
        <div className="mx-auto max-w-5xl">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 rounded-full text-zinc-300 transition-colors hover:text-gold-soft">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to home
          </Link>
          <div className="mb-10 max-w-2xl">
            <div className="gold-rule mb-6 w-24 [background:linear-gradient(90deg,var(--color-gold),transparent)]" />
            <h1 className="display text-5xl text-ivory md:text-7xl">Book your stay</h1>
            <p className="mt-4 text-lg text-zinc-300">Choose your resort, room and dates. Rates vary slightly by resort.</p>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
            <Card className="rounded-[2rem] p-2 sm:p-4">
              <CardContent>
                <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-2">
                  <div className="grid gap-x-6 gap-y-1 md:grid-cols-2">
                    <div>
                      <label htmlFor="f-name" className={label}>Full name</label>
                      <Input id="f-name" name="name" autoComplete="name" required aria-invalid={!!err("name")} aria-describedby="e-name" placeholder="Eleanor Hart…" />
                      <FieldError id="e-name" msg={err("name")} />
                    </div>
                    <div>
                      <label htmlFor="f-email" className={label}>Email address</label>
                      <Input id="f-email" name="email" type="email" inputMode="email" autoComplete="email" spellCheck={false} required aria-invalid={!!err("email")} aria-describedby="e-email" placeholder="eleanor@example.com…" />
                      <FieldError id="e-email" msg={err("email")} />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="f-phone" className={label}>Phone number</label>
                    <Input id="f-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required aria-invalid={!!err("phone")} aria-describedby="e-phone" placeholder="+44 7700 900000…" />
                    <FieldError id="e-phone" msg={err("phone")} />
                  </div>
                  <div className="grid gap-x-6 gap-y-1 md:grid-cols-2">
                    <div>
                      <label htmlFor="f-arrival" className={label}>Check-in date</label>
                      <Input id="f-arrival" name="arrival" type="date" autoComplete="off" required min={minCheckIn} value={arrival} onChange={(e) => setArrival(e.target.value)} aria-invalid={!!err("arrival")} aria-describedby="e-arrival" />
                      <FieldError id="e-arrival" msg={err("arrival")} />
                    </div>
                    <div>
                      <label htmlFor="f-checkout" className={label}>Check-out date</label>
                      <Input id="f-checkout" name="checkout" type="date" autoComplete="off" required min={minCheckOut} value={checkout} onChange={(e) => setCheckout(e.target.value)} aria-invalid={!!err("checkout")} aria-describedby="e-checkout" />
                      <FieldError id="e-checkout" msg={err("checkout")} />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="f-branch" className={label}>Resort</label>
                    <Select name="branch" value={branch} onValueChange={(val) => { setBranch(val || ""); setErrors((x) => ({ ...x, branch: undefined })); }}>
                      <SelectTrigger id="f-branch" className="w-full" aria-invalid={!!err("branch")} aria-describedby="e-branch">
                        <SelectValue placeholder="Select a resort">{branch ? BRANCH_LABELS[branch] : undefined}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(BRANCH_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FieldError id="e-branch" msg={err("branch")} />
                  </div>
                  <div>
                    <label htmlFor="f-room" className={cn(label, "flex items-center justify-between")}>
                      Room type
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger aria-label="About room prices" className="rounded-full">
                            <Info className="h-4 w-4 cursor-help text-gold" aria-hidden="true" />
                          </TooltipTrigger>
                          <TooltipContent><p>Prices shown are base nightly rates for the selected resort.</p></TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </label>
                    <Select name="room" value={room} onValueChange={(val) => { setRoom(val || ""); setErrors((x) => ({ ...x, room: undefined })); }} disabled={!branch}>
                      <SelectTrigger id="f-room" className="w-full" aria-invalid={!!err("room")} aria-describedby="e-room">
                        <SelectValue placeholder={branch ? "Select a room" : "Choose a resort first"}>
                          {room && branch ? `${ROOM_LABELS[room]} ${getPrice(room)}` : undefined}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(ROOM_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v} {getPrice(k)}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FieldError id="e-room" msg={err("room")} />
                  </div>

                  <div aria-live="polite">
                    {formError && (
                      <div role="alert" className="rounded-2xl border border-red-400/40 bg-red-500/10 p-4 text-sm text-red-200">
                        {formError}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 pt-4 sm:flex-row">
                    <Button type="submit" name="action" value="reserve" variant="glass" size="xl" disabled={loading} className="w-full sm:w-1/2">
                      {loading ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Reserving…</> : "Reserve, pay later"}
                    </Button>
                    <Button type="submit" name="action" value="paynow" variant="gold" size="xl" disabled={loading} className="w-full sm:w-1/2">
                      Reserve &amp; pay now
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <aside aria-label="Booking summary" className="glass rounded-[2rem] p-6 lg:sticky lg:top-28">
              <h2 className="display text-3xl text-gold-soft">Your stay</h2>
              {branch || room || nights > 0 ? (
                <dl className="mt-5 space-y-3 text-sm">
                  <Row k="Resort" v={branch ? BRANCH_LABELS[branch] : "Not chosen yet"} />
                  <Row k="Room" v={room ? ROOM_LABELS[room] : "Not chosen yet"} />
                  <Row k="Dates" v={nights > 0 ? `${dateFmt.format(new Date(arrival))} to ${dateFmt.format(new Date(checkout))}` : "Not chosen yet"} />
                  <Row k="Nights" v={nights > 0 ? String(nights) : "—"} />
                  <div className="gold-rule my-2" />
                  <Row k="Estimated total" v={rate && nights > 0 ? gbp.format(rate * nights) : "—"} strong />
                </dl>
              ) : (
                <p className="mt-4 text-zinc-300">Pick a resort, room and dates and your estimate appears here.</p>
              )}
              <p className="mt-6 flex gap-2 text-sm text-zinc-300">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                Reserve now and pay later: your room is held until you pay from the Guest Portal.
              </p>
            </aside>
          </div>
        </div>

        <AlertDialog open={alertOpen} onOpenChange={setAlertOpen}>
          <AlertDialogContent>
            {alertMode === "error_90_days" ? (
              <>
                <AlertDialogHeader>
                  <AlertDialogTitle className="display text-3xl text-red-200">Stay too long to book online</AlertDialogTitle>
                  <AlertDialogDescription className="text-base text-zinc-200">
                    Online bookings cannot exceed 90 nights. Call reception on <a href="tel:+442079460958" className="whitespace-nowrap font-semibold text-gold-soft">+44&nbsp;20&nbsp;7946&nbsp;0958</a> to arrange an extended stay.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel variant="glass" className="rounded-full">Close</AlertDialogCancel>
                </AlertDialogFooter>
              </>
            ) : (
              <>
                <AlertDialogHeader>
                  <AlertDialogTitle className="display text-3xl text-ivory">Lock your room and pay?</AlertDialogTitle>
                  <AlertDialogDescription className="text-zinc-300">
                    We will lock your room and take you to our secure payment portal to finish the reservation.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel variant="glass" className="rounded-full">Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleConfirmPayNow} variant="gold" className="rounded-full">Continue to payment</AlertDialogAction>
                </AlertDialogFooter>
              </>
            )}
          </AlertDialogContent>
        </AlertDialog>
      </main>
      <SiteFooter />
    </>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-zinc-400">{k}</dt>
      <dd className={cn("text-right tabular-nums", strong ? "display text-2xl text-gold-soft" : "text-ivory")}>{v}</dd>
    </div>
  );
}
