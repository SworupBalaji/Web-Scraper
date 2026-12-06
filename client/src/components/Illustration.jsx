/** A page broken into the parts the scraper reports: title, headings, links, products. */
export default function Illustration() {
  return (
    <svg viewBox="0 0 420 300" role="img" aria-label="A web page with its title, headings, links and products highlighted" className="illus">
      <rect x="10" y="10" width="400" height="280" rx="12" fill="#fff" stroke="#0B2A3A" strokeWidth="2" />
      <path d="M10 22a12 12 0 0 1 12-12h376a12 12 0 0 1 12 12v22H10z" fill="#0B2A3A" />
      <circle cx="30" cy="27" r="4" fill="#E2F66B" /><circle cx="46" cy="27" r="4" fill="#5E8394" /><circle cx="62" cy="27" r="4" fill="#5E8394" />
      <rect x="86" y="19" width="290" height="16" rx="8" fill="#16425A" />
      <g fill="none" stroke="#127A6B" strokeWidth="2.5" strokeLinecap="round">
        <path d="M34 62h-8v26h8M386 62h8v26h-8" />
      </g>
      <rect x="40" y="68" width="170" height="14" rx="3" fill="#0B2A3A" />
      <text x="396" y="82" textAnchor="end" fontSize="11" fill="#127A6B" fontFamily="IBM Plex Sans, sans-serif">title</text>
      <rect x="40" y="104" width="110" height="9" rx="3" fill="#9DB4BF" /><rect x="40" y="120" width="140" height="9" rx="3" fill="#9DB4BF" /><rect x="40" y="136" width="90" height="9" rx="3" fill="#9DB4BF" />
      <rect x="32" y="98" width="164" height="54" rx="6" fill="none" stroke="#127A6B" strokeWidth="2" strokeDasharray="5 4" />
      <text x="204" y="128" fontSize="11" fill="#127A6B" fontFamily="IBM Plex Sans, sans-serif">headings</text>
      <g fill="#127A6B"><rect x="40" y="170" width="52" height="8" rx="3" /><rect x="100" y="170" width="52" height="8" rx="3" /><rect x="160" y="170" width="52" height="8" rx="3" /></g>
      <text x="224" y="178" fontSize="11" fill="#127A6B" fontFamily="IBM Plex Sans, sans-serif">links</text>
      <g fill="#EDF1F2" stroke="#0B2A3A" strokeWidth="1.5"><rect x="40" y="200" width="100" height="62" rx="6" /><rect x="152" y="200" width="100" height="62" rx="6" /><rect x="264" y="200" width="100" height="62" rx="6" /></g>
      <g fill="#E2F66B" stroke="#0B2A3A" strokeWidth="1.5"><rect x="48" y="208" width="84" height="26" rx="4" /><rect x="160" y="208" width="84" height="26" rx="4" /><rect x="272" y="208" width="84" height="26" rx="4" /></g>
      <text x="202" y="280" textAnchor="middle" fontSize="11" fill="#0B2A3A" fontFamily="IBM Plex Sans, sans-serif">products</text>
    </svg>
  );
}
