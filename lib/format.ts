// Price formatting + WhatsApp enquiry link building (shared client/server).

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export interface EnquiryItem {
  name: string;
  price: number;
  qty: number;
}

// Builds a wa.me link with a pre-filled order enquiry message.
// Number comes from NEXT_PUBLIC_WHATSAPP_NUMBER (country code + number, no +).
export function whatsappEnquiryLink(
  items: EnquiryItem[],
  opts?: { note?: string }
): string {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  const lines: string[] = [
    "Hi Imora by Sini! I'd like to enquire about these items:",
    "",
  ];
  let total = 0;
  items.forEach((it, i) => {
    const line = it.price * it.qty;
    total += line;
    lines.push(`${i + 1}. ${it.name} × ${it.qty} — ${formatINR(line)}`);
  });
  lines.push("", `Total: ${formatINR(total)}`);
  if (opts?.note) lines.push("", `Note: ${opts.note}`);
  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${number}?text=${text}`;
}

export function whatsappProductLink(name: string, price: number): string {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  const text = encodeURIComponent(
    `Hi Imora by Sini! I'm interested in "${name}" (${formatINR(price)}). Is it available?`
  );
  return `https://wa.me/${number}?text=${text}`;
}
