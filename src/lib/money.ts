export function formatMoney(amount: number, currency: string | null | undefined) {
    const cur = currency ?? "EUR";
    return new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: cur,
    }).format(amount);
}
