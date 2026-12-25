
"use client";

import { motion } from "motion/react";
import {
  Search,
  ShoppingBasket,
  CreditCard,
  Truck,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Choose a Harvest",
    description:
      "Explore upcoming seasonal harvests from verified farmer groups across Bangladesh.",
    icon: Search,
  },
  {
    number: "02",
    title: "Pre-order in kg",
    description:
      "Choose the quantity you need and reserve your share before harvest day.",
    icon: ShoppingBasket,
  },
  {
    number: "03",
    title: "Pay Securely",
    description:
      "Complete your payment through our secure online payment process.",
    icon: CreditCard,
  },
  {
    number: "04",
    title: "Get It Delivered",
    description:
      "Your selected harvest is prepared and delivered after it is collected.",
    icon: Truck,
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="section-padding overflow-hidden"
      style={{ backgroundColor: "var(--background)" }}
    >
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-16 max-w-2xl text-center"
        >
          <span
            className="text-xs font-bold uppercase tracking-[0.18em]"
            style={{ color: "var(--secondary)" }}
          >
            Simple from start to finish
          </span>

          <h2
            className="section-heading mt-3"
            style={{ color: "var(--foreground)" }}
          >
            From Farm to Home in Four Steps
          </h2>

          <p
            className="section-description mt-4"
            style={{ color: "var(--muted)" }}
          >
            Getting fresh seasonal produce shouldn't be complicated. Here's
            how KrishiHaat connects you directly with the people who grow it.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.12 }}
                className="relative flex h-full flex-col rounded-2xl border p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-sm font-bold tracking-widest"
                    style={{ color: "var(--muted)" }}
                  >
                    {step.number}
                  </span>

                  <span
                    className="flex h-14 w-14 items-center justify-center rounded-2xl"
                    style={{
                      backgroundColor: "var(--surface-blue)",
                      color: "var(--secondary)",
                    }}
                  >
                    <Icon size={25} strokeWidth={1.8} />
                  </span>
                </div>

                <h3
                  className="mt-7 text-xl font-bold"
                  style={{ color: "var(--foreground)" }}
                >
                  {step.title}
                </h3>

                <p
                  className="mt-3 flex-1 text-sm leading-7"
                  style={{ color: "var(--muted)" }}
                >
                  {step.description}
                </p>

                {index !== steps.length - 1 && (
                  <div
                    className="absolute -right-4 top-12 z-10 hidden h-8 w-8 items-center justify-center rounded-full border lg:flex"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border)",
                      color: "var(--secondary)",
                    }}
                  >
                    <ArrowRight size={15} />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
