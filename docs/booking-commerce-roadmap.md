# Logtraq booking commerce roadmap

Design direction, not implemented functionality. Build small reversible increments on main, preserving existing clients.

1. Services are independently bookable; add-ons are optional enhancements attached to a service; collections are predefined combinations. Reveal applicable extras only after selection, with live totals. Studio first. Avoid double charging hair/makeup combo and individual equivalents.
2. Persistent booking basket: add, remove and edit multiple services across categories; retain each service's extras and selections on refresh. Floating basket with count and total. Per-business opt-in.
3. Schedule services consecutively when feasible or separately on different dates; validate availability server-side for each, including time-extending extras. Multi-date collections need separate appointments.
4. Consolidated checkout: server-authoritative totals, configurable deposits, balance due. NIX approved guide uses 30%; 50% is an example, not a change to NIX policy. Existing R1 demo gate must not be treated as real payment processing.
5. Admin configuration of services, extras, combinations, deposit rules and payment methods.

## Flexible settlement proposal
Deposit secures appointment. Remaining balance may be settled online or in person via business-enabled methods (card terminal, cash, EFT, voucher, or online payment link). Keep a per-booking payment ledger with amount, method, status, timestamp, reference and recording actor; allow multiple partial payments. Verify online payments server-side; manually recorded payments require authorized business staff. Track booking status separately from payment status. Display total, confirmed payments and remaining balance to staff and customer; prevent duplicate payment records, handle refunds and voucher redemption without double counting. Do not store card details. This is a proposed design, not a live feature.
