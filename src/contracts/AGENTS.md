# Contracts zone
Zod schemas for data crossing the wire, split by audience: common, participant, creator, staff, overlay.
- Imports only zod.
- A surface sees only `common` and its own audience folder. Put a field in an audience folder only if that actor may see it.
- Never include identity documents, raw storage links, reviewer notes, or payment details in participant, creator, or overlay contracts.
