/**
 * O logotipo da Nexa. UM arquivo, usado pelas duas interfaces sem variação.
 *
 * É de propósito: o briefing manda as duas versões dividirem a identidade, e
 * a maneira de garantir isso não é "lembrar de manter igual", é não haver
 * duas cópias. O desenho é estrutural — dois montantes e uma diagonal, que é
 * como se arma um pórtico — e a cor vem de `currentColor`, então cada
 * interface o coloca sobre o próprio fundo sem redesenhá-lo.
 */
export function LogoNexa({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      focusable="false"
    >
      <path d="M0 0h4.6v24H0z" />
      <path d="M19.4 0H24v24h-4.6z" />
      <path d="M4.6 0h4.1l10.7 24h-4.1z" />
    </svg>
  );
}
