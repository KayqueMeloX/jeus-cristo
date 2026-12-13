import { ds24Checkout } from "@/components/ds/DigistoreScript";
import type { DsStoreBook } from "./dsCatalog";

export interface DsBookCardProps { readonly book: DsStoreBook }

/** Product card with clear price, format badge and a direct Digistore24 purchase link. */
export function DsBookCard({ book }: DsBookCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm">
      <img src={book.cover} alt={`Cover of ${book.title}`} width={480} height={600} loading="lazy" className="aspect-[4/5] w-full object-cover" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <span className="w-fit rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">PDF e-book · instant download</span>
        <h3 className="font-serif text-lg font-semibold leading-snug">{book.title}</h3>
        <p className="flex-1 text-sm text-muted-foreground">{book.description}</p>
        <p className="text-xs text-muted-foreground">What you get: {book.format}</p>
        <div className="flex items-center justify-between pt-2">
          <span className="text-2xl font-bold">${book.price}<span className="ml-1 text-xs font-normal text-muted-foreground">USD · one-time</span></span>
          <a href={ds24Checkout(book.dsProductId)} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-ring">Buy now</a>
        </div>
        <p className="text-xs text-muted-foreground">· 60-day money-back guarantee</p>
      </div>
    </article>
  );
}
