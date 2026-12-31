/**
 * DEMO customer store — accounts, addresses and orders kept in the
 * browser (localStorage) so the prototype works on any static host.
 *
 * NOT FOR PRODUCTION. There is no server-side session, no email or phone
 * verification, and the password hash below only stops a password being
 * stored as plain text in this demo. The backend team replaces every
 * function here with calls to the real API; each one names the endpoint
 * it stands in for (see docs/MARKETPLACE.md).
 */
import {
  Address,
  BookingStatus,
  CartItem,
  CustomerOrder,
  DemoPayMethod,
  DemoPayOutcome,
  CustomerUser,
  OrderPurchaseLine,
  OrderRentalLine,
  VendorShipment,
} from "../types";
import { computeRentalWindow } from "../format";
import { isBuyItem, lineTotal } from "../cart";

const USERS_KEY = "ac_demo_users";
const SESSION_KEY = "ac_demo_session";
const ORDERS_KEY = "ac_demo_orders";

export const DEMO_EMAIL = "demo@amazecloset.in";

type StoredUser = CustomerUser & { passwordHash: string };

export class DemoStoreError extends Error {}

/* ------------------------------------------------------------------ */
/* storage helpers                                                     */
/* ------------------------------------------------------------------ */
function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}
const users = () => read<StoredUser[]>(USERS_KEY, []);
const orders = () => read<CustomerOrder[]>(ORDERS_KEY, []);

function publicUser(u: StoredUser): CustomerUser {
  const { passwordHash: _omit, ...rest } = u;
  void _omit;
  return rest;
}

function randomDigits(n: number) {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return String(a[0] % 10 ** n).padStart(n, "0");
}
const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${randomDigits(4)}`;

async function hashPassword(email: string, password: string) {
  const data = new TextEncoder().encode(`${email.trim().toLowerCase()}::${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/* ------------------------------------------------------------------ */
/* auth — stands in for POST /api/auth/register, /login, /logout,      */
/* GET /api/auth/session                                               */
/* ------------------------------------------------------------------ */
export function currentUser(): CustomerUser | null {
  const session = read<{ userId: string } | null>(SESSION_KEY, null);
  if (!session) return null;
  const u = users().find((x) => x.id === session.userId);
  return u ? publicUser(u) : null;
}

export async function register(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  consent?: boolean;
}): Promise<CustomerUser> {
  const email = input.email.trim().toLowerCase();
  const digits = input.phone.replace(/\D/g, "").slice(-10);
  const all = users();
  if (all.some((u) => u.email === email)) {
    throw new DemoStoreError("An account with this email already exists. Please sign in.");
  }
  if (digits && all.some((u) => !u.isDemo && u.phone.replace(/\D/g, "").slice(-10) === digits)) {
    throw new DemoStoreError("An account with this mobile number already exists. Please sign in.");
  }
  const user: StoredUser = {
    id: uid("cus"),
    name: input.name.trim(),
    email,
    phone: input.phone.trim(),
    city: "Chennai",
    measurements: {},
    addresses: [],
    createdAt: new Date().toISOString(),
    consentAt: input.consent ? new Date().toISOString() : undefined,
    passwordHash: await hashPassword(email, input.password),
  };
  write(USERS_KEY, [...all, user]);
  write(SESSION_KEY, { userId: user.id });
  return publicUser(user);
}

export async function login(emailRaw: string, password: string): Promise<CustomerUser> {
  const email = emailRaw.trim().toLowerCase();
  const user = users().find((u) => u.email === email && !u.isDemo);
  const hash = await hashPassword(email, password);
  if (!user || user.passwordHash !== hash) {
    throw new DemoStoreError("That email and password don't match an account on this device.");
  }
  write(SESSION_KEY, { userId: user.id });
  return publicUser(user);
}

/** One-click demo account for client walkthroughs (no password) */
export function loginDemo(): CustomerUser {
  const all = users();
  let demo = all.find((u) => u.isDemo);
  if (!demo) {
    demo = {
      id: uid("cus"),
      name: "Demo Customer",
      email: DEMO_EMAIL,
      phone: "+91 90000 00000",
      city: "Chennai",
      measurements: {},
      addresses: [
        {
          id: uid("adr"),
          label: "Home",
          fullName: "Demo Customer",
          phone: "+91 90000 00000",
          line1: "12 Demo Street",
          line2: "Sample Apartments, Flat 4B",
          landmark: "Demo address for walkthroughs",
          city: "Chennai",
          state: "Tamil Nadu",
          pincode: "600041",
          isDefault: true,
        },
      ],
      createdAt: new Date().toISOString(),
      isDemo: true,
      passwordHash: "",
    };
    write(USERS_KEY, [...all, demo]);
  }
  write(SESSION_KEY, { userId: demo.id });
  return publicUser(demo);
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

/* ------------------------------------------------------------------ */
/* profile & addresses — stands in for PATCH /api/me,                  */
/* POST/PATCH/DELETE /api/me/addresses                                 */
/* ------------------------------------------------------------------ */
function updateStored(userId: string, fn: (u: StoredUser) => StoredUser): CustomerUser {
  const all = users();
  const idx = all.findIndex((u) => u.id === userId);
  if (idx === -1) throw new DemoStoreError("Please sign in again.");
  all[idx] = fn(all[idx]);
  write(USERS_KEY, all);
  return publicUser(all[idx]);
}

export function updateProfile(
  userId: string,
  patch: Partial<Pick<CustomerUser, "name" | "phone" | "city" | "measurements" | "preferences">>
): CustomerUser {
  return updateStored(userId, (u) => ({ ...u, ...patch }));
}

export function saveAddress(userId: string, input: Omit<Address, "id"> & { id?: string }): CustomerUser {
  return updateStored(userId, (u) => {
    const id = input.id ?? uid("adr");
    const exists = u.addresses.some((a) => a.id === id);
    let list = exists
      ? u.addresses.map((a) => (a.id === id ? { ...input, id } : a))
      : [...u.addresses, { ...input, id }];
    const makeDefault = input.isDefault || list.length === 1;
    if (makeDefault) list = list.map((a) => ({ ...a, isDefault: a.id === id }));
    if (!list.some((a) => a.isDefault) && list[0]) list[0] = { ...list[0], isDefault: true };
    return { ...u, addresses: list };
  });
}

export function deleteAddress(userId: string, addressId: string): CustomerUser {
  return updateStored(userId, (u) => {
    const list = u.addresses.filter((a) => a.id !== addressId);
    if (list.length && !list.some((a) => a.isDefault)) list[0] = { ...list[0], isDefault: true };
    return { ...u, addresses: list };
  });
}

/* ------------------------------------------------------------------ */
/* orders — stands in for POST /api/orders, GET /api/orders,           */
/* GET /api/orders/:ref, POST /api/orders/:ref/cancel                  */
/* ------------------------------------------------------------------ */
export function listOrders(userId: string): CustomerOrder[] {
  return orders()
    .filter((o) => o.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getOrder(userId: string, orderRef: string): CustomerOrder | undefined {
  return orders().find((o) => o.userId === userId && o.orderRef === orderRef);
}

export function createOrder(input: {
  user: CustomerUser;
  customer: CustomerOrder["customer"];
  address: Address;
  cart: CartItem[];
  fulfilment: OrderRentalLine["fulfilment"];
  paymentMethod: CustomerOrder["paymentMethod"];
  vendorsByName?: Record<string, string>;
  notes?: string;
}): CustomerOrder {
  const now = new Date().toISOString();
  const year = new Date().getFullYear();
  const pending: BookingStatus = "PENDING_PAYMENT";

  const rentals: OrderRentalLine[] = input.cart
    .filter((i) => !isBuyItem(i))
    .map((i) => {
      const w = computeRentalWindow(i.eventDate, i.durationDays);
      return {
        bookingRef: `AC-${year}-${randomDigits(4)}`,
        productId: i.productId,
        slug: i.slug,
        name: i.name,
        image: i.image,
        category: i.category,
        vendorName: i.vendorName ?? i.designer,
        size: i.size,
        ...(i.fit ? { fit: i.fit } : {}),
        eventDate: i.eventDate,
        rentalStartDate: w.rentalStartDate,
        rentalEndDate: w.rentalEndDate,
        durationDays: i.durationDays,
        rentalPrice: i.rentalPrice,
        securityDeposit: i.securityDeposit,
        fulfilment: input.fulfilment,
        status: pending,
      };
    });

  // Purchases are split into one shipment per partner
  const byVendor = new Map<string, OrderPurchaseLine[]>();
  for (const i of input.cart.filter(isBuyItem)) {
    const vendorName = i.vendorName ?? i.designer;
    const line: OrderPurchaseLine = {
      productId: i.productId,
      slug: i.slug,
      name: i.name,
      image: i.image,
      category: i.category,
      vendorId: input.vendorsByName?.[vendorName],
      vendorName,
      size: i.size,
      ...(i.fit ? { fit: i.fit } : {}),
      quantity: i.quantity ?? 1,
      unitPrice: i.purchasePrice ?? 0,
      lineTotal: lineTotal(i),
    };
    byVendor.set(vendorName, [...(byVendor.get(vendorName) ?? []), line]);
  }
  const orderNo = randomDigits(5);
  const shipments: VendorShipment[] = Array.from(byVendor.entries()).map(([vendorName, items], idx) => ({
    shipmentRef: `AC-PO-${orderNo}-${idx + 1}`,
    vendorId: items[0].vendorId,
    vendorName,
    items,
    subtotal: items.reduce((s, x) => s + x.lineTotal, 0),
    status: "PENDING_PAYMENT",
  }));

  const rentalSubtotal = rentals.reduce((s, r) => s + r.rentalPrice, 0);
  const deposits = rentals.reduce((s, r) => s + r.securityDeposit, 0);
  const purchaseSubtotal = shipments.reduce((s, x) => s + x.subtotal, 0);

  const order: CustomerOrder = {
    id: uid("ord"),
    orderRef: `AC-ORD-${year}-${orderNo}`,
    userId: input.user.id,
    customer: input.customer,
    address: input.address,
    paymentMethod: input.paymentMethod,
    paymentStatus: "PENDING",
    rentals,
    shipments,
    totals: {
      rentalSubtotal,
      deposits,
      purchaseSubtotal,
      delivery: null,
      total: rentalSubtotal + deposits + purchaseSubtotal,
    },
    notes: input.notes,
    createdAt: now,
    updatedAt: now,
  };
  write(ORDERS_KEY, [order, ...orders()]);
  return order;
}

/* ------------------------------------------------------------------ */
/* Simulated payment (DEMO)                                            */
/* ------------------------------------------------------------------ */
export const HOLD_MINUTES = 15;

/** Invoice number that belongs to an order: AC-ORD-2026-12345 → AC-INV-2026-12345 */
export function invoiceNumberFor(orderRef: string): string {
  return orderRef.replace(/^AC-ORD-/, "AC-INV-");
}

function updateOrder(userId: string, orderRef: string, fn: (o: CustomerOrder) => CustomerOrder): CustomerOrder {
  const all = orders();
  const idx = all.findIndex((o) => o.userId === userId && o.orderRef === orderRef);
  if (idx === -1) throw new DemoStoreError("Order not found.");
  all[idx] = { ...fn(all[idx]), updatedAt: new Date().toISOString() };
  write(ORDERS_KEY, all);
  return all[idx];
}

/** Starts (or restarts) the hold on the order's pieces while the customer pays */
export function startPaymentHold(userId: string, orderRef: string): CustomerOrder {
  return updateOrder(userId, orderRef, (o) => {
    if (o.paymentStatus === "PAID" || o.cancelledAt) return o;
    return { ...o, payment: { attempts: 0, ...o.payment, holdUntil: new Date(Date.now() + HOLD_MINUTES * 60000).toISOString() } };
  });
}

/** Ends the hold early (the demo's "end the hold now"); nothing is charged */
export function endPaymentHold(userId: string, orderRef: string): CustomerOrder {
  return updateOrder(userId, orderRef, (o) => ({ ...o, payment: { attempts: 0, ...o.payment, holdUntil: new Date(Date.now() - 1000).toISOString() } }));
}

/**
 * Records what the simulated bank answered. Only SUCCESS marks the order paid
 * and confirms its rentals and purchases; FAILED and PENDING change nothing.
 */
export function recordDemoPayment(userId: string, orderRef: string, method: DemoPayMethod, outcome: DemoPayOutcome): CustomerOrder {
  return updateOrder(userId, orderRef, (o) => {
    if (o.paymentStatus === "PAID") return o;
    if (o.cancelledAt) throw new DemoStoreError("This order was cancelled.");
    const hold = o.payment?.holdUntil;
    if (!hold || new Date(hold).getTime() < Date.now()) throw new DemoStoreError("The hold on your pieces has ended. Nothing was charged.");
    const payment = { ...o.payment, method, lastOutcome: outcome, attempts: (o.payment?.attempts ?? 0) + 1 };
    if (outcome !== "SUCCESS") return { ...o, payment };
    const now = new Date().toISOString();
    return {
      ...o,
      paymentStatus: "PAID",
      paymentMethod: method === "UPI" ? "UPI_DEMO" : method === "NET_BANKING" ? "RAZORPAY_DEMO" : "CARD_DEMO",
      payment: {
        ...payment,
        txnRef: `SIM-${randomDigits(4)}-${randomDigits(4)}`,
        paidAt: now,
        holdUntil: undefined,
        // The invoice is generated automatically the moment the (demo) payment succeeds
        invoiceNo: invoiceNumberFor(o.orderRef),
      },
      rentals: o.rentals.map((r) => (r.status === "PENDING_PAYMENT" ? { ...r, status: "CONFIRMED" } : r)),
      shipments: o.shipments.map((x) => (x.status === "PENDING_PAYMENT" ? { ...x, status: "CONFIRMED" } : x)),
    };
  });
}

/** Customers can cancel while nothing has been paid or dispatched */
export function canCancel(o: CustomerOrder): boolean {
  return (
    !o.cancelledAt &&
    o.paymentStatus === "PENDING" &&
    o.rentals.every((r) => r.status === "PENDING_PAYMENT") &&
    o.shipments.every((s) => s.status === "PENDING_PAYMENT")
  );
}

export function cancelOrder(userId: string, orderRef: string): CustomerOrder {
  const all = orders();
  const idx = all.findIndex((o) => o.userId === userId && o.orderRef === orderRef);
  if (idx === -1) throw new DemoStoreError("Order not found.");
  if (!canCancel(all[idx])) throw new DemoStoreError("This order can no longer be cancelled online.");
  const now = new Date().toISOString();
  all[idx] = {
    ...all[idx],
    cancelledAt: now,
    updatedAt: now,
    rentals: all[idx].rentals.map((r) => ({ ...r, status: "CANCELLED" })),
    shipments: all[idx].shipments.map((s) => ({ ...s, status: "CANCELLED" })),
  };
  write(ORDERS_KEY, all);
  return all[idx];
}
