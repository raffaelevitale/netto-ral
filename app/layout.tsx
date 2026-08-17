import "./globals.css";

export const metadata = {
  title: "Simulatore netto da RAL — prova Jet HR",
  description:
    "Prototipo di stima del netto annuale per un dipendente in Italia",
};

export default function LayoutPrincipale({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
