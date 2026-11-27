"use client";

import { useActionState, useTransition, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import type { ContactInput } from "@/lib/settings";
import { saveSettings } from "@/app/admin/actions";
import { Card, FieldLabel, Notice, inputClass, primaryButton } from "./ui";

export default function SettingsForm({ value }: { value: ContactInput }) {
  const [state, formAction] = useActionState(saveSettings, undefined);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {state?.error && <Notice tone="red">{state.error}</Notice>}
      {state?.ok && !pending && <Notice>Contact details saved. The website has been updated.</Notice>}

      <Card className="p-5 sm:p-6">
        <h2 className="font-display font-semibold text-ink-900">Phone</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <FieldLabel label="Main phone number" required hint="Shown in the header, footer and contact page.">
            <input name="phone1" required defaultValue={value.phone1} placeholder="+91 80 4116 3212" className={inputClass} />
          </FieldLabel>
          <FieldLabel label="Second phone number" hint="The number dialled when tapping the second line.">
            <input name="phone2" defaultValue={value.phone2} placeholder="+91 96866 87624" className={inputClass} />
          </FieldLabel>
          <FieldLabel
            label="Second line text"
            hint="How the second number is displayed, e.g. “+91 96866 87624, 25, 26”."
            className="sm:col-span-2"
          >
            <input name="phoneNote" defaultValue={value.phoneNote} className={inputClass} />
          </FieldLabel>
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="font-display font-semibold text-ink-900">Email</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <FieldLabel label="Email addresses" required hint="One per line. The first one is shown in the header.">
            <textarea name="emails" required rows={3} defaultValue={value.emails.join("\n")} className={inputClass} />
          </FieldLabel>
          <FieldLabel label="Career email" hint="Shown on the career page for CVs.">
            <input name="careerEmail" type="email" defaultValue={value.careerEmail} className={inputClass} />
          </FieldLabel>
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="font-display font-semibold text-ink-900">Address &amp; map</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <FieldLabel label="Address line 1" required className="sm:col-span-2">
            <input name="line1" required defaultValue={value.line1} className={inputClass} />
          </FieldLabel>
          <FieldLabel label="Address line 2">
            <input name="line2" defaultValue={value.line2} className={inputClass} />
          </FieldLabel>
          <FieldLabel label="City & PIN code" required>
            <input name="city" required defaultValue={value.city} className={inputClass} />
          </FieldLabel>
          <FieldLabel
            label="Google Maps embed link"
            hint="In Google Maps: Share → Embed a map → copy only the src=&quot;…&quot; link."
            className="sm:col-span-2"
          >
            <input
              name="mapEmbed"
              defaultValue={value.mapEmbed}
              placeholder="https://www.google.com/maps/embed?pb=..."
              className={inputClass}
            />
          </FieldLabel>
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="font-display font-semibold text-ink-900">WhatsApp</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <FieldLabel label="WhatsApp number" hint="With country code, digits only, e.g. 919686687624. Empty hides the button.">
            <input name="whatsapp" inputMode="numeric" defaultValue={value.whatsapp} className={inputClass} />
          </FieldLabel>
        </div>
      </Card>

      <button type="submit" disabled={pending} className={primaryButton}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Save contact details
      </button>
    </form>
  );
}
