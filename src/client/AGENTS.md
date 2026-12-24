# Client zone
Browser code. One folder per surface: participant, creator, overlay, staff, plus `shared`.
- A surface imports only its own folder, `client/shared`, `shared`, `contracts/common`, and `contracts/<surface>`.
- Never import `server` or `domain`. The server decides; the client renders what the contract allows.
- `useEffect` and `useLayoutEffect` are banned.
- Overlay renders only content deliberately sent to it. Never autoplay a new entry.
- Accessibility: keyboard navigation, screen-reader labels, text alternatives to audio cues, captions, visible deadlines.
