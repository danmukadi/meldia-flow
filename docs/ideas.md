# Saved ideas

Ideas we liked but shelved for later.

## Paper shredder delete strip

- **What:** a gray strip peeking out from under the bottom of the Command Center (the right-side panel on `/app`), drawn like the mouth of a paper shredder: a "Drop here to shred" + trash icon row, with a dark slot with cutter teeth under it. Users would drop a component card onto it to delete it.
- **Why shelved (v1):** drag-to-delete makes accidental deletes too easy.
- **If it comes back:** pair it with an "Undo" toast so a slip is recoverable. Light the slot up while a card is dragged over it.
- **Code:** the design is saved, unused, in `src/components/app/ShredderStrip.tsx` (usage notes at the top of the file).
- **v1 alternative:** Delete in the card's "More options" (`⋯`) menu, plus a short "Deleted · Undo" toast.
