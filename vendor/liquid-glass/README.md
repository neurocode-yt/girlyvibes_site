# Liquid Glass UI

These six TypeScript sources are the Sweep dependencies used by Herby Factor.
They come from [Liquid Glass UI v3.4 beta](https://liquidglass.onemorethink.dev/r/liquid-glass.json)
by Bilal Abdullah Gürşen and include Jakub Antalik's Distortion Waves model and renderer.
The [MIT notices](../../public/liquid-glass-LICENSE.txt) ship with the site.

The site loads this code locally on interaction with the day/night switch.
In `glass-wave-renderer.ts` four-point pink and gold glints replace the monochrome dots.
`dom-snapshot.ts` exposes a helper that waits for the new colors of the icons to decode.
Colors, timing and the fallback are configured in `src/lib/themeSweep.ts`.
