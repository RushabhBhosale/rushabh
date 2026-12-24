/** What is drawn on the four sheets under the finished store, 160 by 100. */
const Touch = () => (
  <svg viewBox="0 0 160 100">
    <g fill="#fff"><rect x="8" y="8" width="70" height="8" rx="4" /><rect x="8" y="24" width="94" height="44" rx="3" /><rect x="107" y="24" width="45" height="19" rx="3" /><rect x="107" y="49" width="45" height="19" rx="3" />{[8, 45, 82, 119].map((x) => <rect key={x} x={x} y="76" width="33" height="16" rx="3" />)}</g>
    <path d="M14 33h40M14 40.5h27" stroke="var(--l2)" strokeWidth="3.6" strokeLinecap="round" />
    <g fill="var(--ink)"><rect x="120" y="8" width="32" height="8" rx="4" /><rect x="11.5" y="47.5" width="33" height="11.5" rx="5.75" /></g>
    <text x="24.5" y="55.7" fill="#fff" fontSize="6.6">Shop</text>
  </svg>
);
const Rules = () => (
  <svg viewBox="0 0 160 100">
    <path d="M27 24V84H140" fill="none" stroke="var(--ink)" strokeWidth="1.8" />
    <g fill="#fff"><rect x="6" y="9" width="44" height="22" rx="3" /><rect x="6" y="41.5" width="48" height="23" rx="3" /><rect x="6" y="75" width="46" height="21" rx="3" /><rect x="60" y="75" width="42" height="21" rx="3" /><rect x="110" y="75" width="44" height="21" rx="3" /></g>
    <g fill="var(--ink)" fontSize="7.8"><text x="11" y="23">In stock?</text><text x="24.5" y="55.8">Order</text><text x="11.5" y="88.4">Payment</text><text x="65.5" y="88.4">Delivery</text><text x="115" y="88.4">Message</text></g>
  </svg>
);
const Memory = () => (
  <svg viewBox="0 0 160 100">
    {([["Orders", 6, 24, 48], ["Products", 59, 47, 45], ["Customers", 109, 47, 46]] as const).map(([name, x, y, w]) => (
      <g key={name}>
        <rect x={x} y={y} width={w} height={95 - y} rx="3" fill="#fff" />
        <path d={`M${x} ${y + 15}v-12a3 3 0 0 1 3-3h${w - 6}a3 3 0 0 1 3 3v12z`} fill="var(--ink)" />
        <text x={x + 5} y={y + 10.5} fill="#fff" fontSize="7.4">{name}</text>
        {y > 40 && <path d={[25, 34, 42].map((n) => `M${x + 6} ${y + n}h${w - 14}`).join("")} stroke="var(--l1)" strokeWidth="3" strokeLinecap="round" />}
      </g>
    ))}
    <rect x="6" y="47" width="48" height="12.5" fill="var(--l1)" />
    <text x="23" y="55.5" fill="var(--ink)" fontSize="6">New order</text>
    <path d="M12 68h34M12 77h34M12 86h26" stroke="var(--l1)" strokeWidth="3" strokeLinecap="round" />
  </svg>
);
const Ground = () => (
  <svg viewBox="0 0 160 100">
    <g fill="var(--l3)">{Array.from({ length: 84 }, (_, i) => <circle key={i} cx={11 + (i % 14) * 10.6} cy={12 + Math.floor(i / 14) * 15.2} r="1.1" />)}</g>
    <g fill="var(--l2)"><rect x="6" y="42.5" width="54" height="21.5" rx="10.75" /><rect x="34" y="73" width="46" height="20" rx="10" /><rect x="96" y="73" width="50" height="20" rx="10" /></g>
    <g fill="var(--ink)" fontSize="8"><text x="25" y="56">Hosting</text><text x="45.5" y="86">Speed</text><text x="107.5" y="86">Search</text></g>
  </svg>
);
export const sheets = [<Touch key="2" />, <Rules key="3" />, <Memory key="4" />, <Ground key="5" />];

