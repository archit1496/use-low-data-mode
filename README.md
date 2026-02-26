# use-low-data-mode

A small React hook that detects when users have **Data Saver** / **Low Data Mode** enabled (or are on a slow/expensive network) and lets you swap to low-data alternatives.

- **Simple** — `const isDataSaver = usePrefersReducedData();`
- **Unique** — No other React hook focuses on Data Saver / Low Data Mode.
- **Progressive** — Uses Network Information API when available, with a safe fallback.
- **SSR-safe** — Returns `false` on the server and updates on the client to avoid hydration mismatch.

## Install

```bash
npm install use-low-data-mode
```

## Usage

```tsx
import { usePrefersReducedData } from 'use-low-data-mode';

function ProductCard({ product }) {
  const isDataSaver = usePrefersReducedData();

  return (
    <div className="product-card">
      <Image
        src={isDataSaver ? product.thumb : product.full}
        alt={product.name}
      />
      <h3>{isDataSaver ? product.shortName : product.name}</h3>
      {isDataSaver ? (
        <p>{product.summary}</p>
      ) : (
        <p>{product.description}</p>
      )}
    </div>
  );
}
```

## Behavior

| Environment | Behavior |
|-------------|----------|
| **Network Information API available** (Chrome, Android WebView) | Uses `saveData`, `effectiveType` (2g/3g/slow-2g), and optional `downlink` &lt; 1 Mbps. Subscribes to `change` and updates when the connection changes. |
| **API not available** (Safari, Firefox, older browsers) | Fallback: treats `!navigator.cookieEnabled` as a weak hint (some Data Saver modes disable or restrict cookies). |
| **SSR / Node** | Returns `false`; no access to `navigator`. |

## API

- **`usePrefersReducedData(): boolean`**  
  Returns `true` when the user is in a “reduced data” context (Data Saver on or slow connection). Use it to switch to thumbnails, summaries, or lighter UI.

## License

MIT
