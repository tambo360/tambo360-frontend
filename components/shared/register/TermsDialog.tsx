import { ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  // TERMS_NOTICE,
  TERMS_SECTIONS,
  TERMS_TITLE,
  type TermsText,
} from '@/lib/terms'

const TextWithLead = ({ lead, text }: TermsText) => (
  <>
    {lead && <strong className="font-semibold text-[#0B1001]">{lead} </strong>}
    {text}
  </>
)

const TermsDialog = ({ children }: { children: ReactNode }) => (
  <Dialog>
    <DialogTrigger asChild>{children}</DialogTrigger>
    <DialogContent
      aria-describedby={undefined}
      className="flex max-h-[85dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
      data-testid="terms-dialog"
    >
      <DialogTitle className="border-b border-[#F2F1EC] py-5 pr-16 pl-6 leading-snug text-[#0B1001]">
        {TERMS_TITLE}
      </DialogTitle>

      {/* tabIndex: permite desplazar el texto con el teclado */}
      <div
        tabIndex={0}
        role="region"
        aria-label={TERMS_TITLE}
        className="min-h-0 space-y-6 overflow-y-auto overscroll-contain px-6 py-5 text-left text-sm leading-relaxed text-[#626059] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {/* <div className="space-y-1 rounded-lg bg-[#F9F9F7] p-4 text-xs">
          {TERMS_NOTICE.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div> */}

        {TERMS_SECTIONS.map(({ title, blocks }) => (
          <section key={title} className="space-y-3">
            <h3 className="text-base font-bold text-[#0B1001]">{title}</h3>
            {blocks.map(({ type, items }) =>
              type === 'list' ? (
                <ul key={items[0].text} className="list-disc space-y-1.5 pl-5">
                  {items.map((item) => (
                    <li key={item.text}>
                      <TextWithLead {...item} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p key={items[0].text}>
                  <TextWithLead {...items[0]} />
                </p>
              )
            )}
          </section>
        ))}
      </div>
    </DialogContent>
  </Dialog>
)

export default TermsDialog
