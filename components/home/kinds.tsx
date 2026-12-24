import type { ReactNode } from "react";

export type Kind = {
  id: string; name: string; tint: string; pale: string; art: ReactNode;
  site: { line: string; button: string; links: string[] };
  app: { hello: string; next: string; when: string; list: [string, string][]; button: string };
  desk: { title: string; side: string[]; rows: [string, string][] };
  book: { title: string; days: string; options: [string, string][]; pay: string };
  search: { query: string; title: string; text: string; links: string[] };
  auto: { event: string; message: string };
};

/** Sample businesses. The names are only "Your bakery" and so on until a visitor types their own; nothing typed leaves the page. */
export const kinds: Kind[] = [
  {
    id: "Bakery", name: "Your Bakery", tint: "#b0345c", pale: "#fce6ec",
    art: <><path d="M36 92h128v66H36z" fill="var(--tint)" /><path d="M30 92c0-14 10-22 24-22h92c14 0 24 8 24 22 0 12-14 14-16 2-2 16-22 16-24 0-2 22-26 22-28 0-2 14-22 14-24 0-2 18-24 18-26 0-3 12-22 10-22-2z" fill="#fff" /><path d="M36 124h128" stroke="#fff" strokeWidth="7" /><path d="M100 70V40" stroke="var(--ink)" strokeWidth="7" strokeLinecap="round" /><path d="M100 14c9 10 9 20 0 21-9-1-9-11 0-21z" fill="#f2a33a" /><path d="M18 162h164" stroke="var(--ink)" strokeWidth="8" strokeLinecap="round" /></>,
    site: { line: "Cakes baked this morning", button: "Order a cake", links: ["Menu", "Visit us"] },
    app: { hello: "Good morning", next: "Chocolate cake", when: "Ready at 5:30 pm", list: [["Sourdough", "₹180"], ["Croissant box", "₹360"]], button: "Order again" },
    desk: { title: "Orders today", side: ["Orders", "Stock", "Customers", "Staff"], rows: [["Chocolate cake", "Baking"], ["Croissant box", "Packed"], ["Sourdough, 2", "Paid"], ["Birthday cake", "Paid"], ["Tea cake", "Collected"]] },
    book: { title: "Design your cake", days: "Collect on", options: [["Half kilo", "₹650"], ["One kilo", "₹1,200"], ["Two kilos", "₹2,300"]], pay: "Pay ₹1,200" },
    search: { query: "birthday cake near me", title: "Fresh birthday cakes, ready the same day", text: "Choose a size, add a message and collect it today. See the menu and prices.", links: ["Menu", "Prices", "Directions"] },
    auto: { event: "Cake marked as ready", message: "Hi Asha, your chocolate cake is ready. You can collect it any time before 8\u00a0pm." },
  },
  {
    id: "Clinic", name: "Your Clinic", tint: "#0b6f6b", pale: "#dcf2ef",
    art: <><path d="M74 30h52a8 8 0 0 1 8 8v30h30a8 8 0 0 1 8 8v48a8 8 0 0 1-8 8h-30v30a8 8 0 0 1-8 8H74a8 8 0 0 1-8-8v-30H36a8 8 0 0 1-8-8V76a8 8 0 0 1 8-8h30V38a8 8 0 0 1 8-8z" fill="var(--tint)" /><path d="M14 102h52l12-26 20 52 16-38 8 12h64" fill="none" stroke="#fff" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" /></>,
    site: { line: "See a doctor today", button: "Book a visit", links: ["Doctors", "Timings"] },
    app: { hello: "Good morning", next: "Video visit", when: "Today at 11:15 am", list: [["Blood report", "Ready"], ["Prescription", "2 left"]], button: "Join the call" },
    desk: { title: "Appointments", side: ["Today", "Patients", "Reports", "Billing"], rows: [["10:30, first visit", "Seen"], ["10:45, follow-up", "Waiting"], ["11:15, video call", "Paid"], ["11:30, first visit", "Paid"], ["12:00, report", "Booked"]] },
    book: { title: "Book a visit", days: "Choose a day", options: [["10:30 am", "₹500"], ["11:15 am", "₹500"], ["4:00 pm", "₹500"]], pay: "Pay ₹500" },
    search: { query: "clinic open today", title: "Book a doctor's visit for today", text: "See which doctors are available, choose a time and pay online. No waiting on the phone.", links: ["Doctors", "Timings", "Directions"] },
    auto: { event: "Visit booked for tomorrow", message: "Hi Asha, a reminder of your visit tomorrow at 11:15 am. Please bring your last report." },
  },
  {
    id: "Gym", name: "Your Gym", tint: "#a83c0c", pale: "#fdeadd",
    art: <><path d="M66 88 56 48c-3-16 8-28 24-28h40c16 0 27 12 24 28l-10 40" fill="none" stroke="var(--ink)" strokeWidth="17" strokeLinecap="round" /><path d="M62 78h76c22 14 36 36 36 60 0 16-6 28-14 36H40c-8-8-14-20-14-36 0-24 14-46 36-60z" fill="var(--tint)" /><path d="M72 128h56M84 114v28M116 114v28" stroke="#fff" strokeWidth="9" strokeLinecap="round" /></>,
    site: { line: "Your first class is free", button: "Pick a class", links: ["Classes", "Trainers"] },
    app: { hello: "Good morning", next: "Strength class", when: "Today at 7:00 pm", list: [["Deadlift", "60 kg"], ["Squat", "50 kg"]], button: "Check in" },
    desk: { title: "Members", side: ["Members", "Classes", "Trainers", "Payments"], rows: [["Strength, 7 pm", "Full"], ["Yoga, 8 am", "Paid"], ["New member", "Trial"], ["Monthly plan", "Paid"], ["Yearly plan", "Paid"]] },
    book: { title: "Choose a plan", days: "Start on", options: [["One month", "₹1,500"], ["Three months", "₹3,900"], ["One year", "₹12,000"]], pay: "Pay ₹3,900" },
    search: { query: "gym with trainer nearby", title: "Join a gym with a trainer in every class", text: "See the timetable, meet the trainers and book a free first class online.", links: ["Classes", "Plans", "Directions"] },
    auto: { event: "Plan ends in three days", message: "Hi Asha, your plan ends on Friday. Here is a link to renew it whenever you like." },
  },
  {
    id: "Shop", name: "Your Shop", tint: "#4a6212", pale: "#ecf2d3",
    art: <><path d="M66 74V56c0-20 14-34 34-34s34 14 34 34v18" fill="none" stroke="var(--ink)" strokeWidth="10" strokeLinecap="round" /><path d="M36 68h128l12 108H24z" fill="var(--tint)" /><path d="M66 94c2 40 66 40 68 0" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" /></>,
    site: { line: "Delivered by tomorrow", button: "Start shopping", links: ["Shop", "Offers"] },
    app: { hello: "Good morning", next: "Your parcel", when: "Arriving by 4:00 pm", list: [["Desk lamp", "₹1,450"], ["Notebook set", "₹390"]], button: "Track it" },
    desk: { title: "Orders today", side: ["Orders", "Stock", "Customers", "Staff"], rows: [["Desk lamp", "Packed"], ["Notebook set", "Paid"], ["Wall clock", "Paid"], ["Desk lamp, 2", "Sent"], ["Gift card", "Sent"]] },
    book: { title: "Checkout", days: "Deliver on", options: [["Standard", "Free"], ["Next day", "₹90"], ["Gift wrap", "₹60"]], pay: "Pay ₹1,540" },
    search: { query: "desk lamp online", title: "Desk lamps delivered the next day", text: "Compare sizes and colours, check the stock and pay with UPI or card.", links: ["Lamps", "Offers", "Returns"] },
    auto: { event: "Parcel handed to courier", message: "Hi Asha, your desk lamp is on its way and should reach you tomorrow by 4\u00a0pm." },
  },
];
